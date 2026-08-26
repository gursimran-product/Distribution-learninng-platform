import Link from 'next/link';
import { EducationNavDropdown } from '@/components/layout/EducationNavDropdown';

const NAV_LINK_CLASS =
  'block rounded-lg px-3.5 py-2.5 text-[13.5px] font-bold tracking-[0.02em] text-ink-dim hover:bg-granite-2 hover:text-ink';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line-soft bg-void/[0.88] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-8 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div>
            <div className="font-display text-xl leading-[1.1] font-bold">
              Sc
              <span className="bg-linear-to-r from-violet to-pink bg-clip-text text-transparent">
                AI
              </span>
              le
            </div>
            <div className="mt-0.5 hidden font-mono text-[9.5px] tracking-[0.1em] text-ink-faint uppercase min-[901px]:block">
              Scale what you already built
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-0.5">
          <Link href="/community" className={NAV_LINK_CLASS}>
            Community
          </Link>
          <Link href="/events" className={NAV_LINK_CLASS}>
            Events
          </Link>
          <EducationNavDropdown />
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="rounded-lg bg-transparent px-3 py-2.5 text-[13.5px] font-bold text-ink-dim hover:bg-granite-2 hover:text-ink"
          >
            Sign in
          </button>
          <button
            type="button"
            className="rounded-[9px] bg-linear-to-br from-violet to-violet-deep px-[18px] py-2.5 text-[13.5px] font-bold text-onaccent hover:brightness-[1.08]"
          >
            Start learning
          </button>
        </div>
      </div>
    </header>
  );
}
