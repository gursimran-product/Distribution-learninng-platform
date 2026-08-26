import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { courseSchema, type Course } from '../content/schema';
import { distributionFundamentals } from '../content/courses/distribution-fundamentals';
import { aiForDistribution } from '../content/courses/ai-for-distribution';
import type { Database } from '../lib/types/database';

config({ path: '.env.local' });

/**
 * pnpm seed — parses content/courses/*.ts, validates, and upserts
 * courses -> modules -> resources in order. Resources absent from a
 * reseed are soft-deleted (deleted_at set), never hard-deleted, so
 * resource_progress rows never orphan. See ARCHITECTURE.md §6.2.
 *
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Never imported
 * from anywhere under app/ — the service-role key must never enter the
 * request path.
 */

const ALL_COURSES: Course[] = [distributionFundamentals, aiForDistribution];

function fail(message: string): never {
  console.error(`[seed] FAILED: ${message}`);
  process.exit(1);
}

function validateContent(courses: Course[]): Course[] {
  const parsed: Course[] = [];

  for (const raw of courses) {
    const result = courseSchema.safeParse(raw);
    if (!result.success) {
      fail(
        `content/courses/${raw.slug}.ts failed schema validation: ${result.error.message}`,
      );
    }
    parsed.push(result.data);
  }

  const freeModules = parsed.flatMap((c) => c.modules).filter((m) => m.isFree);
  if (freeModules.length > 1) {
    fail(
      `expected exactly one free module, found ${freeModules.length}: ${freeModules.map((m) => m.name).join(', ')}`,
    );
  }

  for (const course of parsed) {
    const sortOrders = course.modules.map((m) => m.sortOrder);
    if (new Set(sortOrders).size !== sortOrders.length) {
      fail(`${course.slug} has duplicate module sortOrder values`);
    }
    const seqs = course.modules.map((m) => m.seq);
    if (new Set(seqs).size !== seqs.length) {
      fail(`${course.slug} has duplicate module seq values`);
    }

    for (const courseModule of course.modules) {
      const resourceSortOrders = courseModule.resources.map((_, i) => i);
      if (new Set(resourceSortOrders).size !== resourceSortOrders.length) {
        fail(`${course.slug} module ${courseModule.seq} has duplicate resource ordering`);
      }
    }
  }

  return parsed;
}

async function main() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    fail(
      'SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY must be set',
    );
  }

  const courses = validateContent(ALL_COURSES);
  const supabase = createClient<Database>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  for (const course of courses) {
    const { data: courseRow, error: courseError } = await supabase
      .from('courses')
      .upsert(
        {
          slug: course.slug,
          title: course.title,
          description: course.description,
          status: course.status,
          sort_order: course.sortOrder,
        },
        { onConflict: 'slug' },
      )
      .select('id')
      .single();

    if (courseError || !courseRow) {
      fail(`upserting course ${course.slug}: ${courseError?.message}`);
    }

    const keptModuleIds: string[] = [];

    for (const courseModule of course.modules) {
      const { data: moduleRow, error: moduleError } = await supabase
        .from('modules')
        .upsert(
          {
            course_id: courseRow.id,
            seq: courseModule.seq,
            sort_order: courseModule.sortOrder,
            name: courseModule.name,
            summary: courseModule.summary ?? null,
            is_free: courseModule.isFree,
          },
          { onConflict: 'course_id,sort_order' },
        )
        .select('id')
        .single();

      if (moduleError || !moduleRow) {
        fail(
          `upserting module ${course.slug}/${courseModule.seq}: ${moduleError?.message}`,
        );
      }
      keptModuleIds.push(moduleRow.id);

      const keptResourceSortOrders: number[] = [];

      for (const [index, resource] of courseModule.resources.entries()) {
        const sortOrder = index + 1;
        keptResourceSortOrders.push(sortOrder);

        const { error: resourceError } = await supabase.from('resources').upsert(
          {
            module_id: moduleRow.id,
            sort_order: sortOrder,
            kind: resource.kind,
            title: resource.title,
            topics: resource.topics,
            priority: resource.priority,
            youtube_id: resource.kind === 'video' ? resource.youtubeId : null,
            search_query: resource.kind === 'search' ? resource.searchQuery : null,
            deleted_at: null,
          },
          { onConflict: 'module_id,sort_order' },
        );

        if (resourceError) {
          fail(
            `upserting resource ${course.slug}/${courseModule.seq}/${resource.title}: ${resourceError.message}`,
          );
        }
      }

      const { error: softDeleteError } = await supabase
        .from('resources')
        .update({ deleted_at: new Date().toISOString() })
        .eq('module_id', moduleRow.id)
        .is('deleted_at', null)
        .not('sort_order', 'in', `(${keptResourceSortOrders.join(',') || '0'})`);

      if (softDeleteError) {
        fail(
          `soft-deleting stale resources for ${course.slug}/${courseModule.seq}: ${softDeleteError.message}`,
        );
      }
    }
  }

  console.log('[seed] done');
}

main().catch((error: unknown) => {
  fail(error instanceof Error ? error.message : String(error));
});
