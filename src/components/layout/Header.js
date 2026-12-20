/**
 * Global Header Component (Dark Professional Minimalism)
 */

import { toggleTheme, getStoredTheme, updateThemeUI } from '../../hooks/useTheme.js';
import { storage } from '../../utilities/storage.js';
import { soundEngine } from '../../utilities/soundEngine.js';
import { isAdminAuthenticated } from '../../utilities/adminAuth.js';
import {
  getUserProfile,
  renderAvatarInnerHtml,
  getAvatarGradient
} from '../../utilities/userProfile.js';
import { toolRegistry } from '../../hooks/useToolRegistry.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function syncHeaderUserProfile(profile = null) {
  const updated = profile || getUserProfile();
  const avatarEl = document.getElementById('headerUserAvatar');
  const nameEl = document.getElementById('headerUserNameText');
  const btnEl = document.getElementById('headerProfileBtn');
  const dotEl = document.getElementById('headerProfileDot');
  const displayName = updated.name || (isAdminAuthenticated() ? 'Duy' : 'Khách');

  if (avatarEl) {
    avatarEl.className = `relative flex w-8 h-8 min-w-[32px] max-w-[32px] max-h-[32px] rounded-[2px] overflow-hidden items-center justify-center font-mono font-bold text-xs border border-[#D0CEC4] dark:border-[#2B2B2B] transition-transform duration-150 group-hover:scale-105 shrink-0 bg-gradient-to-tr ${getAvatarGradient(updated.name)}`;
    avatarEl.innerHTML = renderAvatarInnerHtml(updated.avatar, updated.name);
  }
  if (nameEl) {
    nameEl.textContent = displayName;
  }
  if (btnEl) {
    btnEl.title = updated.name ? `Hồ sơ: ${escapeHtml(updated.name)}` : 'Hồ sơ người dùng';
  }
  if (dotEl) {
    const isConfigured = Boolean(updated.name && updated.name.trim().length > 0);
    const hasDot = !isConfigured && (typeof localStorage !== 'undefined' && localStorage.getItem('ds_profile_needs_onboarding') === '1');
    dotEl.classList.toggle('hidden', !hasDot);
  }
}

export function updateHeaderTrashIndicator() {
  const dot = document.getElementById('headerTrashDot');
  if (dot) {
    const count = storage.getLocalTrash().length;
    dot.classList.toggle('hidden', count <= 0);
  }
}

export function renderHeader() {
  const isDark = getStoredTheme() === 'dark';
  const isSoundEnabled = soundEngine.isEnabled();
  const isAdmin = isAdminAuthenticated();
  const trashCount = storage.getLocalTrash().length;
  const userProfile = getUserProfile();
  const displayName = userProfile.name || (isAdmin ? 'Duy' : 'Khách');
  const gradientClass = getAvatarGradient(userProfile.name);
  const avatarHtml = renderAvatarInnerHtml(userProfile.avatar, userProfile.name);
  const isConfigured = Boolean(userProfile.name && userProfile.name.trim().length > 0);
  const hasOnboardingDot = !isConfigured && (typeof localStorage !== 'undefined' && localStorage.getItem('ds_profile_needs_onboarding') === '1');
  const soundTitle = isSoundEnabled 
    ? (isAdmin ? 'Tắt âm thanh (Click đúp để mở bảng điều khiển Admin)' : 'Tắt âm thanh') 
    : (isAdmin ? 'Bật âm thanh (Click đúp để mở bảng điều khiển Admin)' : 'Bật âm thanh');
  const allTools = typeof toolRegistry?.getAllTools === 'function' ? toolRegistry.getAllTools() : [];
  const toolCount = allTools.length || 21;

  return `
    <header class="sticky top-0 z-40 w-full glass-panel px-3 sm:px-6 lg:px-8 py-2.5">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 min-w-0">
        
        <!-- Left: Clean Swiss Industrial Branding -->
        <a href="#" aria-label="Về trang chủ DuyD3vStudio" class="flex items-center gap-2 sm:gap-3 cursor-pointer select-none shrink-0 group no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00] rounded-[2px] min-w-[44px] min-h-[44px]">
          <img src="src/assets/logo-ds.svg?v=26.1" alt="DuyD3vStudio" class="w-8 h-8 sm:w-9 sm:h-9 rounded-[4px] object-contain shrink-0 transition-transform duration-150 group-hover:scale-[1.03]" />
          <span class="hidden xs:inline font-bold text-sm sm:text-base lg:text-[17px] tracking-[-0.025em] text-[#141413] dark:text-[#F2F0EA] whitespace-nowrap">DuyD3vStudio</span>
          <span class="hidden lg:inline font-mono text-[11px] text-[#63625C] dark:text-[#8E8C84] tracking-tight">[STUDIO]</span>
        </a>

        <!-- Center: Flat Industrial Search Bar (Desktop) -->
        <div class="hidden md:flex flex-1 max-w-md mx-6">
          <div class="relative w-full group/search">
            <i data-lucide="search" class="w-4 h-4 text-[#63625C] dark:text-[#8E8C84] absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors group-focus-within/search:text-[#FF4F00]"></i>
            <input 
              type="text" 
              id="globalSearchInput"
              role="searchbox"
              aria-label="Tìm kiếm công cụ"
              placeholder="TÌM TRONG ${toolCount} CÔNG CỤ..." 
              class="w-full glass-search rounded-[2px] pl-10 pr-14 py-2 text-xs font-mono tracking-wide text-[#141413] dark:text-[#F2F0EA] placeholder-[#63625C] dark:placeholder-[#8E8C84] focus:outline-none transition"
            >
            <kbd class="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[11px] font-mono text-[#63625C] dark:text-[#8E8C84] bg-[#F2F1EC] dark:bg-[#1B1B1B] rounded-[2px] border border-[#D0CEC4] dark:border-[#2B2B2B]">⌘K</kbd>
          </div>
        </div>

        <!-- Right: Flat Hairline Utility Bar -->
        <div class="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div class="flex items-center bg-white dark:bg-[#141414] rounded-[2px] border border-[#D0CEC4] dark:border-[#2B2B2B] divide-x divide-[#D0CEC4] dark:divide-[#2B2B2B] overflow-hidden">
            <!-- Mobile Search Toggle Button -->
            <button type="button" id="btnMobileSearchToggle" title="Tìm kiếm công cụ" aria-label="Tìm kiếm công cụ" class="md:hidden inline-flex w-11 h-11 min-w-[44px] min-h-[44px] items-center justify-center text-[#474642] hover:text-[#141413] hover:bg-[#F2F1EC] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] dark:hover:bg-[#1B1B1B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00]">
              <i data-lucide="search" class="w-4 h-4"></i>
            </button>

            <!-- Storage Drive Link -->
            <a href="#storage" title="Bộ nhớ lưu trữ" aria-label="Bộ nhớ lưu trữ" class="inline-flex w-11 h-11 min-w-[44px] min-h-[44px] items-center justify-center text-[#474642] hover:text-[#141413] hover:bg-[#F2F1EC] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] dark:hover:bg-[#1B1B1B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00]">
              <i data-lucide="hard-drive" class="w-4 h-4"></i>
            </a>

            <!-- History Link (Desktop only) -->
            <a href="#history" title="Lịch sử tác vụ" aria-label="Lịch sử tác vụ" class="hidden sm:inline-flex w-11 h-11 min-w-[44px] min-h-[44px] items-center justify-center text-[#474642] hover:text-[#141413] hover:bg-[#F2F1EC] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] dark:hover:bg-[#1B1B1B] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00]">
              <i data-lucide="clock" class="w-4 h-4"></i>
            </a>

            <!-- Trash Bin Link -->
            <a href="#trash" id="headerTrashBtn" title="Thùng rác" aria-label="Thùng rác" class="relative inline-flex w-11 h-11 min-w-[44px] min-h-[44px] items-center justify-center text-[#474642] hover:text-[#C43C00] hover:bg-[#F2F1EC] dark:text-[#B8B5AC] dark:hover:text-[#FF7033] dark:hover:bg-[#1B1B1B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00]">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
              <span id="headerTrashDot" class="${trashCount > 0 ? '' : 'hidden'} absolute top-2 right-2 w-1.5 h-1.5 bg-[#FF4F00]"></span>
            </a>

            <!-- Pure System Status Dot (Non-clickable, Indicator Only) -->
            <div id="headerSystemStatus" 
                 role="status"
                 aria-label="Trạng thái hệ thống"
                 title="Trực tuyến" 
                 class="hidden sm:inline-flex items-center justify-center w-8 h-11 px-1 select-none">
              <span id="headerSystemDot" class="specular-status-dot specular-status-dot-emerald"></span>
            </div>

            <!-- Sound Toggle Button -->
            <button id="btnSoundToggle" 
                    title="${soundTitle}" 
                    aria-label="${isSoundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}" 
                    class="inline-flex w-11 h-11 min-w-[44px] min-h-[44px] items-center justify-center text-[#474642] hover:text-[#141413] hover:bg-[#F2F1EC] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] dark:hover:bg-[#1B1B1B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00]">
              <i data-lucide="${isSoundEnabled ? 'volume-2' : 'volume-x'}" class="w-4 h-4"></i>
            </button>

            <!-- Theme Toggle Button -->
            <button id="btnThemeToggle" title="${isDark ? 'Giao diện sáng' : 'Giao diện tối'}" aria-label="${isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}" class="inline-flex w-11 h-11 min-w-[44px] min-h-[44px] items-center justify-center text-[#474642] hover:text-[#141413] hover:bg-[#F2F1EC] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] dark:hover:bg-[#1B1B1B] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00]">
              <i data-lucide="${isDark ? 'sun' : 'moon'}" class="w-4 h-4"></i>
            </button>
          </div>

          <!-- User Profile Button -->
          <button 
            type="button" 
            id="headerProfileBtn" 
            title="${userProfile.name ? `Hồ sơ: ${escapeHtml(userProfile.name)}` : 'Hồ sơ người dùng'}" 
            aria-label="Hồ sơ người dùng & Đổi avatar" 
            class="relative flex items-center gap-1.5 sm:gap-2 p-1 sm:pl-1 sm:pr-2.5 min-w-[44px] min-h-[44px] rounded-[2px] bg-white dark:bg-[#141414] border border-[#D0CEC4] dark:border-[#2B2B2B] hover:border-[#141413] dark:hover:border-[#52524E] transition cursor-pointer shrink-0 select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]"
          >
            <div id="headerUserAvatar" class="relative flex w-8 h-8 min-w-[32px] max-w-[32px] max-h-[32px] rounded-[2px] overflow-hidden items-center justify-center font-mono font-bold text-xs border border-[#D0CEC4] dark:border-[#2B2B2B] transition-transform duration-150 group-hover:scale-105 shrink-0 bg-gradient-to-tr ${gradientClass}">
              ${avatarHtml}
            </div>
            <span id="headerUserNameText" class="hidden xs:inline font-mono text-xs uppercase tracking-wider font-semibold text-[#141413] dark:text-[#F2F0EA] max-w-[85px] truncate leading-none text-left">
              ${escapeHtml(displayName)}
            </span>
            <span id="headerProfileDot" class="${hasOnboardingDot ? '' : 'hidden'} absolute top-1 right-1 w-1.5 h-1.5 bg-[#FF4F00]"></span>
          </button>

        </div>

      </div>

      <!-- Mobile Collapsible Search Bar Drawer -->
      <div id="mobileSearchDrawer" class="hidden md:hidden max-w-7xl mx-auto pt-2.5 pb-1 animate-fadeIn">
        <div class="relative w-full">
          <i data-lucide="search" class="w-4 h-4 text-[#63625C] dark:text-[#8E8C84] absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input 
            type="search" 
            id="mobileSearchInput"
            aria-label="Tìm kiếm công cụ trên di động"
            placeholder="TÌM TRONG ${toolCount} CÔNG CỤ..." 
            class="w-full glass-search rounded-[2px] pl-10 pr-10 py-2.5 text-xs font-mono tracking-wide text-[#141413] dark:text-[#F2F0EA] placeholder-[#63625C] dark:placeholder-[#8E8C84] focus:outline-none transition"
          >
          <button type="button" id="btnCloseMobileSearch" aria-label="Đóng tìm kiếm" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 min-w-[36px] min-h-[36px] rounded-[2px] flex items-center justify-center text-[#63625C] hover:text-[#141413] dark:text-[#8E8C84] dark:hover:text-[#F2F0EA] cursor-pointer">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    </header>
  `;
}

export async function syncHeaderSystemTelemetry() {
  const statusEl = document.getElementById('headerSystemStatus');
  const dotEl = document.getElementById('headerSystemDot');
  const labelEl = document.getElementById('headerSystemLabel');
  if (!statusEl || !dotEl) return;

  try {
    const res = await fetch('/api/v1/system/telemetry');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    const data = body?.data;

    if (data?.gateway === 'online') {
      const activeJobs = data.queues?.totalActive || 0;
      const isDegraded = data.redis !== 'connected';

      if (activeJobs > 0) {
        dotEl.className = 'specular-status-dot specular-status-dot-amber';
        if (labelEl) {
          labelEl.textContent = `${activeJobs} TÁC VỤ`;
          labelEl.className = 'hidden lg:inline text-[10px] font-semibold tracking-wide text-amber-600 dark:text-amber-400';
        }
        statusEl.title = `Hệ thống: Đang xử lý (${activeJobs} tác vụ)`;
      } else if (isDegraded) {
        dotEl.className = 'specular-status-dot specular-status-dot-amber';
        if (labelEl) {
          labelEl.textContent = 'DEGRADED';
          labelEl.className = 'hidden lg:inline text-[10px] font-semibold tracking-wide text-amber-600 dark:text-amber-400';
        }
        statusEl.title = 'Hệ thống: Tải chậm';
      } else {
        dotEl.className = 'specular-status-dot specular-status-dot-emerald';
        if (labelEl) {
          labelEl.textContent = 'ONLINE';
          labelEl.className = 'hidden lg:inline text-[10px] font-semibold tracking-wide text-emerald-600 dark:text-emerald-400';
        }
        statusEl.title = 'Trực tuyến';
      }
    } else {
      throw new Error('Gateway not online');
    }
  } catch {
    dotEl.className = 'specular-status-dot specular-status-dot-rose';
    if (labelEl) {
      labelEl.textContent = 'OFFLINE';
      labelEl.className = 'hidden lg:inline text-[10px] font-semibold tracking-wide text-rose-600 dark:text-rose-400';
    }
    statusEl.title = 'Ngoại tuyến';
  }
}

export function attachHeaderListeners(onSearch) {
  const searchInput = document.getElementById('globalSearchInput');
  const mobileSearchInput = document.getElementById('mobileSearchInput');
  const mobileSearchDrawer = document.getElementById('mobileSearchDrawer');
  const btnMobileSearchToggle = document.getElementById('btnMobileSearchToggle');
  const btnCloseMobileSearch = document.getElementById('btnCloseMobileSearch');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      if (mobileSearchInput && mobileSearchInput.value !== e.target.value) {
        mobileSearchInput.value = e.target.value;
      }
      onSearch(e.target.value);
    });
  }

  if (mobileSearchInput) {
    mobileSearchInput.addEventListener('input', (e) => {
      if (searchInput && searchInput.value !== e.target.value) {
        searchInput.value = e.target.value;
      }
      onSearch(e.target.value);
    });
  }

  if (btnMobileSearchToggle && mobileSearchDrawer) {
    btnMobileSearchToggle.addEventListener('click', () => {
      const isHidden = mobileSearchDrawer.classList.toggle('hidden');
      if (!isHidden && mobileSearchInput) {
        setTimeout(() => mobileSearchInput.focus(), 50);
      }
    });
  }

  if (btnCloseMobileSearch && mobileSearchDrawer) {
    btnCloseMobileSearch.addEventListener('click', () => {
      mobileSearchDrawer.classList.add('hidden');
      if (mobileSearchInput && mobileSearchInput.value) {
        mobileSearchInput.value = '';
        if (searchInput) searchInput.value = '';
        onSearch('');
      }
    });
  }

  // Sound toggle & amplification listeners
  const btnSound = document.getElementById('btnSoundToggle');
  const updateSoundUI = (enabled) => {
    if (!btnSound) return;
    const isAuth = isAdminAuthenticated();
    const title = enabled 
      ? (isAuth ? 'Tắt âm thanh (Click đúp để mở bảng điều khiển Admin)' : 'Tắt âm thanh') 
      : (isAuth ? 'Bật âm thanh (Click đúp để mở bảng điều khiển Admin)' : 'Bật âm thanh');
    btnSound.title = title;
    btnSound.setAttribute('aria-label', enabled ? 'Tắt âm thanh' : 'Bật âm thanh');
    btnSound.innerHTML = `<i data-lucide="${enabled ? 'volume-2' : 'volume-x'}" class="w-4 h-4 sm:w-4.5 sm:h-4.5"></i>`;
    if (window.lucide) window.lucide.createIcons({ root: btnSound });
  };

  if (btnSound) {
    let pressTimer = null;
    let isLongPress = false;
    const triggerSoundModal = () =>
      import('../common/SoundVolumeModal.js')
        .then(({ openSoundVolumeModal }) => openSoundVolumeModal())
        .catch(() => {});

    // Single click: toggle mute/unmute (accessible to all users)
    btnSound.addEventListener('click', () => {
      if (isLongPress) {
        isLongPress = false;
        return;
      }
      const newEnabled = soundEngine.toggleMute();
      if (newEnabled) {
        soundEngine.playToggle();
      }
      updateSoundUI(newEnabled);
    });

    // Double-click: open sound amplification modal (Admin only)
    btnSound.addEventListener('dblclick', (e) => {
      e.preventDefault();
      if (isAdminAuthenticated()) {
        triggerSoundModal();
      }
    });

    // Right-click: open sound amplification modal (Admin only)
    btnSound.addEventListener('contextmenu', (e) => {
      if (isAdminAuthenticated()) {
        e.preventDefault();
        triggerSoundModal();
      }
    });

    // Long press on mobile touch (Admin only)
    btnSound.addEventListener('touchstart', () => {
      isLongPress = false;
      pressTimer = setTimeout(() => {
        isLongPress = true;
        if (isAdminAuthenticated()) {
          triggerSoundModal();
        }
      }, 400);
    }, { passive: true });

    btnSound.addEventListener('touchend', () => {
      if (pressTimer) clearTimeout(pressTimer);
    });

    btnSound.addEventListener('touchcancel', () => {
      if (pressTimer) clearTimeout(pressTimer);
    });
  }

  // Sync sound state change if toggled elsewhere
  window.addEventListener('ds:sound-state-change', (e) => {
    if (e.detail?.enabled !== undefined) {
      updateSoundUI(e.detail.enabled);
    }
  });

  // Theme toggle listener
  const btnTheme = document.getElementById('btnThemeToggle');
  if (btnTheme) {
    btnTheme.addEventListener('click', () => {
      toggleTheme();
    });
  }

  // Profile avatar & name modal trigger
  const btnProfile = document.getElementById('headerProfileBtn');
  if (btnProfile) {
    btnProfile.addEventListener('click', () => {
      import('../common/ProfileModal.js')
        .then(({ openProfileModal }) => openProfileModal({ isOnboarding: false }))
        .catch(() => {});
    });
  }

  // Initial sync of profile into DOM on listener attach (especially critical for pre-rendered shells)
  syncHeaderUserProfile();

  // Reactive listener for profile updates without reloading
  window.addEventListener('ds:profile-updated', (e) => {
    syncHeaderUserProfile(e.detail);
  });

  // Ensure current theme icon is rendered
  updateThemeUI(getStoredTheme());

  // Sync trash indicator on load
  storage.fetchTrash().then(trash => updateHeaderTrashIndicator()).catch(() => {});

  // Keyboard shortcut Cmd/Ctrl + K
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Initial telemetry fetch
  syncHeaderSystemTelemetry();

  // Low-frequency background telemetry refresh (60s on mobile/APK, 30s on desktop when active)
  let telemetryInterval = null;
  let lastResumeFetchTime = Date.now();
  const isMobileOrApk = typeof window !== 'undefined' && (Boolean(window.AndroidBridge) || /Android|iPhone|iPad|iPod/i.test(navigator?.userAgent || ''));
  const telemetryIntervalMs = isMobileOrApk ? 60000 : 30000;

  const triggerDebouncedResumeSync = () => {
    const now = Date.now();
    if (now - lastResumeFetchTime >= 20000) {
      lastResumeFetchTime = now;
      syncHeaderSystemTelemetry();
    }
  };

  const startTelemetryTimer = () => {
    if (!telemetryInterval) {
      telemetryInterval = setInterval(() => {
        if (typeof document !== 'undefined' && !document.hidden && document.visibilityState !== 'hidden') {
          syncHeaderSystemTelemetry();
        }
      }, telemetryIntervalMs);
    }
  };
  const stopTelemetryTimer = () => {
    if (telemetryInterval) {
      clearInterval(telemetryInterval);
      telemetryInterval = null;
    }
  };

  startTelemetryTimer();

  // Throttle timer on visibility change to preserve battery & avoid unnecessary wakeups
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || document.visibilityState === 'hidden') {
      stopTelemetryTimer();
    } else {
      triggerDebouncedResumeSync();
      startTelemetryTimer();
    }
  });

  // Handle native Android lifecycle pausing if dispatched
  window.addEventListener('ds:native-app-paused', stopTelemetryTimer);
  window.addEventListener('ds:native-app-resumed', () => {
    triggerDebouncedResumeSync();
    startTelemetryTimer();
  });
  window.addEventListener('ds:visibility-change', (e) => {
    if (e.detail?.hidden) {
      stopTelemetryTimer();
    } else {
      triggerDebouncedResumeSync();
      startTelemetryTimer();
    }
  });
}
