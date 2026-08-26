import Link from 'next/link';
import { DropdownMenu } from '@/components/ui/DropdownMenu';

const COURSES = [
  {
    href: '/education/distribution-fundamentals',
    title: 'Distribution fundamentals',
    description: 'The full beginner path, twelve modules in sequence',
  },
  {
    href: '/education',
    title: 'AI for distribution',
    description: 'Applying AI to distribution work, coming soon',
  },
];

export function EducationNavDropdown() {
  return (
    <DropdownMenu
      trigger={
        <Link
          href="/education"
          data-dropdown-trigger
          className="block rounded-lg px-3.5 py-2.5 text-[13.5px] font-bold tracking-[0.02em] text-ink-dim hover:bg-granite-2 hover:text-ink"
        >
          Education
        </Link>
      }
    >
      {COURSES.map((course) => (
        <Link
          key={course.href}
          href={course.href}
          role="menuitem"
          className="block rounded-lg px-3 py-[11px] text-left hover:bg-granite"
        >
          <div className="text-[13.5px] font-bold text-ink">{course.title}</div>
          <div className="text-[11.5px] text-ink-faint">{course.description}</div>
        </Link>
      ))}
    </DropdownMenu>
  );
}
