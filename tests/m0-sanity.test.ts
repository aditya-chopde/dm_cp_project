import { describe, expect, it } from 'vitest';
import { UNIT_3_MODULES, getModuleBySlug } from '@/lib/modules';

describe('M0 module registry', () => {
  it('registers all 11 Unit 3 modules with unique slugs and hrefs', () => {
    expect(UNIT_3_MODULES).toHaveLength(11);
    const slugs = new Set(UNIT_3_MODULES.map((m) => m.slug));
    const hrefs = new Set(UNIT_3_MODULES.map((m) => m.href));
    expect(slugs.size).toBe(11);
    expect(hrefs.size).toBe(11);
    expect(getModuleBySlug('pigeonhole').number).toBe('3.1');
    expect(getModuleBySlug('erdos-szekeres').number).toBe('3.11');
  });
});
