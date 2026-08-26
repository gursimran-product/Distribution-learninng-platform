'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AccordionItem } from '@/components/ui/Accordion';
import { ModuleRow } from '@/components/education/ModuleRow';
import { LockedModulePanel } from '@/components/education/LockedModulePanel';
import { ModuleProgressBar } from '@/components/education/ModuleProgressBar';
import { ResourceRow, type PlayableResource } from '@/components/education/ResourceRow';
import { VideoPlayerStage } from '@/components/education/VideoPlayerStage';
import { useAuth } from '@/components/auth/AuthProvider';

export type ModuleAccordionEntry = {
  id: string;
  seq: string;
  name: string;
  unlocked: boolean;
  resources: PlayableResource[];
};

type ModuleAccordionProps = {
  modules: ModuleAccordionEntry[];
  coursePath: string;
};

export function ModuleAccordion({ modules, coursePath }: ModuleAccordionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const expandedSeq = searchParams.get('m') ?? '01';
  const playingResourceId = searchParams.get('r');
  const { openAuthModal, user } = useAuth();
  const isAuthenticated = Boolean(user);

  function setParams(next: { m?: string; r?: string | null }) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.m !== undefined) params.set('m', next.m);
    if (next.r !== undefined) {
      if (next.r === null) params.delete('r');
      else params.set('r', next.r);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function setExpandedSeq(seq: string) {
    if (seq === expandedSeq) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('m');
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    } else {
      setParams({ m: seq });
    }
  }

  function openSignup(seq: string) {
    // Carries the module the learner was trying to open through the auth
    // round trip, so unlocking returns them to it (spec: "preserving
    // position" — ARCHITECTURE.md §5.4).
    openAuthModal('signup', `${pathname}?m=${seq}`);
  }

  const playingModule = modules.find((m) =>
    m.resources.some((r) => r.id === playingResourceId),
  );
  const playingResource = playingModule?.resources.find(
    (r) => r.id === playingResourceId,
  );

  return (
    <div>
      {playingResource &&
        playingResource.kind === 'video' &&
        playingResource.youtubeId &&
        playingModule && (
          <VideoPlayerStage
            resourceId={playingResource.id}
            youtubeId={playingResource.youtubeId}
            moduleLabel={`${playingModule.seq}. ${playingModule.name}`}
            title={playingResource.title}
            topics={playingResource.topics}
            coursePath={coursePath}
            isAuthenticated={isAuthenticated}
            onClose={() => setParams({ r: null })}
          />
        )}

      {modules.map((module) => {
        const expanded = expandedSeq === module.seq;
        const completedCount = module.resources.filter(
          (r) => r.progressStatus === 'completed',
        ).length;

        return (
          <AccordionItem
            key={module.id}
            id={`module-${module.seq}`}
            expanded={expanded}
            onToggle={() =>
              module.unlocked ? setExpandedSeq(module.seq) : openSignup(module.seq)
            }
            disabled={!module.unlocked}
            disabledLabel={`Locked — sign up to unlock module ${module.seq}`}
            header={
              <ModuleRow
                seq={module.seq}
                name={module.name}
                unlocked={module.unlocked}
                resourceCount={module.resources.length}
                expanded={expanded}
                trailing={
                  module.unlocked &&
                  isAuthenticated && (
                    <ModuleProgressBar
                      completed={completedCount}
                      total={module.resources.length}
                    />
                  )
                }
              />
            }
          >
            {module.unlocked ? (
              <div className="space-y-1">
                {module.resources.map((resource) => (
                  <ResourceRow
                    key={resource.id}
                    resource={resource}
                    coursePath={coursePath}
                    isAuthenticated={isAuthenticated}
                    onPlay={(r) => setParams({ m: module.seq, r: r.id })}
                  />
                ))}
              </div>
            ) : (
              <LockedModulePanel onUnlockClick={() => openSignup(module.seq)} />
            )}
          </AccordionItem>
        );
      })}
    </div>
  );
}
