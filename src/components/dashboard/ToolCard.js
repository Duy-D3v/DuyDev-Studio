/**
 * Tool Card Component (Dark Professional Minimalism with Soft Color Accents)
 */


import { renderToolIcon } from '../common/ToolIcons.js';
import { getCardTierConfig } from '../../hooks/useToolRegistry.js';
import { renderTierStructuralLayers, renderTierIconHalo } from './TierFrameAssets.js';

const CATEGORY_LABELS = {
  all: 'Tất cả',
  pdf: 'PDF',
  convert: 'Chuyển đổi',
  archive: 'File nén',
  qr: 'Mã QR',
  media: 'Media',
  system: 'Tiện ích',
  advanced: 'Nâng cao'
};

const TIER_SUBTITLES = {
  E: { text: 'Novice • Khởi Nguyên Sắc Đá', color: 'text-zinc-500 dark:text-zinc-400' },
  D: { text: 'Apprentice • Tân Thủ Thanh Đồng', color: 'text-sky-600 dark:text-sky-400' },
  C: { text: 'Adept • Bạch Ngân Tinh Anh', color: 'text-emerald-600 dark:text-emerald-400' },
  B: { text: 'Elite • Hoàng Kim Cao Cấp', color: 'text-blue-600 dark:text-blue-400' },
  A: { text: 'Expert • Lam Ngọc Huyền Bí', color: 'text-amber-600 dark:text-amber-400' },
  S: { text: 'Master • Tử Kim Siêu Việt', color: 'text-purple-600 dark:text-purple-400' },
  SS: { text: 'Grandmaster • Huyết Ma Đại Cao Thủ', color: 'text-rose-600 dark:text-rose-400' },
  UR: { text: 'Ultra Rare • Thần Thoại Lăng Kính', color: 'text-pink-600 dark:text-pink-400' },
  LR: { text: 'Legendary • Thái Dương Truyền Thuyết', color: 'text-amber-500 dark:text-amber-400' },
  EX: { text: 'Transcendent • Hư Không Tối Thượng', color: 'text-cyan-600 dark:text-cyan-400' }
};

export function renderToolCard(tool, index = null) {
  const accent = tool.color || '#FF4F00';
  const categoryLabel = CATEGORY_LABELS[tool.category] || tool.category;
  const contrastMap = {
    '#F59E0B': '#B45309', // Amber-700
    '#EA580C': '#C2410C', // Orange-700 (Scribd Terracotta)
    '#0EA5E9': '#0369A1', // Sky-700
    '#8B5CF6': '#6D28D9', // Purple-700
    '#10B981': '#047857', // Emerald-700
    '#64748B': '#334155', // Slate-700
    '#EC4899': '#BE185D', // Pink-700
    '#E11D48': '#BE123C', // Rose-700 (Media)
    '#1877F2': '#1D4ED8', // Blue-700 (Facebook)
    '#E1306C': '#BE185D', // Pink-700 (Instagram)
    '#1DB954': '#15803D', // Green-700 (Spotify)
    '#0077B5': '#0369A1', // SlideShare Blue
    '#4F46E5': '#3730A3', // Academic Indigo
    '#0D9488': '#0F766E', // ResearchGate Teal
    '#A1A1AA': '#3F3F46'  // Zinc-700
  };
  const contrastColor = contrastMap[accent] || accent;

  const tierConfig = tool.tier ? getCardTierConfig(tool.tier) : null;
  const tierSubtitle = tierConfig ? (TIER_SUBTITLES[tierConfig.code] || { text: `${tierConfig.name} • ${tierConfig.titleVi}`, color: 'text-[#63625C] dark:text-[#8E8C84]' }) : null;
  const tierCardClass = tierConfig ? ` tier-card ${tierConfig.className}` : '';
  const tierBadgeHtml = tierConfig ? `
    <div class="tier-crest-badge shadow-xs shrink-0" title="${tierConfig.name} - ${tierConfig.titleVi}">
      <span class="tier-badge-indicator"></span>
      <span class="tier-badge-label">${tierConfig.badgeText}</span>
    </div>
  `.trim() : '';

  const tierOrnamentsHtml = tierConfig ? renderTierStructuralLayers(tierConfig.code) : '';
  const tierIconHaloHtml = tierConfig ? renderTierIconHalo(tierConfig.code) : '';
  const indexLabel = String(typeof index === 'number' ? index + 1 : (tool.order || 1)).padStart(2, '0');
  const isFeatured = tool.id === 'studocu-dl';
  const isExTier = tierConfig?.code === 'EX';

  // Harmonized translucent glass surface for standard cards; Tier cards inherit RPG frame backgrounds cleanly
  const surfaceClasses = tierConfig
    ? ''
    : 'bg-white/80 dark:bg-[#141414]/80 hover:bg-white/95 dark:hover:bg-[#1A1A1A]/95';

  // Keep index badges, crests, icons & bottom row clear of RPG corner armor plates (48px–56px) and top/bottom keystones
  const topRowClearance = tierConfig ? 'pt-2.5 pl-2.5 pr-2 sm:pl-3 sm:pr-2.5' : '';
  const iconAnchorOffset = tierConfig ? 'ml-1.5' : '';
  const bottomRowClearance = tierConfig ? 'tier-copy-row pb-1' : '';

  const indexTextClass = isExTier
    ? 'text-cyan-200/90'
    : 'text-[#63625C] dark:text-[#8E8C84]';
  const descTextClass = isExTier
    ? 'text-slate-200/90'
    : 'text-[#5E5D57] dark:text-[#9E9C94]';
  const categoryTextClass = isExTier
    ? 'text-cyan-200/90'
    : 'text-[#63625C] dark:text-[#8E8C84]';
  const ctaTextClass = isExTier
    ? 'text-cyan-200 group-hover:text-white'
    : 'text-[#63625C] group-hover:text-[#FF4F00] dark:text-[#8E8C84] dark:group-hover:text-[#FF7033]';

  return `
    <a href="${tool.route}"
       class="tool-card linear-card${tierCardClass} group relative overflow-hidden p-5 sm:p-6 !rounded-2xl ${surfaceClasses} touch-manipulation hover:-translate-y-0.5 active:scale-[0.985] transition-transform duration-150 ease-out cursor-pointer flex flex-col justify-between select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF4F00] no-underline min-h-[224px]"
       data-tool-id="${tool.id}"
       aria-label="${tool.title} - ${tool.description}"
       style="--accent: ${accent}; --accent-contrast: ${contrastColor};">
      
      ${tierOrnamentsHtml}

      ${!tierConfig ? `
        <!-- Subtle Braun Orange hover rim for standard glass cards -->
        <div class="tool-hover-accent absolute top-0 inset-x-4 h-[2px] rounded-b-full bg-[#FF4F00] ${isFeatured ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'} transition-opacity duration-150 pointer-events-none z-20"></div>
      ` : ''}

      <div class="relative z-10">
        <!-- Row 1: Monospace Index & Optional Tier Crest (inset clear of corner armor plates) -->
        <div class="flex items-center justify-between gap-2 min-h-[22px] ${topRowClearance}">
          <span class="font-mono text-[11px] tabular-nums ${indexTextClass} tracking-wider shrink-0">${indexLabel}</span>
          <div class="flex items-center gap-1.5 shrink-0">
            ${tierBadgeHtml}
          </div>
        </div>

        <!-- Row 2: Translucent Icon Anchor -->
        <div class="mt-3.5 mb-3.5 ${iconAnchorOffset} inline-flex items-center justify-center relative shrink-0">
          ${tierIconHaloHtml}
          <div class="w-10 h-10 rounded-xl flex items-center justify-center tool-accent-box text-[#141413] dark:text-[#F2F0EA] group-hover:text-[#FF4F00] dark:group-hover:text-[#FF7033] transition-colors shrink-0">
            ${renderToolIcon(tool.id, tool.icon, 'w-5 h-5')}
          </div>
        </div>

        <!-- Row 3: Title & Technical Subtitle -->
        <h3 class="font-semibold text-[#141413] dark:text-[#F2F0EA] text-base sm:text-[17px] group-hover:text-[#C43C00] dark:group-hover:text-[#FF7033] transition-colors tracking-[-0.025em] truncate" title="${tool.title}">
          ${tool.title}
        </h3>
        ${tierSubtitle ? `
          <p class="text-[10.5px] font-mono uppercase tracking-wider mt-0.5 ${tierSubtitle.color}">
            ${tierSubtitle.text}
          </p>
        ` : ''}
        <p class="text-[12.5px] ${descTextClass} mt-1 leading-[1.45] line-clamp-2 min-h-[2.25rem]">
          ${tool.description}
        </p>

        <!-- Row 4: Cohesive Rounded Monospace Spec Tags -->
        <div class="flex flex-wrap gap-1.5 mt-3 min-h-[22px]">
          ${tool.specs && tool.specs.length > 0 ? tool.specs.map((spec, idx) => `
            <span class="px-2 py-0.5 rounded-lg text-[11px] font-mono font-medium tracking-tight tabular-nums border ${
              isExTier
                ? (idx === 0
                    ? 'bg-cyan-400/15 text-cyan-100 border-cyan-300/35'
                    : 'bg-white/[0.06] text-slate-200 border-white/[0.15]')
                : (idx === 0
                    ? 'bg-black/[0.04] dark:bg-white/[0.07] text-[#141413] dark:text-[#F2F0EA] border-black/[0.08] dark:border-white/[0.12]'
                    : 'bg-transparent text-[#63625C] dark:text-[#8E8C84] border-black/[0.06] dark:border-white/[0.08]')
            }">
              ${spec}
            </span>
          `).join('') : ''}
        </div>
      </div>

      <!-- Row 5: Bottom Metadata & Arrow CTA -->
      <div class="relative z-10 mt-5 flex items-center justify-between text-xs ${bottomRowClearance}">
        <span class="font-mono text-[11px] uppercase tracking-[0.08em] ${categoryTextClass}">
          ${categoryLabel}
        </span>
        <div class="tier-cta-btn flex items-center gap-1 text-xs font-mono font-medium ${ctaTextClass} transition-colors">
          <span class="sr-only">Mở</span>
          <i data-lucide="arrow-right" class="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"></i>
        </div>
      </div>

    </a>
  `.trim();
}

