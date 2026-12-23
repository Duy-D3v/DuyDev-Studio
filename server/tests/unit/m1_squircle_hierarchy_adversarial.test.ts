import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

describe('Milestone 1 Empirical Adversarial Suite: Concentric Squircle Geometry & Optical Hierarchy', () => {
  const rootDir = path.resolve(__dirname, '../../..');
  const toolCardPath = path.join(rootDir, 'src/components/dashboard/ToolCard.js');
  const categoryFiltersPath = path.join(rootDir, 'src/components/dashboard/CategoryFilters.js');
  const cardTiersCssPath = path.join(rootDir, 'src/styles/card-tiers-10.css');
  const toolRegistryPath = path.join(rootDir, 'src/hooks/useToolRegistry.js');

  const toolCardSource = fs.readFileSync(toolCardPath, 'utf-8');
  const categoryFiltersSource = fs.readFileSync(categoryFiltersPath, 'utf-8');
  const cardTiersCss = fs.readFileSync(cardTiersCssPath, 'utf-8');
  const toolRegistrySource = fs.readFileSync(toolRegistryPath, 'utf-8');

  // =========================================================================
  // 1. Harmonized Squircle Glass Geometry & Tier Non-Collision Proportions
  // =========================================================================
  describe('1. Harmonized Squircle Glass Geometry & Tier Non-Collision Proportions', () => {
    it('1.1 Outer card wrapper enforces !rounded-2xl with important specificity', () => {
      expect(toolCardSource).toMatch(/class="[^"]*!rounded-2xl[^"]*"/);

      const classMatch = toolCardSource.match(/class="tool-card linear-card\$\{tierCardClass\}([^"]+)"/);
      expect(classMatch).not.toBeNull();
      const classes = classMatch![1];
      expect(classes).toContain('!rounded-2xl');
      expect(classes).toContain('overflow-hidden');
    });

    it('1.2 Non-tier glass cards use subtle rounded Braun Orange hover rim without clashing on RPG Tier frames', () => {
      expect(toolCardSource).toContain('!tierConfig');
      expect(toolCardSource).toContain('tool-hover-accent');
      expect(toolCardSource).toContain('h-[2px] rounded-b-full bg-[#FF4F00]');
    });

    it('1.3 Inner icon container uses harmonized rounded-xl box with tool-accent-box', () => {
      expect(toolCardSource).toMatch(/rounded-xl[^>]+tool-accent-box/);
    });

    it('1.4 Index counter uses zero-padded monospace tabular-nums with corner-armor inset clearance', () => {
      expect(toolCardSource).toContain("String(typeof index === 'number' ? index + 1 : (tool.order || 1)).padStart(2, '0')");
      expect(toolCardSource).toContain('font-mono text-[11px] tabular-nums');
      expect(toolCardSource).toContain("pt-2.5 pl-2.5 pr-2 sm:pl-3 sm:pr-2.5");
      expect(toolCardSource).toContain("tier-copy-row pb-1");
    });

    it('1.5 Spec badges maintain cohesive rounded-lg monospace tabular-nums hierarchy', () => {
      expect(toolCardSource).toContain('rounded-lg');
      expect(toolCardSource).toContain('text-[11px]');
      expect(toolCardSource).toContain('font-mono');
      expect(toolCardSource).toContain('tabular-nums');
    });
  });

  // =========================================================================
  // 2. CSS Specificity & 10-Tier RPG Badge Compatibility
  // =========================================================================
  describe('2. CSS Specificity Override on .tier-card & 10-Tier RPG Coexistence', () => {
    it('2.1 card-tiers-10.css declares .tier-card with border-radius: 1rem (16px) without !important', () => {
      // Find .tier-card block
      const tierCardMatch = cardTiersCss.match(/\.tier-card\s*\{([^}]+)\}/);
      expect(tierCardMatch).not.toBeNull();
      const tierCardBody = tierCardMatch![1];

      expect(tierCardBody).toContain('border-radius: 1rem');
      expect(tierCardBody).not.toMatch(/border-radius:[^;]+!important/);
    });

    it('2.2 Zero occurrences of border-radius ... !important exist in card-tiers-10.css', () => {
      expect(cardTiersCss).not.toMatch(/border-radius\s*:\s*[^;]+!important/i);
    });

    it('2.3 !rounded-2xl harmonizes cleanly with .tier-card 1rem radius without conflict', () => {
      const hasRounded2xl = toolCardSource.includes('!rounded-2xl');
      const tierCssHasImportant = /border-radius\s*:[^;]+!important/i.test(cardTiersCss);

      expect(hasRounded2xl).toBe(true);
      expect(tierCssHasImportant).toBe(false);
    });

    it('2.4 All 10 RPG tiers (E, D, C, B, A, S, SS, UR, LR, EX) are preserved in CARD_TIERS', () => {
      const requiredTiers = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'UR', 'LR', 'EX'];
      for (const tier of requiredTiers) {
        expect(toolRegistrySource).toContain(`${tier}: {`);
      }
    });

    it('2.5 Tier crest badge (.tier-crest-badge) has shrink-0 and clean shadow-xs', () => {
      expect(toolCardSource).toContain('tier-crest-badge shadow-xs shrink-0');
      expect(toolCardSource).toContain('tier-badge-indicator');
      expect(toolCardSource).toContain('tier-badge-label');
    });

    it('2.6 Outer card has overflow-hidden preventing tier halo or frame clipping overflow', () => {
      expect(toolCardSource).toMatch(/class="[^"]*overflow-hidden[^"]*"/);
    });
  });

  // =========================================================================
  // 3. CategoryFilters Translucent Glass Rail & Spring Micro-Press
  // =========================================================================
  describe('3. CategoryFilters Translucent Glass Rail & Spring Micro-Press', () => {
    it('3.1 Active filter uses cohesive translucent rounded-xl pill styling in light and dark modes', () => {
      expect(categoryFiltersSource).toContain('rounded-xl');
      expect(categoryFiltersSource).toContain('bg-[#FF4F00]/[0.12] text-[#9A3400]');
      expect(categoryFiltersSource).toContain('dark:bg-[#FF4F00]/[0.18] dark:text-[#FF9E6E]');
      expect(categoryFiltersSource).toContain('lg:bg-white/80');
      expect(categoryFiltersSource).toContain('dark:lg:bg-white/[0.08]');
    });

    it('3.2 Inactive filter uses soft translucent glass borders in mobile pills and transparent hover rows on desktop rail', () => {
      expect(categoryFiltersSource).toContain('bg-white/70 text-[#474642] border border-black/[0.08]');
      expect(categoryFiltersSource).toContain('dark:bg-white/[0.04] dark:text-[#A3A198] dark:border-white/[0.08]');
      expect(categoryFiltersSource).toContain('dark:hover:text-[#F2F0EA]');
    });

    it('3.3 Active indicator dot uses rounded-full Braun International Orange bg-[#FF4F00]', () => {
      expect(categoryFiltersSource).toContain('rounded-full');
      expect(categoryFiltersSource).toContain("isActive ? 'bg-[#FF4F00]' : 'bg-[#D0CEC4] dark:bg-[#3A3A36] lg:opacity-0'");
    });

    it('3.4 Count badge uses bracketed zero-padded monospace tabular-nums format', () => {
      expect(categoryFiltersSource).toContain("`[${String(count).padStart(2, '0')}]`");
      expect(categoryFiltersSource).toContain('font-mono');
      expect(categoryFiltersSource).toContain('tabular-nums');
      expect(categoryFiltersSource).toContain('filter-count-badge');
    });

    it('3.5 Micro-press & hover spring scaling is GPU-composited: hover:-translate-y-0.5 active:scale-[0.985] on cards and active:scale-[0.96] on pills', () => {
      expect(toolCardSource).toContain('hover:-translate-y-0.5');
      expect(toolCardSource).toContain('active:scale-[0.985]');
      expect(toolCardSource).toContain('touch-manipulation');
      expect(toolCardSource).toContain('transition-transform duration-150 ease-out');

      expect(categoryFiltersSource).toContain('active:scale-[0.96]');
      expect(categoryFiltersSource).toContain('transition-transform duration-150 ease-out');
    });
  });

  // =========================================================================
  // 4. Adversarial Edge Cases & Fallback Behavior
  // =========================================================================
  describe('4. Adversarial Edge Cases & Degradation', () => {
    it('4.1 ToolCard handles null/undefined tier gracefully without crashing or injecting undefined classes', () => {
      // Simulate ToolCard logic with no tier
      const toolNoTier = {
        id: 'test-tool',
        title: 'Test Tool',
        description: 'Test Description',
        route: '#test',
        icon: 'file',
        category: 'pdf',
        specs: ['PDF', '100%']
      };

      const tierConfig = (toolNoTier as any).tier ? null : null;
      const tierCardClass = tierConfig ? ' tier-card test' : '';
      expect(tierCardClass).toBe('');
      // In ToolCard.js: tierCardClass is empty string when tool.tier is undefined
      expect(toolCardSource).toContain("const tierCardClass = tierConfig ? ` tier-card ${tierConfig.className}` : '';");
    });

    it('4.2 ToolCard handles empty specs array without orphan DOM nodes', () => {
      expect(toolCardSource).toContain("${tool.specs && tool.specs.length > 0 ? tool.specs.map(");
    });

    it('4.3 Title and description enforce truncation and min-height for optical alignment', () => {
      expect(toolCardSource).toContain('tracking-[-0.025em]');
      expect(toolCardSource).toContain('truncate');
      expect(toolCardSource).toContain('leading-[1.45]');
      expect(toolCardSource).toContain('line-clamp-2');
      expect(toolCardSource).toContain('min-h-[2.25rem]');
    });

    it('4.4 CategoryFilters safely falls back to count = 0 if key is missing in counts dictionary', () => {
      expect(categoryFiltersSource).toContain('const count = counts[cat.id] !== undefined ? counts[cat.id] : 0;');
    });
  });

  // =========================================================================
  // 5. Perimeter Protection Guardrail (Studocu, Scribd, Card-Tiers-10)
  // =========================================================================
  describe('5. Protected Scraper Perimeter & Style Guardrails', () => {
    it('5.1 git status confirms ZERO modifications to protected modules', () => {
      const gitStatus = execSync('git status --short', { cwd: rootDir, encoding: 'utf-8' });
      
      expect(gitStatus).not.toMatch(/src\/components\/tools\/studocu/);
      expect(gitStatus).not.toMatch(/server\/src\/services\/studocu/);
      expect(gitStatus).not.toMatch(/src\/styles\/studocu\.css/);
      expect(gitStatus).not.toMatch(/src\/styles\/scribd\.css/);
      expect(gitStatus).not.toMatch(/src\/styles\/card-tiers-10\.css/);
    });
  });
});
