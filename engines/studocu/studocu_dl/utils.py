# -*- coding: utf-8 -*-
"""
studocu_dl.utils
================
Các hàm tiện ích dùng chung: chuẩn hóa URL, làm sạch tên file, cấp phát port.
"""

import re
import socket
import urllib.parse


def normalize_url(raw_url: str) -> str:
    """Đảm bảo URL có tiền tố giao thức và loại bỏ query/tracking (?sid=, utm_*, zarsrc) trên link tài liệu Studocu."""
    url = raw_url.strip()
    if not url.startswith("http://") and not url.startswith("https://"):
        url = "https://" + url
    try:
        parts = urllib.parse.urlsplit(url)
        host = (parts.hostname or "").lower()
        path_lower = (parts.path or "").lower()
        is_studocu = (
            host == "studocu.com" or host.endswith(".studocu.com")
            or host == "studocu.vn" or host.endswith(".studocu.vn")
            or host == "studeersnel.nl" or host.endswith(".studeersnel.nl")
        )
        is_doc_path = "/document/" in path_lower or "/doc/" in path_lower or bool(re.search(r"/d/\d+", path_lower))
        if is_studocu and is_doc_path:
            # Strip ?sid=... / ?zarsrc=... / utm_* which bind to exhausted sessions and trigger server-side page blurring
            clean_path = parts.path.rstrip("/") if parts.path != "/" else parts.path
            return urllib.parse.urlunsplit((parts.scheme, parts.netloc, clean_path, "", ""))
    except Exception:
        pass
    return url


def sanitize_filename(name: str, max_length: int = 150) -> str:
    """Làm sạch tên file để lưu trữ hợp lệ trên Windows/Linux/macOS."""
    name = re.sub(r'[\\/*?:"<>|]', "", name)
    name = re.sub(r"\s+", " ", name).strip()
    name = name.rstrip(". ")
    if not name:
        name = "studocu_document"
    return name[:max_length]


def find_free_port() -> int:
    """Tìm một cổng TCP khả dụng trên localhost cho CDP."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]
