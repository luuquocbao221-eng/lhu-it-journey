"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Save,
  Sparkles,
} from "lucide-react";
import { SemesterReflection } from "@/types/journey";

interface ReflectionPanelProps {
  reflections: SemesterReflection[];
  canEdit: boolean;
  onSaveReflection: (reflection: Partial<SemesterReflection>) => Promise<void>;
}

const SEMESTERS: Array<{ year: 1 | 2 | 3 | 4; semester: 1 | 2; label: string }> = [
  { year: 1, semester: 1, label: "HK1 Năm 1" },
  { year: 1, semester: 2, label: "HK2 Năm 1" },
  { year: 2, semester: 1, label: "HK1 Năm 2" },
  { year: 2, semester: 2, label: "HK2 Năm 2" },
  { year: 3, semester: 1, label: "HK1 Năm 3" },
  { year: 3, semester: 2, label: "HK2 Năm 3" },
  { year: 4, semester: 1, label: "HK1 Năm 4" },
  { year: 4, semester: 2, label: "HK2 Năm 4" },
];

export function ReflectionPanel({
  reflections,
  canEdit,
  onSaveReflection,
}: ReflectionPanelProps) {
  const [selected, setSelected] = useState<{ year: 1 | 2 | 3 | 4; semester: 1 | 2 }>({
    year: 1,
    semester: 1,
  });

  const existing = useMemo(
    () =>
      reflections.find(
        (r) => r.year === selected.year && r.semester === selected.semester
      ),
    [reflections, selected]
  );

  const [form, setForm] = useState<Partial<SemesterReflection>>(() =>
    buildForm(existing, selected.year, selected.semester)
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  function buildForm(
    rec: SemesterReflection | undefined,
    year: 1 | 2 | 3 | 4,
    semester: 1 | 2
  ): Partial<SemesterReflection> {
    return {
      id: rec?.id || `ref-y${year}s${semester}`,
      year,
      semester,
      gpaAchieved: rec?.gpaAchieved ?? null,
      dsaCount: rec?.dsaCount ?? 0,
      englishProgress: rec?.englishProgress ?? "",
      chineseProgress: rec?.chineseProgress ?? "",
      clubContribution: rec?.clubContribution ?? "",
      wins: rec?.wins ?? "",
      mistakesAndFixes: rec?.mistakesAndFixes ?? "",
      nextSemesterFocus: rec?.nextSemesterFocus ?? "",
      selfScore: rec?.selfScore ?? 8,
      isPublic: rec?.isPublic ?? true,
    };
  }

  function handleSelectSemester(year: 1 | 2 | 3 | 4, semester: 1 | 2) {
    setSelected({ year, semester });
    const found = reflections.find((r) => r.year === year && r.semester === semester);
    setForm(buildForm(found, year, semester));
    setSavedNotice(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      await onSaveReflection(form);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ClipboardCheck className="h-5 w-5 text-blue-600" />
          Tự đánh giá cuối mỗi Học kỳ (Semester Reflection)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Bộ chỉ số 4 trụ cột (Học thuật • Kỹ thuật • Ngoại ngữ • Cộng đồng) để kiểm tra bạn đang đi đúng lộ trình hay cần điều chỉnh.
        </p>
      </div>

      {/* 8-Semester Selector Pills */}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {SEMESTERS.map((s) => {
          const active =
            selected.year === s.year && selected.semester === s.semester;
          const hasData = reflections.some(
            (r) => r.year === s.year && r.semester === s.semester
          );
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => handleSelectSemester(s.year, s.semester)}
              className={`relative rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
              }`}
            >
              {s.label}
              {hasData && (
                <span
                  className={`mx-auto mt-1 block h-1.5 w-1.5 rounded-full ${
                    active ? "bg-emerald-300" : "bg-emerald-500"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Reflection Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Báo cáo tổng kết: Học kỳ {selected.semester} — Năm {selected.year}
            </h3>
            <p className="text-xs text-slate-500">
              {existing
                ? "Đã có bản đánh giá cho học kỳ này."
                : "Chưa có dữ liệu cho học kỳ này."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {canEdit && (
              <button
                type="button"
                onClick={() => setForm({ ...form, isPublic: !form.isPublic })}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
                  form.isPublic
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-700"
                }`}
              >
                {form.isPublic ? (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Công khai
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Riêng tư
                  </>
                )}
              </button>
            )}
            <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Điểm tự chấm: {form.selfScore}/10
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="block text-xs font-semibold text-slate-700">
            GPA học kỳ đạt được (Thang 4.0)
            <input
              type="number"
              step="0.01"
              min="0"
              max="4"
              disabled={!canEdit}
              placeholder="VD: 3.75"
              value={form.gpaAchieved ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  gpaAchieved: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-sm disabled:opacity-75"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Số bài DSA giải độc lập trong kỳ
            <input
              type="number"
              min="0"
              disabled={!canEdit}
              value={form.dsaCount ?? 0}
              onChange={(e) => setForm({ ...form, dsaCount: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-sm disabled:opacity-75"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Mức độ hài lòng (1–10)
            <input
              type="range"
              min="1"
              max="10"
              disabled={!canEdit}
              value={form.selfScore ?? 8}
              onChange={(e) => setForm({ ...form, selfScore: Number(e.target.value) })}
              className="mt-3 w-full accent-blue-600"
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block text-xs font-semibold text-slate-700">
            Tiến độ Tiếng Anh (IELTS)
            <textarea
              rows={2}
              disabled={!canEdit}
              placeholder="Điểm thi thử, số giờ luyện mỗi tuần..."
              value={form.englishProgress || ""}
              onChange={(e) => setForm({ ...form, englishProgress: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm disabled:opacity-75"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Tiến độ Tiếng Trung (HSK)
            <textarea
              rows={2}
              disabled={!canEdit}
              placeholder="Số từ vựng, giáo trình HSK 1/2/3..."
              value={form.chineseProgress || ""}
              onChange={(e) => setForm({ ...form, chineseProgress: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm disabled:opacity-75"
            />
          </label>
        </div>

        <div className="mt-4 space-y-4">
          <label className="block text-xs font-semibold text-slate-700">
            Đóng góp tại CLB SmartThings & Cuộc thi
            <textarea
              rows={2}
              disabled={!canEdit}
              placeholder="Dự án đã tham gia, giải thưởng, người mới đã hỗ trợ..."
              value={form.clubContribution || ""}
              onChange={(e) => setForm({ ...form, clubContribution: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm disabled:opacity-75"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block text-xs font-semibold text-emerald-800">
              🏆 Điều làm tốt nhất học kỳ này
              <textarea
                rows={3}
                disabled={!canEdit}
                value={form.wins || ""}
                onChange={(e) => setForm({ ...form, wins: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-emerald-50/30 px-3 py-2 text-sm disabled:opacity-75"
              />
            </label>
            <label className="block text-xs font-semibold text-rose-800">
              🔧 Điểm yếu / Sai lầm & Cách khắc phục
              <textarea
                rows={3}
                disabled={!canEdit}
                value={form.mistakesAndFixes || ""}
                onChange={(e) =>
                  setForm({ ...form, mistakesAndFixes: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-rose-200 bg-rose-50/30 px-3 py-2 text-sm disabled:opacity-75"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold text-blue-800">
            🎯 Trọng tâm ưu tiên số 1 cho học kỳ tiếp theo
            <textarea
              rows={2}
              disabled={!canEdit}
              value={form.nextSemesterFocus || ""}
              onChange={(e) =>
                setForm({ ...form, nextSemesterFocus: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-blue-200 bg-blue-50/30 px-3 py-2 text-sm disabled:opacity-75"
            />
          </label>
        </div>

        {canEdit && (
          <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircle2 className="h-4 w-4" /> Đã lưu đánh giá!
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Đang lưu..." : "Lưu đánh giá học kỳ"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
