export type RoadmapCategory =
  | "academic"
  | "tech"
  | "project"
  | "language"
  | "club"
  | "milestone";

export type RoadmapStatus = "todo" | "in_progress" | "done";

export type MoodType =
  | "fired_up"
  | "proud"
  | "inspired"
  | "reflective"
  | "challenged"
  | "grateful";

export type MediaType = "image" | "video" | "youtube" | "gdrive";

export interface MediaAttachment {
  id: string;
  type: MediaType;
  url: string;
  caption?: string;
}

export interface GpaPoint {
  semester: string;
  year: 1 | 2 | 3 | 4;
  term: 1 | 2;
  gpa: number | null;
  target: number;
}

export interface CountdownEvent {
  id: string;
  title: string;
  subtitle: string;
  targetDate: string; // YYYY-MM-DD
  category: "hackathon" | "exam" | "milestone";
}

export interface JourneyProfile {
  fullName: string;
  headline: string;
  university: string;
  major: string;
  cohort: string;
  currentYear: 1 | 2 | 3 | 4;
  currentSemester: 1 | 2;
  clubName: string;
  clubRole: string;
  targetRole: string;
  bio: string;
  kpis: {
    currentGpa: number;
    targetGpa: number;
    scholarshipNote: string;
    ieltsCurrent: number;
    ieltsTarget: number;
    hskCurrent: number;
    hskTarget: number;
    dsaSolved: number;
    dsaTarget: number;
  };
  gpaHistory: GpaPoint[];
  countdowns: CountdownEvent[];
}

export interface RoadmapItem {
  id: string;
  year: 1 | 2 | 3 | 4;
  semester: 1 | 2;
  category: RoadmapCategory;
  title: string;
  description: string;
  isCore: boolean;
  status: RoadmapStatus;
  createdAt: string;
}

export interface MemoryEntry {
  id: string;
  title: string;
  content: string;
  lessonLearned?: string;
  date: string; // YYYY-MM-DD
  mood: MoodType;
  tags: string[];
  year: 1 | 2 | 3 | 4;
  semester: 1 | 2;
  roadmapItemId?: string;
  isPublic: boolean;
  media: MediaAttachment[];
  createdAt: string;
}

export type ProjectStatus = "idea" | "building" | "launched" | "upgrading";

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  status: ProjectStatus;
  techStack: string[];
  year: 1 | 2 | 3 | 4;
  repoUrl?: string;
  liveUrl?: string;
  coverImage?: string;
  highlights: string[];
  isPublic: boolean;
  createdAt: string;
}

export interface SemesterReflection {
  id: string;
  year: 1 | 2 | 3 | 4;
  semester: 1 | 2;
  gpaAchieved: number | null;
  dsaCount: number;
  englishProgress: string;
  chineseProgress: string;
  clubContribution: string;
  wins: string;
  mistakesAndFixes: string;
  nextSemesterFocus: string;
  selfScore: number; // 1-10
  isPublic: boolean;
  updatedAt: string;
}

export type CourseGroup = "major" | "general" | "language" | "political" | "skill";

export interface CourseRecord {
  code: string;
  name: string;
  credits: number; // "Hệ số" trong CTĐT
  semesterIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  group: CourseGroup;
  isCore: boolean;
  score10: number | null; // điểm tổng kết thang 10
}

export interface JourneyDatabase {
  profile: JourneyProfile;
  roadmap: RoadmapItem[];
  memories: MemoryEntry[];
  projects: ProjectItem[];
  reflections: SemesterReflection[];
  courses: CourseRecord[];
}
