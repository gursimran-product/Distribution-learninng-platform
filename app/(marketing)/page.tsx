import type { Metadata } from 'next';
import { Hero } from '@/components/marketing/Hero';
import { NewsletterForm } from '@/components/marketing/NewsletterForm';
import { FlagshipCourse } from '@/components/marketing/FlagshipCourse';
import { RealityCheck } from '@/components/marketing/RealityCheck';
import { Offerings } from '@/components/marketing/Offerings';
import { Testimonials } from '@/components/marketing/Testimonials';

export const metadata: Metadata = {
  title: 'ScAile — Scale what you already built',
  description:
    'The learning and community platform for micro SaaS founders. Courses teach the distribution skill itself, and a community keeps you from doing it alone.',
};

export default function HomePage() {
  return (
    <main>
      <Hero />
      <section className="px-8 py-16">
        <NewsletterForm />
      </section>
      <section className="px-8 py-16">
        <FlagshipCourse />
      </section>
      <RealityCheck />
      <Offerings />
      <Testimonials />
    </main>
  );
}
