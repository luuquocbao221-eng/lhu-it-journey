"use client";

import React, { useState } from "react";
import {
  Check,
  ExternalLink,
  FolderGit2,
  Github,
  Lock,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { PROJECT_STATUS_META } from "@/lib/constants";
import { ProjectItem, ProjectStatus } from "@/types/journey";

interface ProjectShowcaseProps {
  projects: ProjectItem[];
  canEdit: boolean;
  onSaveProject: (project: Partial<ProjectItem>) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

export function ProjectShowcase({
  projects,
  canEdit,
  onSaveProject,
  onDeleteProject,
}: ProjectShowcaseProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    tagline: "",
    description: "",
    status: "building" as ProjectStatus,
    techStackInput: "Next.js, TypeScript, Tailwind CSS",
    year: 1 as 1 | 2 | 3 | 4,
    repoUrl: "",
    liveUrl: "",
    highlightsInput: "",
    isPublic: true,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await onSaveProject({
        name: form.name,
        tagline: form.tagline,
        description: form.description,
        status: form.status,
        techStack: form.techStackInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        year: form.year,
        repoUrl: form.repoUrl || undefined,
        liveUrl: form.liveUrl || undefined,
        highlights: form.highlightsInput
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        isPublic: form.isPublic,
      });
      setForm({
        name: "",
        tagline: "",
        description: "",
        status: "building",
        techStackInput: "Next.js, TypeScript, Tailwind CSS",
        year: 1,
        repoUrl: "",
        liveUrl: "",
        highlightsInput: "",
        isPublic: true,
      });
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <FolderGit2 className="h-5 w-5 text-blue-600" />
            Kệ trưng bày Sản phẩm Web / App (Project Showcase)
          </h2>
          <p className="text-xs text-slate-500">
            Tổng hợp các sản phẩm cá nhân, dự án CLB SmartThings và bài thi Hackathon kèm tech stack & link demo.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Thêm sản phẩm mới
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
          Chưa có dự án nào được thêm.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((p) => {
            const st = PROJECT_STATUS_META[p.status];
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-blue-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.badge}`}
                      >
                        {st.label}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                        Năm {p.year}
                      </span>
                      {!p.isPublic && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-white">
                          <Lock className="h-3 w-3" /> Riêng tư
                        </span>
                      )}
                    </div>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(p.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Xóa dự án"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900">{p.name}</h3>
                  {p.tagline && (
                    <p className="mt-1 text-xs font-medium text-blue-700">{p.tagline}</p>
                  )}
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {p.description}
                  </p>

                  {p.highlights.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {p.highlights.map((h, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-1.5 text-xs text-slate-700"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {p.techStack.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {p.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {(p.repoUrl || p.liveUrl) && (
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {p.repoUrl && (
                      <a
                        href={p.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Github className="h-3.5 w-3.5" /> Mã nguồn
                      </a>
                    )}
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Xem Demo Live
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Project Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Thêm sản phẩm mới vào Portfolio
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <label className="block text-xs font-semibold text-slate-700">
                Tên sản phẩm *
                <input
                  required
                  placeholder="VD: SmartThings IoT Dashboard"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Mô tả ngắn 1 dòng
                <input
                  placeholder="Ứng dụng theo dõi thiết bị thông minh theo thời gian thực..."
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold text-slate-700">
                  Trạng thái
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ProjectStatus })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    {(Object.keys(PROJECT_STATUS_META) as ProjectStatus[]).map((k) => (
                      <option key={k} value={k}>
                        {PROJECT_STATUS_META[k].label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Thực hiện vào năm
                  <select
                    value={form.year}
                    onChange={(e) =>
                      setForm({ ...form, year: Number(e.target.value) as 1 | 2 | 3 | 4 })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                  >
                    <option value={1}>Năm 1</option>
                    <option value={2}>Năm 2</option>
                    <option value={3}>Năm 3</option>
                    <option value={4}>Năm 4</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Mô tả chi tiết & kiến trúc
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                Công nghệ sử dụng (cách nhau bằng dấu phẩy)
                <input
                  value={form.techStackInput}
                  onChange={(e) =>
                    setForm({ ...form, techStackInput: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                Điểm nổi bật (mỗi dòng 1 ý)
                <textarea
                  rows={2}
                  placeholder="Đạt Top 3 Hackathon 2027&#10;Xử lý 500 req/s với Redis caching"
                  value={form.highlightsInput}
                  onChange={(e) =>
                    setForm({ ...form, highlightsInput: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  Link GitHub
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={form.repoUrl}
                    onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Link Demo Live
                  <input
                    type="url"
                    placeholder="https://..."
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Hiển thị công khai trên Portfolio
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "Lưu dự án"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
