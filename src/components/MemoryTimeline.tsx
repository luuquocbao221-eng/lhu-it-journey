"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Lightbulb,
  Link2,
  Lock,
  Plus,
  Search,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { MOOD_META } from "@/lib/constants";
import { formatVnDate, parseEmbedUrl } from "@/lib/media-utils";
import {
  MediaAttachment,
  MemoryEntry,
  MoodType,
  RoadmapItem,
} from "@/types/journey";

interface MemoryTimelineProps {
  memories: MemoryEntry[];
  roadmap: RoadmapItem[];
  canEdit: boolean;
  initialRoadmapFilter?: string | null;
  onClearRoadmapFilter?: () => void;
  onSaveMemory: (memory: Partial<MemoryEntry>) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
}

export function MemoryTimeline({
  memories,
  roadmap,
  canEdit,
  initialRoadmapFilter,
  onClearRoadmapFilter,
  onSaveMemory,
  onDeleteMemory,
}: MemoryTimelineProps) {
  const [search, setSearch] = useState("");
  const [moodFilter, setMoodFilter] = useState<MoodType | "all">("all");
  const [yearFilter, setYearFilter] = useState<number | "all">("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [showComposer, setShowComposer] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  // Composer state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [lessonLearned, setLessonLearned] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [mood, setMood] = useState<MoodType>("inspired");
  const [tagsInput, setTagsInput] = useState("Năm 1, ĐH Lạc Hồng");
  const [year, setYear] = useState<1 | 2 | 3 | 4>(1);
  const [semester, setSemester] = useState<1 | 2>(1);
  const [roadmapItemId, setRoadmapItemId] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [media, setMedia] = useState<MediaAttachment[]>([]);
  const [embedInput, setEmbedInput] = useState("");
  const [embedCaption, setEmbedCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    memories.forEach((m) => m.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [memories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return memories.filter((m) => {
      if (initialRoadmapFilter && m.roadmapItemId !== initialRoadmapFilter) return false;
      if (moodFilter !== "all" && m.mood !== moodFilter) return false;
      if (yearFilter !== "all" && m.year !== yearFilter) return false;
      if (tagFilter !== "all" && !m.tags.includes(tagFilter)) return false;
      if (q) {
        const hay = `${m.title} ${m.content} ${m.lessonLearned || ""} ${m.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [memories, search, moodFilter, yearFilter, tagFilter, initialRoadmapFilter]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError("");
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          setUploadError(json.error || "Tải tệp thất bại.");
          break;
        }
        setMedia((prev) => [
          ...prev,
          {
            id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: json.type,
            url: json.url,
            caption: file.name,
          },
        ]);
      }
    } catch {
      setUploadError("Lỗi kết nối khi tải tệp lên.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function handleAddEmbed() {
    setUploadError("");
    const parsed = parseEmbedUrl(embedInput);
    if (!parsed) {
      setUploadError(
        "Link không hợp lệ. Hỗ trợ link YouTube, Google Drive, hoặc URL ảnh/video trực tiếp."
      );
      return;
    }
    setMedia((prev) => [
      ...prev,
      {
        id: `med-${Date.now()}`,
        type: parsed.type,
        url: parsed.embedUrl,
        caption: embedCaption.trim() || undefined,
      },
    ]);
    setEmbedInput("");
    setEmbedCaption("");
  }

  async function handleCreateMemory(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await onSaveMemory({
        title,
        content,
        lessonLearned,
        date,
        mood,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        year,
        semester,
        roadmapItemId: roadmapItemId || undefined,
        isPublic,
        media,
      });
      setTitle("");
      setContent("");
      setLessonLearned("");
      setMedia([]);
      setShowComposer(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Lỗi khi lưu kỷ niệm.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Dòng thời gian Kỷ niệm & Cảm xúc
          </h2>
          <p className="text-xs text-slate-500">
            Lưu giữ ảnh, video ngắn, link YouTube/Google Drive, tâm trạng và bài học sau từng cột mốc đại học.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setShowComposer(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Lưu kỷ niệm mới
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, dòng cảm xúc, thẻ tag..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={moodFilter}
          onChange={(e) => setMoodFilter(e.target.value as MoodType | "all")}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="all">Mọi tâm trạng</option>
          {(Object.keys(MOOD_META) as MoodType[]).map((k) => (
            <option key={k} value={k}>
              {MOOD_META[k].emoji} {MOOD_META[k].label}
            </option>
          ))}
        </select>

        <select
          value={yearFilter}
          onChange={(e) =>
            setYearFilter(e.target.value === "all" ? "all" : Number(e.target.value))
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
        >
          <option value="all">Tất cả các năm</option>
          <option value={1}>Năm 1</option>
          <option value={2}>Năm 2</option>
          <option value={3}>Năm 3</option>
          <option value={4}>Năm 4</option>
        </select>

        {allTags.length > 0 && (
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="all">Tất cả thẻ tag</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>
        )}

        {initialRoadmapFilter && (
          <button
            type="button"
            onClick={onClearRoadmapFilter}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200"
          >
            Đang lọc theo mốc lộ trình <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Timeline List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-sm font-medium text-slate-600">
            Chưa có kỷ niệm nào khớp với bộ lọc hiện tại.
          </p>
        </div>
      ) : (
        <div className="relative space-y-6 before:absolute before:bottom-4 before:left-5 before:top-4 before:hidden before:w-0.5 before:bg-slate-200 sm:before:block">
          {filtered.map((mem) => {
            const moodInfo = MOOD_META[mem.mood];
            const linkedRoadmap = roadmap.find((r) => r.id === mem.roadmapItemId);

            return (
              <article
                key={mem.id}
                className="relative sm:pl-14"
              >
                <div className="absolute left-3 top-6 hidden h-4 w-4 rounded-full border-4 border-white bg-blue-600 shadow-xs sm:block" />

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 sm:p-6">
                  {/* Top meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatVnDate(mem.date)}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Năm {mem.year} • HK{mem.semester}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${moodInfo.badge}`}
                      >
                        {moodInfo.emoji} {moodInfo.label}
                      </span>
                      {!mem.isPublic && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-white">
                          <Lock className="h-3 w-3" /> Nhật ký riêng tư
                        </span>
                      )}
                    </div>

                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onSaveMemory({ ...mem, isPublic: !mem.isPublic })
                          }
                          title={
                            mem.isPublic
                              ? "Chuyển sang Riêng tư"
                              : "Chuyển sang Công khai"
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          {mem.isPublic ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMemory(mem.id)}
                          title="Xóa kỷ niệm"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 sm:text-lg">
                    {mem.title}
                  </h3>

                  {linkedRoadmap && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
                      <Link2 className="h-3 w-3" />
                      Gắn với mốc lộ trình: {linkedRoadmap.title}
                    </div>
                  )}

                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {mem.content}
                  </p>

                  {/* Media Gallery */}
                  {mem.media.length > 0 && (
                    <div
                      className={`mt-4 grid grid-cols-1 gap-3 ${
                        mem.media.length > 1 ? "sm:grid-cols-2" : ""
                      }`}
                    >
                      {mem.media.map((m) => (
                        <div
                          key={m.id}
                          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                        >
                          {m.type === "image" && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightbox({
                                  url: m.url,
                                  caption: m.caption || mem.title,
                                })
                              }
                              title="Bấm để xem ảnh phóng to đầy đủ"
                              className="group relative block w-full cursor-zoom-in bg-slate-100/80"
                            >
                              <img
                                src={m.url}
                                alt={m.caption || mem.title}
                                className={`mx-auto w-full object-contain transition group-hover:brightness-[0.98] ${
                                  mem.media.length === 1 ? "max-h-[560px]" : "max-h-96"
                                }`}
                              />
                              <span className="pointer-events-none absolute bottom-2 right-2 rounded-lg bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
                                Bấm để phóng to
                              </span>
                            </button>
                          )}
                          {m.type === "video" && (
                            <video
                              src={m.url}
                              controls
                              className="max-h-[520px] w-full bg-black object-contain"
                            />
                          )}
                          {(m.type === "youtube" || m.type === "gdrive") && (
                            <iframe
                              src={m.url}
                              title={m.caption || mem.title}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="aspect-video w-full border-0 bg-black"
                            />
                          )}
                          {m.caption && (
                            <div className="border-t border-slate-100 bg-white px-3 py-1.5 text-[11px] text-slate-600">
                              {m.caption}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Lesson learned callout */}
                  {mem.lessonLearned && (
                    <div className="mt-4 flex gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <span className="font-bold">Bài học rút ra: </span>
                        {mem.lessonLearned}
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  {mem.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {mem.tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setTagFilter(tag)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Tag className="h-3 w-3" />
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateMemory}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Ghi lại Kỷ niệm, Ảnh/Video & Cảm xúc
              </h3>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <label className="block text-xs font-semibold text-slate-700">
                Tiêu đề kỷ niệm *
                <input
                  required
                  placeholder="VD: Đêm thức trắng code trước chung kết Hackathon..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="text-xs font-semibold text-slate-700">
                  Ngày
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Tâm trạng
                  <select
                    value={mood}
                    onChange={(e) => setMood(e.target.value as MoodType)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    {(Object.keys(MOOD_META) as MoodType[]).map((k) => (
                      <option key={k} value={k}>
                        {MOOD_META[k].emoji} {MOOD_META[k].label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Năm học
                  <select
                    value={year}
                    onChange={(e) =>
                      setYear(Number(e.target.value) as 1 | 2 | 3 | 4)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    <option value={1}>Năm 1</option>
                    <option value={2}>Năm 2</option>
                    <option value={3}>Năm 3</option>
                    <option value={4}>Năm 4</option>
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Học kỳ
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value) as 1 | 2)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    <option value={1}>Học kỳ 1</option>
                    <option value={2}>Học kỳ 2</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Dòng cảm xúc / Nhật ký *
                <textarea
                  required
                  rows={4}
                  placeholder="Viết lại những gì đã xảy ra, cảm xúc thật của bạn lúc đó..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                Bài học rút ra (tùy chọn)
                <input
                  placeholder="Điều quan trọng nhất bạn học được từ trải nghiệm này..."
                  value={lessonLearned}
                  onChange={(e) => setLessonLearned(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  Thẻ tag (cách nhau bằng dấu phẩy)
                  <input
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Hackathon, SmartThings, UX/UI"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Gắn với mốc lộ trình (tùy chọn)
                  <select
                    value={roadmapItemId}
                    onChange={(e) => setRoadmapItemId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    <option value="">— Không gắn mốc —</option>
                    {roadmap.map((r) => (
                      <option key={r.id} value={r.id}>
                        [N{r.year} HK{r.semester}] {r.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Media Upload & YouTube/Drive Embed */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-bold text-slate-800">
                  Đính kèm Ảnh, Video ngắn hoặc Nhúng YouTube / Google Drive
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Đang tải lên..." : "Tải Ảnh / Video ngắn (≤50MB)"}
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={embedInput}
                    onChange={(e) => setEmbedInput(e.target.value)}
                    placeholder="Hoặc dán link YouTube / Google Drive cho video dài..."
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={embedCaption}
                    onChange={(e) => setEmbedCaption(e.target.value)}
                    placeholder="Chú thích (tùy chọn)"
                    className="sm:w-40 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddEmbed}
                    className="rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900"
                  >
                    Nhúng link
                  </button>
                </div>

                {uploadError && (
                  <p className="mt-2 text-xs font-medium text-rose-600">{uploadError}</p>
                )}

                {media.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {media.map((m) => (
                      <div
                        key={m.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                      >
                        {m.type === "image" ? (
                          <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Film className="h-3.5 w-3.5 text-blue-600" />
                        )}
                        <span className="max-w-[160px] truncate">
                          {m.caption || m.type.toUpperCase()}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setMedia((prev) => prev.filter((x) => x.id !== m.id))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Privacy Switch */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Hiển thị ở chế độ Công khai (Portfolio)?
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tắt tùy chọn này nếu đây là nhật ký cảm xúc riêng tư chỉ mình bạn xem được.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPublic(!isPublic)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    isPublic
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-800 text-white"
                  }`}
                >
                  {isPublic ? (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Công khai
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> Riêng tư
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "Đăng kỷ niệm"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs"
        >
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between gap-3 text-white">
            <p className="truncate text-xs font-medium text-slate-200">
              {lightbox.caption}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href={lightbox.url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25"
              >
                Mở ảnh gốc
              </a>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25"
                title="Đóng"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <img
            src={lightbox.url}
            alt={lightbox.caption || "Ảnh kỷ niệm"}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[95vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
