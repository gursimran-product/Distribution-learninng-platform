'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Swoosh } from '@/components/ui/Swoosh';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Input } from '@/components/ui/Input';
import { FormField } from '@/components/ui/FormField';
import { Dialog } from '@/components/ui/Dialog';
import { AccordionItem } from '@/components/ui/Accordion';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { isProduction } from '@/lib/isProduction';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <Eyebrow className="mb-4">{title}</Eyebrow>
      <div className="flex flex-wrap items-center gap-4">{children}</div>
    </section>
  );
}

export default function StyleguidePage() {
  if (isProduction()) notFound();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>('open-item');

  return (
    <main className="mx-auto max-w-[820px] px-8 py-16">
      <h1 className="mb-2">ScAile styleguide</h1>
      <p className="mb-10">
        Every primitive from components/ui, in every state. Not part of production
        routing.
      </p>

      <Section title="Button">
        <Button variant="primary">Primary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="primary" disabled>
          Disabled
        </Button>
        <div className="w-full max-w-[280px]">
          <Button variant="primary" block>
            Block
          </Button>
        </div>
      </Section>

      <Section title="Card">
        <Card className="w-[280px]">Static card</Card>
        <Card interactive className="w-[280px]">
          Interactive card (hover)
        </Card>
      </Section>

      <Section title="Swoosh">
        <p className="text-lg">
          <Swoosh variant="violet">be found</Swoosh>
        </p>
        <p className="text-lg">
          <Swoosh variant="pink">bootstrapped business</Swoosh>
        </p>
      </Section>

      <Section title="Badge">
        <Badge variant="core">Core</Badge>
        <Badge variant="supporting">Supporting</Badge>
        <Badge variant="find-on-yt">Find on YT</Badge>
        <Badge variant="coming-soon">Coming soon</Badge>
      </Section>

      <Section title="Avatar">
        <Avatar initials="JD" variant="self" />
        <Avatar initials="AK" variant="other" />
      </Section>

      <Section title="Input / FormField">
        <div className="w-[280px]">
          <FormField label="Email" htmlFor="sg-email">
            <Input id="sg-email" placeholder="you@example.com" />
          </FormField>
        </div>
        <div className="w-[280px]">
          <FormField
            label="Password"
            htmlFor="sg-password"
            error="Must be at least 8 characters"
          >
            <Input id="sg-password" type="password" invalid />
          </FormField>
        </div>
      </Section>

      <Section title="Dialog">
        <Button variant="outline" onClick={() => setDialogOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          aria-label="Example dialog"
        >
          <h3>Example dialog</h3>
          <p>Closes on Escape, backdrop click, and traps focus.</p>
          <Button variant="primary" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
        </Dialog>
      </Section>

      <Section title="Accordion">
        <div className="w-full">
          <AccordionItem
            id="sg-open"
            header={<span className="text-ink">Open item</span>}
            expanded={expanded === 'open-item'}
            onToggle={() => setExpanded(expanded === 'open-item' ? null : 'open-item')}
          >
            <p>Expanded panel content.</p>
          </AccordionItem>
          <AccordionItem
            id="sg-locked"
            header={<span className="text-ink-faint">Locked item</span>}
            expanded={false}
            onToggle={() => undefined}
            disabled
            disabledLabel="Locked — sign up to unlock"
          >
            <p>Never shown.</p>
          </AccordionItem>
        </div>
      </Section>

      <Section title="DropdownMenu">
        <DropdownMenu
          trigger={
            <button
              data-dropdown-trigger
              className="rounded-lg bg-granite-2 px-3.5 py-2.5 text-ink"
            >
              Hover or focus me
            </button>
          }
        >
          <div className="px-3 py-2.5 text-ink">Menu item one</div>
          <div className="px-3 py-2.5 text-ink">Menu item two</div>
        </DropdownMenu>
      </Section>
    </main>
  );
}
