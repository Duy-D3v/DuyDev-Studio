import { soundEngine } from '../../utilities/soundEngine.js';

export const CATEGORIES = [
  { id: 'all', label: 'Tất cả', color: '#A1A1AA' },
  { id: 'pdf', label: 'PDF', color: '#F59E0B' },
  { id: 'convert', label: 'Chuyển đổi', color: '#8B5CF6' },
  { id: 'archive', label: 'File nén', color: '#0EA5E9' },
  { id: 'qr', label: 'Mã QR', color: '#10B981' },
  { id: 'media', label: 'Media', color: '#E11D48' },
  { id: 'system', label: 'Tiện ích', color: '#6366F1' },
  { id: 'advanced', label: 'Nâng cao', color: '#EC4899' }
];

export function getAdjacentCategory(currentCatId, direction = 'next', categoriesList = CATEGORIES) {
  const list = Array.isArray(categoriesList) && categoriesList.length > 0 ? categoriesList : CATEGORIES;
  const idx = list.findIndex(c => c.id === currentCatId);
  if (idx === -1) return null;
  if (direction === 'next') {
    return idx < list.length - 1 ? list[idx + 1].id : null;
  } else if (direction === 'prev') {
    return idx > 0 ? list[idx - 1].id : null;
  }
  return null;
}

const PILL_BASE_CLASSES = 'filter-pill flex items-center px-3 py-1.5 min-h-[40px] sm:min-h-[38px] lg:min-h-[40px] rounded-xl text-xs font-mono uppercase tracking-[0.06em] transition-transform duration-150 ease-out whitespace-nowrap active:scale-[0.96] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4F00]';
const PILL_ACTIVE_CLASSES = 'bg-[#FF4F00]/[0.12] text-[#9A3400] border border-[#FF4F00]/40 lg:bg-white/80 lg:text-[#141413] lg:border-black/[0.08] lg:shadow-sm dark:bg-[#FF4F00]/[0.18] dark:text-[#FF9E6E] dark:border-[#FF4F00]/45 dark:lg:bg-white/[0.08] dark:lg:text-[#F2F0EA] dark:lg:border-white/[0.12] dark:lg:shadow-none font-semibold';
const PILL_INACTIVE_CLASSES = 'bg-white/70 text-[#474642] border border-black/[0.08] hover:bg-white hover:border-black/[0.16] hover:text-[#141413] lg:bg-transparent lg:border-transparent lg:hover:bg-black/[0.04] dark:bg-white/[0.04] dark:text-[#A3A198] dark:border-white/[0.08] dark:hover:bg-white/[0.08] dark:hover:text-[#F2F0EA] dark:lg:bg-transparent dark:lg:border-transparent dark:lg:hover:bg-white/[0.05] font-medium';
const PILL_DOT_BASE_CLASSES = 'w-1.5 h-1.5 rounded-full shrink-0 mr-2';
const PILL_BADGE_ACTIVE_CLASSES = 'text-[#9A3400] lg:text-[#C43C00] dark:text-[#FF9E6E] dark:lg:text-[#FF7033]';
const PILL_BADGE_INACTIVE_CLASSES = 'text-[#63625C] dark:text-[#8E8C84]';

export function renderCategoryFilters(activeCategory = 'all', counts = {}, categoriesList = CATEGORIES) {
  const list = Array.isArray(categoriesList) && categoriesList.length > 0 ? categoriesList : CATEGORIES;
  return `
    <div class="w-full overflow-x-auto lg:overflow-visible no-scrollbar select-none touch-pan-x">
      <div id="categoryFilterBar" role="tablist" aria-label="Bộ lọc phân loại công cụ" class="flex lg:flex-col items-center lg:items-stretch gap-1.5 lg:gap-1 min-w-max lg:min-w-0">
        ${list.map(cat => {
          const isActive = cat.id === activeCategory;
          const count = counts[cat.id] !== undefined ? counts[cat.id] : 0;
          const formattedCount = `[${String(count).padStart(2, '0')}]`;

          return `
            <button 
              type="button"
              data-category="${cat.id}"
              role="tab"
              aria-selected="${isActive}"
              aria-pressed="${isActive}"
              class="${PILL_BASE_CLASSES} ${isActive ? PILL_ACTIVE_CLASSES : PILL_INACTIVE_CLASSES}">
              <span class="${PILL_DOT_BASE_CLASSES} ${isActive ? 'bg-[#FF4F00]' : 'bg-[#D0CEC4] dark:bg-[#3A3A36] lg:opacity-0'}"></span>
              <span>${cat.label}</span>
              <span class="filter-count-badge ml-1.5 lg:ml-auto text-[11px] font-mono tabular-nums ${isActive ? PILL_BADGE_ACTIVE_CLASSES : PILL_BADGE_INACTIVE_CLASSES}">${formattedCount}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function updateCategoryFilterPills(activeCategory = 'all', counts = {}, categoriesList = CATEGORIES) {
  const list = Array.isArray(categoriesList) && categoriesList.length > 0 ? categoriesList : CATEGORIES;
  const pills = Array.from(document.querySelectorAll('.filter-pill'));
  pills.forEach(btn => {
    const catId = btn.getAttribute('data-category');
    const isActive = catId === activeCategory;
    const count = counts[catId] !== undefined ? counts[catId] : 0;
    const formattedCount = `[${String(count).padStart(2, '0')}]`;

    btn.className = `${PILL_BASE_CLASSES} ${isActive ? PILL_ACTIVE_CLASSES : PILL_INACTIVE_CLASSES}`;
    btn.setAttribute('aria-selected', String(isActive));
    btn.setAttribute('aria-pressed', String(isActive));

    const dot = btn.querySelector('span:first-child');
    if (dot) {
      dot.className = `${PILL_DOT_BASE_CLASSES} ${isActive ? 'bg-[#FF4F00]' : 'bg-[#D0CEC4] dark:bg-[#3A3A36] lg:opacity-0'}`;
      dot.style.backgroundColor = '';
    }

    const badge = btn.querySelector('.filter-count-badge');
    if (badge) {
      badge.textContent = formattedCount;
      badge.className = `filter-count-badge ml-1.5 lg:ml-auto text-[11px] font-mono tabular-nums ${isActive ? PILL_BADGE_ACTIVE_CLASSES : PILL_BADGE_INACTIVE_CLASSES}`;
    }
  });
}

export function attachCategoryFilterListeners(onSelect) {
  const bar = document.getElementById('categoryFilterBar') || document.getElementById('dashboardCategoryBarContainer');
  const scrollContainer = bar ? (bar.closest('.overflow-x-auto') || bar) : null;

  if (scrollContainer && !scrollContainer.__hasDragSuppressor) {
    scrollContainer.__hasDragSuppressor = true;

    let touchStartX = 0;
    let touchStartY = 0;
    let isDragging = false;
    let suppressUntil = 0;

    scrollContainer.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isDragging = false;
      }
    }, { passive: true });

    scrollContainer.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && !isDragging) {
        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const dy = Math.abs(e.touches[0].clientY - touchStartY);
        if (dx > 6 || dy > 6) {
          isDragging = true;
        }
      }
    }, { passive: true });

    scrollContainer.addEventListener('touchend', () => {
      if (isDragging) {
        suppressUntil = Date.now() + 400;
        isDragging = false;
      }
    }, { passive: true });

    scrollContainer.addEventListener('touchcancel', () => {
      isDragging = false;
    }, { passive: true });

    // Capture phase click interceptor: if user dragged or swiped past boundary on tab bar,
    // suppress accidental synthetic click dispatch across any pill in the bar
    scrollContainer.addEventListener('click', (e) => {
      if (Date.now() < suppressUntil || isDragging) {
        e.preventDefault();
        e.stopPropagation();
        suppressUntil = 0;
        isDragging = false;
      }
    }, true);
  }

  const pills = Array.from(document.querySelectorAll('.filter-pill'));
  pills.forEach((btn, idx) => {
    if (btn.__hasCategoryListener) return;
    btn.__hasCategoryListener = true;

    btn.addEventListener('click', () => {
      soundEngine.playToggle();
      const cat = btn.getAttribute('data-category');
      onSelect(cat, btn);
    });

    btn.addEventListener('keydown', (e) => {
      let targetBtn = null;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        targetBtn = pills[(idx + 1) % pills.length];
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        targetBtn = pills[(idx - 1 + pills.length) % pills.length];
      }
      if (targetBtn) {
        targetBtn.focus();
        targetBtn.click();
      }
    });
  });
}
