/**
 * Recent Activity Component (Dark Professional Minimalism)
 * Collapsible activity feed dropbox with tool badges and direct workspace launcher
 */

import { storage } from '../../utilities/storage.js';
import { formatBytes, formatRelativeTime } from '../../utilities/formatters.js';
import { toolRegistry } from '../../hooks/useToolRegistry.js';

const STORAGE_KEY_RECENT_OPEN = 'ds_dashboard_recent_open';

function getStoredRecentOpenState() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const val = window.localStorage.getItem(STORAGE_KEY_RECENT_OPEN);
      if (val !== null) return val === 'true';
    } catch (_) {}
  }
  return false;
}

let isRecentActivityOpen = getStoredRecentOpenState();

export function isRecentActivityExpanded() {
  return isRecentActivityOpen;
}

export function setRecentActivityOpen(open) {
  isRecentActivityOpen = Boolean(open);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY_RECENT_OPEN, String(isRecentActivityOpen));
    } catch (_) {}
  }
}

export function toggleRecentActivity(forceState) {
  const next = typeof forceState === 'boolean' ? forceState : !isRecentActivityOpen;
  setRecentActivityOpen(next);
  return isRecentActivityOpen;
}

export function renderRecentActivity() {
  const allHistory = storage.getHistory();
  const history = allHistory.slice(0, 3);

  if (history.length === 0) return '';

  const isOpen = isRecentActivityOpen;

  return `
    <div id="recentActivityCard" class="bg-white/75 dark:bg-[#141414]/75 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] overflow-hidden transition-colors select-none">
      
      <!-- Clickable Dropbox Header -->
      <div id="recentActivityHeader" class="w-full flex items-center justify-between p-3.5 sm:p-4 select-none hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors">
        <button type="button" id="btnToggleRecentActivity" class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00] rounded-xl py-1 pr-2 active:scale-[0.99] transition-transform duration-150 ease-out" aria-expanded="${isOpen}" aria-controls="recentActivityBody">
          <div class="w-8 h-8 rounded-xl bg-[#FF4F00]/10 border border-[#FF4F00]/25 text-[#C43C00] dark:text-[#FF7033] flex items-center justify-center shrink-0">
            <i data-lucide="clock" class="w-4 h-4"></i>
          </div>
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-xs sm:text-sm font-mono uppercase tracking-wider font-semibold text-[#141413] dark:text-[#F2F0EA] group-hover:text-[#C43C00] dark:group-hover:text-[#FF7033] transition-colors truncate">Tác vụ gần đây</span>
            <span id="recentActivityCountBadge" class="px-2 py-0.5 rounded-lg text-[11px] font-mono tabular-nums font-semibold bg-[#FF4F00]/10 text-[#C43C00] dark:text-[#FF7033] border border-[#FF4F00]/25 shrink-0">
              ${allHistory.length} mục
            </span>
          </div>
        </button>

        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a href="#trash" class="text-xs text-[#63625C] hover:text-[#C43C00] dark:text-[#8E8C84] dark:hover:text-[#FF7033] font-mono font-medium flex items-center gap-1 active:scale-[0.96] transition-transform duration-150 ease-out px-2.5 py-1.5 rounded-xl glass-pill focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]" aria-label="Mở thùng rác">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> <span class="hidden sm:inline">Thùng rác</span>
          </a>
          <a href="#history" class="text-xs text-[#141413] hover:text-[#C43C00] dark:text-[#F2F0EA] dark:hover:text-[#FF7033] font-mono font-medium active:scale-[0.96] transition-transform duration-150 ease-out px-2.5 py-1.5 rounded-xl glass-pill focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]" aria-label="Xem tất cả lịch sử tác vụ">
            <span>Xem tất cả</span>
          </a>
          <button type="button" id="btnToggleRecentActivityChevron" class="w-8 h-8 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F2F1EC]/80 dark:bg-white/[0.06] text-[#474642] dark:text-[#B8B5AC] hover:text-[#141413] dark:hover:text-[#F2F0EA] flex items-center justify-center active:scale-[0.94] transition-transform duration-200 ease-out cursor-pointer ${isOpen ? 'rotate-180 text-[#141413] dark:text-[#F2F0EA]' : ''}" aria-label="${isOpen ? 'Thu gọn' : 'Mở rộng'}">
            <i data-lucide="chevron-down" class="w-4 h-4"></i>
          </button>
        </div>
      </div>

      <!-- Collapsible Body (Revealed on Click) -->
      <div id="recentActivityBody" class="${isOpen ? 'block' : 'hidden'} border-t border-black/[0.08] dark:border-white/[0.08] p-4 sm:p-5 space-y-3 bg-[#F2F1EC]/50 dark:bg-[#0E0E0E]/60">
        <div id="recentActivityCardsGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${history.map((item) => {
            const tool = toolRegistry.getToolById(item.toolId);
            const toolColor = tool.color || '#FF4F00';
            const toolBg = `${toolColor}15`;
            const toolBorder = `${toolColor}33`;

            return `
              <div data-recent-card-id="${item.id}"
                class="recent-activity-card p-3.5 sm:p-4 rounded-2xl flex flex-col justify-between gap-3 text-sm hover:border-[#FF4F00]/35 dark:hover:border-[#FF4F00]/40 transition">
                
                <!-- File Meta Info (Full width, clear hierarchy) -->
                <div class="flex items-start gap-3 min-w-0">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border border-black/[0.08] dark:border-white/[0.1] mt-0.5 text-[#141413] dark:text-[#F2F0EA] bg-[#F2F1EC]/80 dark:bg-white/[0.06]">
                    <i data-lucide="${tool.icon || 'check'}" class="w-4 h-4 sm:w-5 sm:h-5"></i>
                  </div>
                  
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5 mb-1">
                      <a href="${tool.route || '#'}" title="Chuyển đến ${tool.title}"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-mono uppercase tracking-wider font-semibold border border-black/[0.08] dark:border-white/[0.1] text-[#474642] dark:text-[#B8B5AC] bg-[#F2F1EC]/80 dark:bg-white/[0.06] transition hover:border-[#FF4F00]/40 hover:text-[#C43C00] dark:hover:text-[#FF7033] truncate max-w-[150px]">
                        <span>${tool.title || 'Công cụ'}</span>
                      </a>
                    </div>
                    <p class="font-semibold text-[#141413] dark:text-[#F2F0EA] truncate text-xs sm:text-sm font-mono tracking-tight" title="${item.fileName || 'Tệp không tên'}">
                      ${item.fileName || 'Tệp không tên'}
                    </p>
                    <p class="text-[11px] font-mono text-[#63625C] dark:text-[#8E8C84] mt-0.5 truncate">
                      ${formatBytes(item.resultSize)} • ${formatRelativeTime(item.timestamp || item.createdAt)}
                    </p>
                  </div>
                </div>

                <!-- Action Bar: Touch-adapted targets (min 38-44px), separated destructive trash -->
                <div class="pt-2.5 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <!-- Left: Primary & Quick Access Actions -->
                  <div class="flex items-center gap-1.5 flex-1 min-w-0">
                    ${item.downloadUrl ? `
                      <!-- Primary Download Button -->
                      <a href="${item.downloadUrl}" download="${item.fileName}" 
                        title="Tải về" 
                        aria-label="Tải về tệp ${item.fileName || ''}"
                        class="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#C43C00] hover:bg-[#A83300] text-white text-xs font-mono uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 active:scale-[0.96] transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]">
                        <i data-lucide="download" class="w-3.5 h-3.5"></i>
                        <span class="truncate">Tải về</span>
                      </a>

                      <!-- Preview Modal Button -->
                      <button type="button" data-preview-url="${item.downloadUrl}" data-file-name="${item.fileName}" data-file-size="${item.resultSize || 0}" 
                        title="Xem trước" 
                        aria-label="Xem trước tệp ${item.fileName || ''}"
                        class="btn-preview-recent min-w-[38px] min-h-[38px] p-2 text-[#474642] hover:text-[#141413] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] rounded-xl glass-pill active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00] transition-transform duration-150 ease-out inline-flex items-center justify-center cursor-pointer">
                        <i data-lucide="eye" class="w-4 h-4"></i>
                      </button>
                    ` : ''}

                    <!-- Open in Tool Workspace -->
                    <button type="button" data-open-in-tool="${item.id}" data-tool-id="${tool.id}" 
                      title="Mở trong ${tool.title}" 
                      aria-label="Mở tệp ${item.fileName || 'này'} trong ${tool.title}"
                      class="btn-open-in-tool min-w-[38px] min-h-[38px] p-2 text-[#474642] hover:text-[#C43C00] dark:text-[#B8B5AC] dark:hover:text-[#FF7033] rounded-xl glass-pill active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00] transition-transform duration-150 ease-out inline-flex items-center justify-center cursor-pointer">
                      <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
                    </button>

                    <!-- Copy Link or Content -->
                    <button type="button" data-copy-id="${item.id}" 
                      title="Sao chép" 
                      aria-label="Sao chép nội dung hoặc liên kết ${item.fileName || 'tệp'}"
                      class="btn-copy-recent min-w-[38px] min-h-[38px] p-2 text-[#474642] hover:text-[#141413] dark:text-[#B8B5AC] dark:hover:text-[#F2F0EA] rounded-xl glass-pill active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00] transition-transform duration-150 ease-out inline-flex items-center justify-center cursor-pointer">
                      <i data-lucide="copy" class="w-4 h-4"></i>
                    </button>
                  </div>

                  <!-- Right: Destructive Action isolated to prevent misclicks -->
                  <div class="pl-2 border-l border-black/[0.08] dark:border-white/[0.08] shrink-0">
                    <button type="button" data-trash-recent="${item.id}" 
                      title="Xoá" 
                      aria-label="Chuyển tệp ${item.fileName || 'này'} vào thùng rác"
                      class="btn-trash-recent min-w-[38px] min-h-[38px] p-2 text-[#63625C] hover:text-[#C43C00] hover:bg-[#FF4F00]/10 rounded-xl active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00] transition-transform duration-150 ease-out inline-flex items-center justify-center cursor-pointer">
                      <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                  </div>
                </div>

              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}
