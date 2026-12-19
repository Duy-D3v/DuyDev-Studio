# -*- coding: utf-8 -*-
"""
studocu_dl.browser_manager
==========================
Bộ quản lý phiên trình duyệt thường trực (Persistent Warm Browser Daemon & Session Pooling).
Duy trì một tiến trình Chromium duy nhất kèm hồ sơ phiên (user-data-dir) bền bỉ để
loại bỏ hoàn toàn việc phải giải lại Cloudflare Turnstile sau mỗi lần tải.
"""

import os
import shutil
import threading
import time
import urllib.request
import urllib.error
import json
from pathlib import Path
from typing import Optional

from .browser import BrowserProcess, find_browser_executable
from .cdp import get_page_ws_url

try:
    import psutil
except ImportError:
    psutil = None


class BrowserSessionManager:
    """Quản lý tiến trình Chromium chạy nền thường trực và đồng bộ session."""

    _instance: Optional["BrowserSessionManager"] = None
    _singleton_lock = threading.RLock()

    def __init__(
        self,
        port: int = 9222,
        profile_dir: Optional[str] = None,
        browser_path: Optional[str] = None,
        show_browser: bool = False,
    ):
        self.port = port
        self.browser_path = browser_path
        self.show_browser = show_browser

        # Đường dẫn lưu trữ hồ sơ phiên (persistent profile)
        if profile_dir:
            self.profile_dir = Path(profile_dir)
        else:
            from .config import SESSION_DIR
            self.profile_dir = SESSION_DIR

        self.profile_dir.mkdir(parents=True, exist_ok=True)
        self._browser_proc: Optional[BrowserProcess] = None
        self.job_lock = threading.RLock()
        self._init_lock = threading.RLock()
        self._jobs_served = 0
        self._last_started_at = 0.0

    @classmethod
    def get_instance(
        cls,
        port: int = 9222,
        profile_dir: Optional[str] = None,
        browser_path: Optional[str] = None,
        show_browser: bool = False,
    ) -> "BrowserSessionManager":
        """Lấy thể hiện Singleton của BrowserSessionManager."""
        with cls._singleton_lock:
            if cls._instance is None:
                cls._instance = cls(
                    port=port,
                    profile_dir=profile_dir,
                    browser_path=browser_path,
                    show_browser=show_browser,
                )
            return cls._instance

    def is_cdp_ready(self) -> bool:
        """Kiểm tra xem cổng CDP của Chromium có đang phản hồi hay không."""
        try:
            url = f"http://127.0.0.1:{self.port}/json/version"
            with urllib.request.urlopen(url, timeout=1.5) as resp:
                return resp.status == 200
        except Exception:
            return False

    def ensure_browser_running(self) -> None:
        """Đảm bảo trình duyệt Chromium đang hoạt động và sẵn sàng nhận kết nối CDP."""
        with self._init_lock:
            if self._browser_proc and self._browser_proc.is_alive() and self.is_cdp_ready():
                return

            # Nếu tiến trình cũ bị treo hoặc chết, dọn dẹp trước
            if self._browser_proc:
                try:
                    self._browser_proc.stop()
                except Exception:
                    pass
                self._browser_proc = None

            print(f"  🌐 [BrowserManager] Khởi động Warm Chromium Daemon (Port {self.port}, Profile: {self.profile_dir})...", flush=True)
            self._browser_proc = BrowserProcess(
                url="about:blank",
                port=self.port,
                browser_path=self.browser_path,
                show_browser=self.show_browser,
                profile_dir=str(self.profile_dir),
            )
            self._browser_proc.start()

            # Chờ cổng CDP sẵn sàng
            t_start = time.time()
            while time.time() - t_start < 45.0:
                if self.is_cdp_ready():
                    self._last_started_at = time.time()
                    print("  ✨ [BrowserManager] Chromium Daemon đã sẵn sàng nhận lệnh CDP!", flush=True)
                    return
                time.sleep(0.3)

            raise TimeoutError(f"Không thể kết nối cổng CDP {self.port} của Chromium sau 45 giây.")

    def record_job_completed(self) -> int:
        """Ghi nhận số tác vụ đã phục vụ kể từ lần khởi động Chromium gần nhất."""
        with self._init_lock:
            self._jobs_served += 1
            return self._jobs_served

    def get_browser_rss_mb(self) -> float:
        """Đo tổng RAM (RSS, MB) của tiến trình Chromium chính và toàn bộ tiến trình con."""
        if not psutil or not self._browser_proc or not self._browser_proc.is_alive():
            return 0.0
        proc_obj = getattr(self._browser_proc, "proc", None) or getattr(self._browser_proc, "process", None)
        pid = getattr(proc_obj, "pid", None)
        if not pid:
            return 0.0
        try:
            root = psutil.Process(pid)
            procs = [root] + root.children(recursive=True)
            total_bytes = 0
            for proc in procs:
                try:
                    mi = proc.memory_full_info()
                    total_bytes += getattr(mi, "pss", mi.rss)
                except Exception:
                    try:
                        total_bytes += proc.memory_info().rss
                    except Exception:
                        pass
            return round(total_bytes / (1024 * 1024), 1)
        except Exception:
            return 0.0

    def get_health_metrics(self) -> dict:
        """Trả về thông số sức khỏe Chromium cho endpoint /api/metrics."""
        proc_obj = (getattr(self._browser_proc, "proc", None) or getattr(self._browser_proc, "process", None)) if self._browser_proc else None
        return {
            "cdp_ready": self.is_cdp_ready(),
            "browser_pid": getattr(proc_obj, "pid", None),
            "browser_rss_mb": self.get_browser_rss_mb(),
            "jobs_served": self._jobs_served,
            "uptime_sec": round(time.time() - self._last_started_at, 1) if self._last_started_at else 0.0,
        }

    def maybe_recycle_if_idle(self, max_jobs: int = 40, max_rss_mb: float = 750.0) -> bool:
        """Tự động tái khởi động Chromium khi rảnh nếu đã phục vụ nhiều job hoặc RAM vượt ngưỡng."""
        with self._init_lock:
            rss_mb = self.get_browser_rss_mb()
            if self._jobs_served < max_jobs and rss_mb < max_rss_mb:
                return False
            print(
                f"  ♻️ [BrowserManager] Tự động làm mới Warm Chromium khi rảnh "
                f"(jobs={self._jobs_served}, rss={rss_mb}MB)...",
                flush=True,
            )
            if self._browser_proc:
                try:
                    self._browser_proc.stop()
                except Exception:
                    pass
                self._browser_proc = None
            self._jobs_served = 0

        def _restart():
            try:
                self.ensure_browser_running()
            except Exception as exc:
                print(f"  ⚠️ [BrowserManager] Lỗi khởi động lại sau recycle: {exc}", flush=True)

        threading.Thread(target=_restart, name="studocu-chromium-recycle", daemon=True).start()
        return True

    async def get_ws_url(self) -> str:
        """Lấy WebSocket URL kết nối tới tab trang web."""
        self.ensure_browser_running()
        return await get_page_ws_url(self.port)

    def reset_session(self) -> None:
        """Dừng trình duyệt, dọn sạch hồ sơ cookies/cache và khởi động lại."""
        with self.job_lock:
            with self._init_lock:
                print("  🧹 [BrowserManager] Đang dọn dẹp sạch hồ sơ phiên (Session Reset)...", flush=True)
                if self._browser_proc:
                    try:
                        self._browser_proc.stop()
                    except Exception:
                        pass
                    self._browser_proc = None

                # Xóa toàn bộ dữ liệu trong thư mục session
                if self.profile_dir.exists():
                    try:
                        shutil.rmtree(self.profile_dir, ignore_errors=True)
                    except Exception:
                        pass
                self.profile_dir.mkdir(parents=True, exist_ok=True)

                # Khởi động lại phiên sạch
                self.ensure_browser_running()
                print("  ✅ [BrowserManager] Đã làm mới phiên trình duyệt thành công!", flush=True)

    def stop_all(self) -> None:
        """Dừng hoàn toàn trình duyệt khi server tắt."""
        with self._init_lock:
            if self._browser_proc:
                try:
                    self._browser_proc.stop()
                except Exception:
                    pass
                self._browser_proc = None
