import type { Metadata } from 'next';
import { ComingSoonScreen } from '@/components/marketing/ComingSoonScreen';

export const metadata: Metadata = {
  title: 'Events — ScAile',
  description: 'Live workshops, teardowns, and founder sessions are coming to ScAile.',
};

export default function EventsPage() {
  return (
    <main>
      <ComingSoonScreen
        emoji="📅"
        heading="Events are on the way"
        body="Live workshops, teardowns, and founder sessions are in the works. No recycled webinars, just useful rooms worth showing up to. We are lining up the first few now."
        note="The newsletter is where the first event dates will drop. Grab a spot on the list from the home page."
      />
    </main>
  );
}
