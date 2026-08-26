import { describe, expect, it } from 'vitest';
import { canViewModuleResources } from '@/lib/access';

describe('canViewModuleResources', () => {
  it('allows anonymous access to a free module', () => {
    expect(canViewModuleResources({ isFree: true }, false)).toBe(true);
  });

  it('denies anonymous access to a paid module', () => {
    expect(canViewModuleResources({ isFree: false }, false)).toBe(false);
  });

  it('allows authenticated access to any module', () => {
    expect(canViewModuleResources({ isFree: true }, true)).toBe(true);
    expect(canViewModuleResources({ isFree: false }, true)).toBe(true);
  });
});
