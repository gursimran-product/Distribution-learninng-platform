import Link from 'next/link';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Swoosh } from '@/components/ui/Swoosh';
import { buttonClasses } from '@/components/ui/Button';
import { HeroStartLearningButton } from '@/components/marketing/HeroStartLearningButton';

export function Hero() {
  return (
    <div
      className="relative overflow-hidden px-8 pt-[88px] pb-[70px]"
      style={{
        background:
          'radial-gradient(ellipse 55% 45% at 20% 10%, rgba(155,123,240,0.20), transparent 60%), radial-gradient(ellipse 50% 40% at 85% 60%, rgba(79,216,166,0.14), transparent 60%), linear-gradient(180deg, var(--color-void) 0%, var(--color-granite) 60%, var(--color-void) 100%)',
      }}
    >
      <div className="relative z-10 mx-auto max-w-[720px] text-center">
        <Eyebrow className="mb-4 justify-center">Our mission</Eyebrow>
        <h1 className="mb-[18px] text-[clamp(32px,4.6vw,50px)] leading-[1.15]">
          Every founder who can build deserves to know how to{' '}
          <Swoosh variant="violet">be found</Swoosh>.
        </h1>
        <p className="mx-auto mb-[30px] max-w-[560px] text-[16.5px]">
          ScAile is the learning and community platform for micro SaaS founders. Courses
          teach the distribution skill itself, and a community keeps you from doing it
          alone.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <HeroStartLearningButton />
          <Link href="/education" className={buttonClasses('outline')}>
            Browse education
          </Link>
        </div>
      </div>
    </div>
  );
}
