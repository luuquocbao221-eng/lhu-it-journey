import { promises as fs } from "fs";
import path from "path";
import { INITIAL_SEED_DATA } from "./seed-data";
import { CURRICULUM_SEED } from "./curriculum-data";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";
import {
  JourneyDatabase,
  JourneyProfile,
  MemoryEntry,
  ProjectItem,
  RoadmapItem,
  SemesterReflection,
} from "@/types/journey";

const DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_DB_PATH = path.join(DATA_DIR, "local-db.json");

async function readLocalDb(): Promise<JourneyDatabase> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as JourneyDatabase;
    // Backward compatibility: older local DBs had no curriculum
    if (!Array.isArray(parsed.courses) || parsed.courses.length === 0) {
      parsed.courses = structuredClone(CURRICULUM_SEED);
    }
    return parsed;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      LOCAL_DB_PATH,
      JSON.stringify(INITIAL_SEED_DATA, null, 2),
      "utf-8"
    );
    return structuredClone(INITIAL_SEED_DATA);
  }
}

async function writeLocalDb(db: JourneyDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export async function getJourneyDatabase(includePrivate: boolean): Promise<JourneyDatabase> {
  let db: JourneyDatabase;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [profileRes, roadmapRes, memoriesRes, projectsRes, reflectionsRes, coursesRes] =
        await Promise.all([
          supabase.from("journey_profile").select("data").eq("id", "owner").maybeSingle(),
          supabase.from("roadmap_items").select("*").order("year").order("semester").order("created_at"),
          supabase.from("memories").select("*").order("date", { ascending: false }),
          supabase.from("projects").select("*").order("year", { ascending: false }).order("created_at", { ascending: false }),
          supabase.from("semester_reflections").select("*").order("year").order("semester"),
          supabase.from("course_scores").select("code, score10"),
        ]);

      // Auto-seed Supabase once on the owner's first authenticated session
      let isSeeded = Boolean(profileRes.data?.data);
      let roadmapRows = roadmapRes.data;
      let memoryRows = memoriesRes.data;
      let projectRows = projectsRes.data;

      if (includePrivate && !isSeeded && !profileRes.error && !roadmapRes.error) {
        await Promise.all([
          supabase.from("journey_profile").upsert({
            id: "owner",
            data: INITIAL_SEED_DATA.profile,
            updated_at: new Date().toISOString(),
          }),
          supabase.from("roadmap_items").upsert(
            INITIAL_SEED_DATA.roadmap.map((item) => ({
              id: item.id,
              year: item.year,
              semester: item.semester,
              category: item.category,
              title: item.title,
              description: item.description,
              is_core: item.isCore,
              status: item.status,
              created_at: item.createdAt,
            })),
            { onConflict: "id", ignoreDuplicates: true }
          ),
          supabase.from("memories").upsert(
            INITIAL_SEED_DATA.memories.map((entry) => ({
              id: entry.id,
              title: entry.title,
              content: entry.content,
              lesson_learned: entry.lessonLearned ?? null,
              date: entry.date,
              mood: entry.mood,
              tags: entry.tags,
              year: entry.year,
              semester: entry.semester,
              roadmap_item_id: entry.roadmapItemId ?? null,
              is_public: entry.isPublic,
              media: entry.media,
              created_at: entry.createdAt,
            })),
            { onConflict: "id", ignoreDuplicates: true }
          ),
          supabase.from("projects").upsert(
            INITIAL_SEED_DATA.projects.map((project) => ({
              id: project.id,
              name: project.name,
              tagline: project.tagline,
              description: project.description,
              status: project.status,
              tech_stack: project.techStack,
              year: project.year,
              repo_url: project.repoUrl ?? null,
              live_url: project.liveUrl ?? null,
              cover_image: project.coverImage ?? null,
              highlights: project.highlights,
              is_public: project.isPublic,
              created_at: project.createdAt,
            })),
            { onConflict: "id", ignoreDuplicates: true }
          ),
        ]);
        const [reRoadmap, reMemories, reProjects] = await Promise.all([
          supabase.from("roadmap_items").select("*").order("year").order("semester").order("created_at"),
          supabase.from("memories").select("*").order("date", { ascending: false }),
          supabase.from("projects").select("*").order("year", { ascending: false }).order("created_at", { ascending: false }),
        ]);
        roadmapRows = reRoadmap.data;
        memoryRows = reMemories.data;
        projectRows = reProjects.data;
        isSeeded = true;
      }

      const hasAnyData = isSeeded || Boolean(memoryRows?.length) || Boolean(roadmapRows?.length);

      const scoreMap = new Map<string, number | null>(
        (coursesRes.data ?? []).map((c) => [c.code as string, c.score10 !== null ? Number(c.score10) : null])
      );

      db = {
        courses: CURRICULUM_SEED.map((c) => ({
          ...c,
          score10: scoreMap.has(c.code) ? (scoreMap.get(c.code) ?? null) : null,
        })),
        profile: (profileRes.data?.data as JourneyProfile) || INITIAL_SEED_DATA.profile,
        roadmap: hasAnyData && roadmapRows?.length
          ? roadmapRows.map((r) => ({
              id: r.id,
              year: r.year,
              semester: r.semester,
              category: r.category,
              title: r.title,
              description: r.description,
              isCore: r.is_core,
              status: r.status,
              createdAt: r.created_at,
            }))
          : INITIAL_SEED_DATA.roadmap,
        memories: hasAnyData && memoryRows
          ? memoryRows.map((m) => ({
              id: m.id,
              title: m.title,
              content: m.content,
              lessonLearned: m.lesson_learned ?? undefined,
              date: m.date,
              mood: m.mood,
              tags: m.tags ?? [],
              year: m.year,
              semester: m.semester,
              roadmapItemId: m.roadmap_item_id ?? undefined,
              isPublic: m.is_public,
              media: m.media ?? [],
              createdAt: m.created_at,
            }))
          : INITIAL_SEED_DATA.memories,
        projects: hasAnyData && projectRows
          ? projectRows.map((p) => ({
              id: p.id,
              name: p.name,
              tagline: p.tagline,
              description: p.description,
              status: p.status,
              techStack: p.tech_stack ?? [],
              year: p.year,
              repoUrl: p.repo_url ?? undefined,
              liveUrl: p.live_url ?? undefined,
              coverImage: p.cover_image ?? undefined,
              highlights: p.highlights ?? [],
              isPublic: p.is_public,
              createdAt: p.created_at,
            }))
          : INITIAL_SEED_DATA.projects,
        reflections: hasAnyData && reflectionsRes.data
          ? reflectionsRes.data.map((r) => ({
              id: r.id,
              year: r.year,
              semester: r.semester,
              gpaAchieved: r.gpa_achieved !== null ? Number(r.gpa_achieved) : null,
              dsaCount: r.dsa_count,
              englishProgress: r.english_progress,
              chineseProgress: r.chinese_progress,
              clubContribution: r.club_contribution,
              wins: r.wins,
              mistakesAndFixes: r.mistakes_and_fixes,
              nextSemesterFocus: r.next_semester_focus,
              selfScore: r.self_score,
              isPublic: r.is_public,
              updatedAt: r.updated_at,
            }))
          : INITIAL_SEED_DATA.reflections,
      };
    } else {
      db = await readLocalDb();
    }
  } else {
    db = await readLocalDb();
  }

  if (includePrivate) return db;

  return {
    ...db,
    memories: db.memories.filter((m) => m.isPublic),
    projects: db.projects.filter((p) => p.isPublic),
    reflections: db.reflections.filter((r) => r.isPublic),
  };
}

export async function updateProfile(profile: JourneyProfile): Promise<JourneyProfile> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase
        .from("journey_profile")
        .upsert({ id: "owner", data: profile, updated_at: new Date().toISOString() });
      return profile;
    }
  }
  const db = await readLocalDb();
  db.profile = profile;
  await writeLocalDb(db);
  return profile;
}

export async function upsertRoadmapItem(item: RoadmapItem): Promise<RoadmapItem> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("roadmap_items").upsert({
        id: item.id,
        year: item.year,
        semester: item.semester,
        category: item.category,
        title: item.title,
        description: item.description,
        is_core: item.isCore,
        status: item.status,
        created_at: item.createdAt,
      });
      return item;
    }
  }
  const db = await readLocalDb();
  const idx = db.roadmap.findIndex((r) => r.id === item.id);
  if (idx >= 0) db.roadmap[idx] = item;
  else db.roadmap.push(item);
  await writeLocalDb(db);
  return item;
}

export async function deleteRoadmapItem(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("roadmap_items").delete().eq("id", id);
      return;
    }
  }
  const db = await readLocalDb();
  db.roadmap = db.roadmap.filter((r) => r.id !== id);
  await writeLocalDb(db);
}

export async function upsertMemory(entry: MemoryEntry): Promise<MemoryEntry> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let payload = {
        id: entry.id,
        title: entry.title,
        content: entry.content,
        lesson_learned: entry.lessonLearned ?? null,
        date: entry.date,
        mood: entry.mood,
        tags: entry.tags,
        year: entry.year,
        semester: entry.semester,
        roadmap_item_id: entry.roadmapItemId ?? null,
        is_public: entry.isPublic,
        media: entry.media,
        created_at: entry.createdAt,
      };
      let { error } = await supabase.from("memories").upsert(payload);
      // If linked roadmap item wasn't seeded in DB yet, retry without FK constraint
      if (error && error.code === "23503" && payload.roadmap_item_id) {
        payload = { ...payload, roadmap_item_id: null };
        const retry = await supabase.from("memories").upsert(payload);
        error = retry.error;
      }
      if (error) {
        throw new Error(`Supabase lỗi (${error.code}): ${error.message}`);
      }
      return entry;
    }
  }
  const db = await readLocalDb();
  const idx = db.memories.findIndex((m) => m.id === entry.id);
  if (idx >= 0) db.memories[idx] = entry;
  else db.memories.unshift(entry);
  db.memories.sort((a, b) => b.date.localeCompare(a.date));
  await writeLocalDb(db);
  return entry;
}

export async function deleteMemory(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("memories").delete().eq("id", id);
      return;
    }
  }
  const db = await readLocalDb();
  db.memories = db.memories.filter((m) => m.id !== id);
  await writeLocalDb(db);
}

export async function upsertProject(project: ProjectItem): Promise<ProjectItem> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("projects").upsert({
        id: project.id,
        name: project.name,
        tagline: project.tagline,
        description: project.description,
        status: project.status,
        tech_stack: project.techStack,
        year: project.year,
        repo_url: project.repoUrl ?? null,
        live_url: project.liveUrl ?? null,
        cover_image: project.coverImage ?? null,
        highlights: project.highlights,
        is_public: project.isPublic,
        created_at: project.createdAt,
      });
      return project;
    }
  }
  const db = await readLocalDb();
  const idx = db.projects.findIndex((p) => p.id === project.id);
  if (idx >= 0) db.projects[idx] = project;
  else db.projects.unshift(project);
  await writeLocalDb(db);
  return project;
}

export async function deleteProject(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("projects").delete().eq("id", id);
      return;
    }
  }
  const db = await readLocalDb();
  db.projects = db.projects.filter((p) => p.id !== id);
  await writeLocalDb(db);
}

export async function upsertReflection(reflection: SemesterReflection): Promise<SemesterReflection> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("semester_reflections").upsert({
        id: reflection.id,
        year: reflection.year,
        semester: reflection.semester,
        gpa_achieved: reflection.gpaAchieved,
        dsa_count: reflection.dsaCount,
        english_progress: reflection.englishProgress,
        chinese_progress: reflection.chineseProgress,
        club_contribution: reflection.clubContribution,
        wins: reflection.wins,
        mistakes_and_fixes: reflection.mistakesAndFixes,
        next_semester_focus: reflection.nextSemesterFocus,
        self_score: reflection.selfScore,
        is_public: reflection.isPublic,
        updated_at: reflection.updatedAt,
      });
      return reflection;
    }
  }
  const db = await readLocalDb();
  const idx = db.reflections.findIndex(
    (r) => r.id === reflection.id || (r.year === reflection.year && r.semester === reflection.semester)
  );
  if (idx >= 0) db.reflections[idx] = reflection;
  else db.reflections.push(reflection);
  await writeLocalDb(db);
  return reflection;
}

export async function updateCourseScore(code: string, score10: number | null): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase
        .from("course_scores")
        .upsert({ code, score10, updated_at: new Date().toISOString() });
      return;
    }
  }
  const db = await readLocalDb();
  const course = db.courses.find((c) => c.code === code);
  if (course) {
    course.score10 = score10;
    await writeLocalDb(db);
  }
}
