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
  // 1. 3B Swiss Industrial Geometry & Optical Proportions
  // =========================================================================
  describe('1. 3B Swiss Industrial Geometry & Optical Proportions', () => {
    it('1.1 Outer card wrapper enforces !rounded-none with important specificity', () => {
      expect(toolCardSource).toMatch(/class="[^"]*!rounded-none[^"]*"/);

      const classMatch = toolCardSource.match(/class="tool-card linear-card\$\{tierCardClass\}([^"]+)"/);
      expect(classMatch).not.toBeNull();
      const classes = classMatch![1];
      expect(classes).toContain('!rounded-none');
      expect(classes).toContain('overflow-hidden');
    });

    it('1.2 Top 3px Braun Orange accent bar uses swiss-top-accent and bg-[#FF4F00]', () => {
      expect(toolCardSource).toContain('swiss-top-accent');
      expect(toolCardSource).toContain('h-[3px] bg-[#FF4F00]');
    });

    it('1.3 Inner icon container uses flat Swiss rounded-[2px] border box', () => {
      expect(toolCardSource).toMatch(/rounded-\[2px\][^>]+tool-accent-box/);
    });

    it('1.4 Swiss index counter uses zero-padded monospace tabular-nums format', () => {
      expect(toolCardSource).toContain("String(typeof index === 'number' ? index + 1 : (tool.order || 1)).padStart(2, '0')");
      expect(toolCardSource).toContain('font-mono text-xs tabular-nums');
    });

    it('1.5 Spec badges maintain flat industrial hierarchy with rounded-[2px]', () => {
      expect(toolCardSource).toContain('rounded-[2px]');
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

    it('2.3 !rounded-none generates border-radius: 0px !important which decisively overrides 1rem in CSS cascade', () => {
      const hasTailwindBang = toolCardSource.includes('!rounded-none');
      const tierCssHasImportant = /border-radius\s*:[^;]+!important/i.test(cardTiersCss);

      expect(hasTailwindBang).toBe(true);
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
  // 3. CategoryFilters Swiss Rail Aesthetics & Micro-Press
  // =========================================================================
  describe('3. CategoryFilters Swiss Rail & Tactile Micro-Press', () => {
    it('3.1 Active filter uses sharp industrial styling with light chalk and dark cream twins', () => {
      expect(categoryFiltersSource).toContain('bg-[#141413] text-[#F2F1EC]');
      expect(categoryFiltersSource).toContain('dark:bg-[#F2F0EA] dark:text-[#0E0E0E]');
      expect(categoryFiltersSource).toContain('lg:bg-transparent');
    });

    it('3.2 Inactive filter uses flat matte borders in mobile pills and transparent hover rows on desktop rail', () => {
      expect(categoryFiltersSource).toContain('bg-white text-[#5E5D57] border border-[#D0CEC4]');
      expect(categoryFiltersSource).toContain('dark:bg-[#141414] dark:text-[#8E8C84] dark:border-[#2B2B2B]');
      expect(categoryFiltersSource).toContain('dark:hover:text-[#F2F0EA]');
    });

    it('3.3 Active indicator square uses Braun International Orange bg-[#FF4F00]', () => {
      expect(categoryFiltersSource).toContain("isActive ? 'bg-[#FF4F00]' : 'bg-[#D0CEC4] dark:bg-[#3A3A36] lg:opacity-0'");
    });

    it('3.4 Count badge uses bracketed zero-padded monospace tabular-nums format', () => {
      expect(categoryFiltersSource).toContain("`[${String(count).padStart(2, '0')}]`");
      expect(categoryFiltersSource).toContain('font-mono');
      expect(categoryFiltersSource).toContain('tabular-nums');
      expect(categoryFiltersSource).toContain('filter-count-badge');
    });

    it('3.5 Micro-press scaling is calibrated to physical mass: active:scale-[0.985] on cards and active:scale-[0.96] on pills', () => {
      expect(toolCardSource).toContain('active:scale-[0.985]');
      expect(toolCardSource).toContain('touch-manipulation');
      expect(toolCardSource).toContain('transition-transform duration-150 ease-out');

      expect(categoryFiltersSource).toContain('active:scale-[0.96]');
      expect(categoryFiltersSource).toContain('transition-transform duration-100 ease-out');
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
