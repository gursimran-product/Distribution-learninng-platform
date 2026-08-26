export function SiteFooter() {
  return (
    <footer className="border-t border-line-soft px-8 py-[30px] text-center">
      <p className="mb-0 text-xs text-ink-faint">
        &copy; {new Date().getFullYear()} ScAile. All rights reserved.
      </p>
    </footer>
  );
}
