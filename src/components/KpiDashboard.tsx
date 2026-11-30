"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  CalendarClock,
  Code2,
  Edit3,
  Globe,
  GraduationCap,
  Save,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { CourseRecord, JourneyProfile, RoadmapItem } from "@/types/journey";
import { formatVnDate, getDaysRemaining } from "@/lib/media-utils";
import { computeGpa } from "@/lib/curriculum-data";

interface KpiDashboardProps {
  profile: JourneyProfile;
  roadmap: RoadmapItem[];
  courses: CourseRecord[];
  memoriesCount: number;
  projectsCount: number;
  canEdit: boolean;
  onUpdateProfile: (profile: JourneyProfile) => Promise<void>;
}

export function KpiDashboard({
  profile,
  roadmap,
  courses,
  memoriesCount,
  projectsCount,
  canEdit,
  onUpdateProfile,
}: KpiDashboardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<JourneyProfile>(profile);
  const [saving, setSaving] = useState(false);

  // GPA is derived from real course scores entered in the "CTĐT & GPA" tab
  const overallGpa = computeGpa(courses).gpa4;
  const gpaHistory = profile.gpaHistory.map((pt, idx) => ({
    ...pt,
    gpa: computeGpa(courses.filter((c) => c.semesterIndex === idx + 1)).gpa4,
  }));

  const totalTasks = roadmap.length;
  const doneTasks = roadmap.filter((r) => r.status === "done").length;
  const inProgressTasks = roadmap.filter((r) => r.status === "in_progress").length;
  const overallPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const ieltsPct = Math.min(
    100,
    Math.round((profile.kpis.ieltsCurrent / profile.kpis.ieltsTarget) * 100)
  );
  const hskPct = Math.min(
    100,
    Math.round((profile.kpis.hskCurrent / profile.kpis.hskTarget) * 100)
  );
  const dsaPct = Math.min(
    100,
    Math.round((profile.kpis.dsaSolved / profile.kpis.dsaTarget) * 100)
  );

  async function handleSave() {
    setSaving(true);
    try {
      await onUpdateProfile(draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-400/15 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-200 ring-1 ring-blue-400/30">
                <GraduationCap className="h-3.5 w-3.5" />
                {profile.university}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/15">
                {profile.cohort} • Năm {profile.currentYear} HK{profile.currentSemester}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {profile.fullName}
            </h1>
            <p className="text-sm font-medium text-blue-200">{profile.headline}</p>
            <p className="text-sm leading-relaxed text-slate-300">{profile.bio}</p>

            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-slate-200">
                🎯 {profile.targetRole}
              </span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-slate-200">
                ⚡ {profile.clubName}: {profile.clubRole}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-end">
            {canEdit && (
              <button
                onClick={() => {
                  setDraft(profile);
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-medium text-white backdrop-blur transition hover:bg-white/25"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Chỉnh sửa Hồ sơ & KPI
              </button>
            )}
            <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-white/10 p-3.5 backdrop-blur ring-1 ring-white/15">
              <div className="text-center">
                <div className="font-mono text-xl font-bold text-emerald-300">
                  {overallPct}%
                </div>
                <div className="text-[11px] text-slate-300">Lộ trình</div>
              </div>
              <div className="border-x border-white/15 px-3 text-center">
                <div className="font-mono text-xl font-bold text-amber-300">
                  {memoriesCount}
                </div>
                <div className="text-[11px] text-slate-300">Kỷ niệm</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-xl font-bold text-blue-300">
                  {projectsCount}
                </div>
                <div className="text-[11px] text-slate-300">Dự án</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Primary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              GPA Tích lũy
            </span>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900">
              {overallGpa !== null ? overallGpa.toFixed(2) : "—"}
            </span>
            <span className="font-mono text-xs text-slate-500">
              / 4.00 (Mục tiêu ≥ {profile.kpis.targetGpa.toFixed(2)})
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${Math.min(100, ((overallGpa ?? 0) / 4) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {overallGpa === null ? "Nhập điểm ở tab CTĐT & GPA để tự tính" : profile.kpis.scholarshipNote}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tiếng Anh (IELTS)
            </span>
            <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Globe className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900">
              {profile.kpis.ieltsCurrent.toFixed(1)}
            </span>
            <span className="font-mono text-xs text-slate-500">
              → Mục tiêu {profile.kpis.ieltsTarget.toFixed(1)}
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${ieltsPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Hoàn thành trước năm 4 ({ieltsPct}% chặng đường)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tiếng Trung (HSK)
            </span>
            <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900">
              HSK {profile.kpis.hskCurrent}
            </span>
            <span className="font-mono text-xs text-slate-500">
              → Mục tiêu HSK {profile.kpis.hskTarget}
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${hskPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Khởi động kỳ hè năm 1, lấy bằng trước năm 4
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Thuật toán (DSA)
            </span>
            <span className="rounded-lg bg-violet-50 p-2 text-violet-600">
              <Code2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900">
              {profile.kpis.dsaSolved}
            </span>
            <span className="font-mono text-xs text-slate-500">
              / {profile.kpis.dsaTarget} bài
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-violet-600 transition-all"
              style={{ width: `${dsaPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {doneTasks}/{totalTasks} mục lộ trình xong • {inProgressTasks} đang làm
          </p>
        </div>
      </section>

      {/* GPA 8-Semester Chart + Countdowns */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* GPA Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Target className="h-4 w-4 text-blue-600" />
                Biểu đồ GPA 8 Học kỳ (Thang 4.0)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                So sánh điểm thực tế với đường mục tiêu học bổng mỗi học kỳ
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" /> Thực tế
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" /> Mục tiêu
              </span>
            </div>
          </div>

          <div className="mt-6 grid h-52 grid-cols-8 items-end gap-2 sm:gap-3">
            {gpaHistory.map((item) => {
              const targetH = Math.round((item.target / 4) * 100);
              const actualH =
                item.gpa !== null ? Math.round((item.gpa / 4) * 100) : 0;
              return (
                <div
                  key={item.semester}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <span className="font-mono text-[11px] font-semibold text-slate-700">
                    {item.gpa !== null ? item.gpa.toFixed(2) : "—"}
                  </span>
                  <div className="relative flex h-36 w-full max-w-[40px] items-end justify-center rounded-lg bg-slate-100 p-1">
                    {/* Target marker line */}
                    <div
                      className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-amber-400"
                      style={{ bottom: `${targetH}%` }}
                      title={`Mục tiêu: ${item.target}`}
                    />
                    {item.gpa !== null ? (
                      <div
                        className={`w-full rounded-md transition-all ${
                          item.gpa >= item.target ? "bg-emerald-500" : "bg-blue-600"
                        }`}
                        style={{ height: `${actualH}%` }}
                      />
                    ) : (
                      <div
                        className="w-full rounded-md bg-slate-200/70"
                        style={{ height: `${targetH}%` }}
                      />
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-slate-500">
                    {item.semester}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Countdown Cards */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CalendarClock className="h-4 w-4 text-rose-600" />
              Đếm ngược Cột mốc lớn
            </h2>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>

          <div className="mt-4 space-y-3">
            {profile.countdowns.map((ev) => {
              const days = getDaysRemaining(ev.targetDate);
              const isPast = days < 0;
              return (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {ev.category === "hackathon" ? (
                        <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                      ) : (
                        <Award className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                      )}
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {ev.title}
                      </h3>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {ev.subtitle}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                      Ngày dự kiến: {formatVnDate(ev.targetDate)}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-white px-3 py-2 text-center shadow-2xs ring-1 ring-slate-200">
                    <div
                      className={`font-mono text-lg font-bold ${
                        isPast ? "text-emerald-600" : "text-blue-700"
                      }`}
                    >
                      {isPast ? "Đã qua" : days}
                    </div>
                    {!isPast && (
                      <div className="text-[10px] font-medium text-slate-500">ngày nữa</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Edit Profile & KPI Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Cập nhật Hồ sơ, KPI & GPA 8 Học kỳ
              </h3>
              <button
                onClick={() => setEditing(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-700">
                  Họ tên hiển thị
                  <input
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  Dòng giới thiệu ngắn
                  <input
                    value={draft.headline}
                    onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block text-xs font-medium text-slate-700">
                Giới thiệu bản thân
                <textarea
                  rows={2}
                  value={draft.bio}
                  onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="block text-xs font-medium text-slate-700">
                  GPA mục tiêu
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={draft.kpis.targetGpa}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        kpis: { ...draft.kpis, targetGpa: Number(e.target.value) },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  IELTS hiện tại
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={draft.kpis.ieltsCurrent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        kpis: { ...draft.kpis, ieltsCurrent: Number(e.target.value) },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  HSK hiện tại
                  <input
                    type="number"
                    min="0"
                    max="6"
                    value={draft.kpis.hskCurrent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        kpis: { ...draft.kpis, hskCurrent: Number(e.target.value) },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  Số bài DSA
                  <input
                    type="number"
                    min="0"
                    value={draft.kpis.dsaSolved}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        kpis: { ...draft.kpis, dsaSolved: Number(e.target.value) },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </label>
              </div>

              <p className="rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-800">
                GPA tích lũy và GPA từng học kỳ được tự tính từ điểm bạn nhập ở tab <strong>CTĐT &amp; GPA</strong>.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
