/**
 * The single gating helper. Postgres RLS (supabase/migrations/0003_rls.sql)
 * is the authoritative gate — this function only decides what a Server
 * Component should *render* for a module, matching what RLS already
 * allowed it to *query*. See ARCHITECTURE.md §5.3, layer 2.
 */
export function canViewModuleResources(
  module: { isFree: boolean },
  isAuthenticated: boolean,
): boolean {
  return module.isFree || isAuthenticated;
}
