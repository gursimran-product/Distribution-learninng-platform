import { Badge } from '@/components/ui/Badge';

type ComingSoonScreenProps = {
  emoji: string;
  heading: string;
  body: string;
  note: string;
};

export function ComingSoonScreen({ emoji, heading, body, note }: ComingSoonScreenProps) {
  return (
    <div className="px-8 py-16">
      <div className="mx-auto max-w-[620px] text-center">
        <div aria-hidden="true" className="mb-2.5 text-[40px]">
          {emoji}
        </div>
        <div className="rounded-card border border-dashed border-line px-[34px] py-11">
          <Badge variant="coming-soon" className="mb-[18px]">
            Coming soon
          </Badge>
          <h2 className="text-[26px]">{heading}</h2>
          <p>{body}</p>
          <p className="mt-5 text-[13px] text-ink-faint">{note}</p>
        </div>
      </div>
    </div>
  );
}
