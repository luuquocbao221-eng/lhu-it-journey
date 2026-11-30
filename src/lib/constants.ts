import { MoodType, ProjectStatus, RoadmapCategory, RoadmapStatus } from "@/types/journey";

export const CATEGORY_META: Record<
  RoadmapCategory,
  { label: string; color: string; bg: string }
> = {
  academic: { label: "Môn trên lớp", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  tech: { label: "Kỹ năng Tech", color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
  project: { label: "Dự án Portfolio", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  language: { label: "Ngoại ngữ", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  club: { label: "CLB & Cuộc thi", color: "text-rose-700", bg: "bg-rose-50 border-rose-200" },
  milestone: { label: "Mốc quan trọng", color: "text-cyan-700", bg: "bg-cyan-50 border-cyan-200" },
};

export const STATUS_META: Record<
  RoadmapStatus,
  { label: string; badge: string }
> = {
  todo: { label: "Chưa bắt đầu", badge: "bg-slate-100 text-slate-600 border-slate-200" },
  in_progress: { label: "Đang thực hiện", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  done: { label: "Hoàn thành", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

export const MOOD_META: Record<
  MoodType,
  { label: string; emoji: string; badge: string }
> = {
  fired_up: { label: "Quyết tâm cao", emoji: "🔥", badge: "bg-orange-50 text-orange-700 border-orange-200" },
  proud: { label: "Tự hào", emoji: "🏆", badge: "bg-amber-50 text-amber-700 border-amber-200" },
  inspired: { label: "Tràn cảm hứng", emoji: "✨", badge: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  reflective: { label: "Suy ngẫm", emoji: "🧭", badge: "bg-slate-100 text-slate-700 border-slate-200" },
  challenged: { label: "Thử thách", emoji: "⚡", badge: "bg-rose-50 text-rose-700 border-rose-200" },
  grateful: { label: "Biết ơn", emoji: "🌱", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; badge: string }
> = {
  idea: { label: "Ý tưởng", badge: "bg-slate-100 text-slate-600 border-slate-200" },
  building: { label: "Đang phát triển", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  launched: { label: "Đã ra mắt", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  upgrading: { label: "Đang nâng cấp", badge: "bg-violet-50 text-violet-700 border-violet-200" },
};

export const YEAR_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: "Năm 1 (2026–2027): Xây nền tảng & kỷ luật học thuật",
  2: "Năm 2 (2027–2028): Chiều sâu Web/App & Hackathon lần 2",
  3: "Năm 3 (2028–2029): System Design, Rust & Thực tập sớm",
  4: "Năm 4 (2029–2030): Thực chiến doanh nghiệp & Khóa luận",
};
