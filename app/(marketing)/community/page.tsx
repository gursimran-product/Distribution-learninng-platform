import type { Metadata } from 'next';
import { ComingSoonScreen } from '@/components/marketing/ComingSoonScreen';

export const metadata: Metadata = {
  title: 'Community — ScAile',
  description: 'Small, stage-matched founder groups are coming to ScAile. Not open yet.',
};

export default function CommunityPage() {
  return (
    <main>
      <ComingSoonScreen
        emoji="🏗️"
        heading="The community is being built, brick by brick"
        body="We are putting together small groups of founders at a similar point, so you always have people to check in with. It is not open yet, and we would rather launch it right than rush it."
        note="Want in early? Subscribe to the newsletter on the home page and you will hear the moment doors open."
      />
    </main>
  );
}
