import { Eyebrow } from '@/components/ui/Eyebrow';
import { Swoosh } from '@/components/ui/Swoosh';

const ROWS = [
  {
    num: '01',
    copy: 'Most weeks look like customer support and small fixes, not big product launches.',
  },
  {
    num: '02',
    copy: 'Your best channel is probably one you almost gave up on before it worked.',
  },
  {
    num: '03',
    copy: 'Growth is usually a hundred small consistent actions, rarely one lucky break.',
  },
];

export function RealityCheck() {
  return (
    <div className="border-y border-line-soft bg-granite px-8 py-16">
      <div className="mx-auto mb-9 max-w-[640px] text-center">
        <Eyebrow className="mb-4 justify-center">No hype</Eyebrow>
        <h2 className="text-[28px]">
          What does <Swoosh variant="pink">running a real bootstrapped business</Swoosh>{' '}
          actually look like?
        </h2>
      </div>
      <div className="mx-auto flex max-w-[680px] flex-col gap-3.5">
        {ROWS.map((row) => (
          <div
            key={row.num}
            className="flex items-start gap-3.5 rounded-[10px] border border-line-soft bg-granite-2 px-[18px] py-4"
          >
            <span className="shrink-0 pt-px font-mono text-[13px] font-medium text-pink">
              {row.num}
            </span>
            <p className="mb-0 text-[14.5px] text-ink">{row.copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
