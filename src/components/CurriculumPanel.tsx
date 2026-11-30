"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Calculator, GraduationCap, Star } from "lucide-react";
import { computeGpa, score10To4 } from "@/lib/curriculum-data";
import { CourseGroup, CourseRecord } from "@/types/journey";

interface CurriculumPanelProps {
  courses: CourseRecord[];
  canEdit: boolean;
  onSaveScore: (code: string, score10: number | null) => Promise<void>;
}

const GROUP_LABEL: Record<CourseGroup, { label: string; badge: string }> = {
  major: { label: "Chuyên ngành", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  general: { label: "Đại cương", badge: "bg-slate-100 text-slate-700 border-slate-200" },
  language: { label: "Ngoại ngữ", badge: "bg-amber-50 text-amber-700 border-amber-200" },
  political: { label: "Lý luận chính trị", badge: "bg-rose-50 text-rose-700 border-rose-200" },
  skill: { label: "Điều kiện / Kỹ năng (0 hệ số)", badge: "bg-slate-50 text-slate-500 border-slate-200" },
};

export function CurriculumPanel({ courses, canEdit, onSaveScore }: CurriculumPanelProps) {
  const [semester, setSemester] = useState<number>(1);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingCode, setSavingCode] = useState<string | null>(null);

  const overall = useMemo(() => computeGpa(courses), [courses]);
  const totalCredits = useMemo(() => courses.reduce((s, c) => s + c.credits, 0), [courses]);

  const semesterStats = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6, 7, 8].map((s) => {
        const list = courses.filter((c) => c.semesterIndex === s);
        return {
          s,
          credits: list.reduce((sum, c) => sum + c.credits, 0),
          count: list.length,
          ...computeGpa(list),
        };
      }),
    [courses]
  );

  const list = courses.filter((c) => c.semesterIndex === semester);
  const current = semesterStats[semester - 1];

  async function commit(course: CourseRecord) {
    const raw = drafts[course.code];
    if (raw === undefined) return;
    const trimmed = raw.trim().replace(",", ".");
    const value = trimmed === "" ? null : Number(trimmed);
    if (value !== null && (Number.isNaN(value) || value < 0 || value > 10)) return;
    if (value === course.score10) return;
    setSavingCode(course.code);
    try {
      await onSaveScore(course.code, value);
      setDrafts((d) => {
        const next = { ...d };
        delete next[course.code];
        return next;
      });
    } finally {
      setSavingCode(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <GraduationCap className="h-5 w-5 text-blue-600" />
          Chương trình đào tạo CNTT — ĐH Lạc Hồng (68 môn • {totalCredits} hệ số)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Nhập điểm tổng kết thang 10 sau mỗi môn, hệ thống tự quy đổi và tính GPA thang 4 có trọng số.
        </p>
      </div>

      <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          Bảng quy đổi đang dùng khung phổ biến (A ≥ 8.5 = 4.0; B+ ≥ 8.0 = 3.5; B ≥ 7.0 = 3.0; C+ ≥ 6.5 = 2.5; C ≥ 5.5 = 2.0; D+ ≥ 5.0 = 1.5; D ≥ 4.0 = 1.0).
          Các môn 0 hệ số không tính vào GPA. <strong>Hãy đối chiếu với quy chế học vụ LHU</strong>, nhất là việc môn Lý luận chính trị và Ngoại ngữ có tính vào GPA xét học bổng hay không.
        </p>
      </div>

      {/* Overall stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold text-slate-500">GPA tích lũy (thang 4)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {overall.gpa4 !== null ? overall.gpa4.toFixed(2) : "—"}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold text-slate-500">Điểm TB (thang 10)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {overall.gpa10 !== null ? overall.gpa10.toFixed(2) : "—"}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold text-slate-500">Hệ số đã có điểm</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {overall.gradedCredits}
            <span className="text-sm font-medium text-slate-400"> / {totalCredits}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold text-slate-500">Môn xương sống</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {courses.filter((c) => c.isCore).length}
            <span className="text-sm font-medium text-slate-400"> môn</span>
          </div>
        </div>
      </div>

      {/* Semester selector */}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {semesterStats.map((st) => {
          const active = st.s === semester;
          return (
            <button
              key={st.s}
              type="button"
              onClick={() => setSemester(st.s)}
              className={`rounded-xl border px-2 py-2.5 text-center transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
              }`}
            >
              <div className="text-xs font-bold">HK{st.s}</div>
              <div className={`font-mono text-[11px] ${active ? "text-blue-100" : "text-slate-500"}`}>
                {st.gpa4 !== null ? st.gpa4.toFixed(2) : `${st.credits} hs`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Course table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">
            Học kỳ {semester} (Năm {Math.ceil(semester / 2)}) • {current.count} môn • {current.credits} hệ số
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700">
            <Calculator className="h-3.5 w-3.5" />
            GPA kỳ: {current.gpa4 !== null ? current.gpa4.toFixed(2) : "chưa có điểm"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Mã môn</th>
                <th className="px-4 py-2.5 font-semibold">Tên môn học</th>
                <th className="px-4 py-2.5 text-center font-semibold">Hệ số</th>
                <th className="px-4 py-2.5 font-semibold">Nhóm</th>
                <th className="px-4 py-2.5 text-center font-semibold">Điểm (10)</th>
                <th className="px-4 py-2.5 text-center font-semibold">Chữ / Thang 4</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((c) => {
                const conv = c.score10 !== null ? score10To4(c.score10) : null;
                const draft = drafts[c.code];
                return (
                  <tr key={c.code} className={c.isCore ? "bg-amber-50/30" : ""}>
                    <td className="px-4 py-2.5 font-mono text-slate-500">{c.code}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        {c.isCore && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" aria-label="Môn xương sống" />
                        )}
                        {c.name}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono text-slate-700">{c.credits}</td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${GROUP_LABEL[c.group].badge}`}>
                        {GROUP_LABEL[c.group].label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {c.credits === 0 ? (
                        <span className="text-[11px] text-slate-400">Không tính</span>
                      ) : canEdit ? (
                        <input
                          inputMode="decimal"
                          aria-label={`Điểm môn ${c.name}`}
                          placeholder="—"
                          value={draft ?? (c.score10 !== null ? String(c.score10) : "")}
                          onChange={(e) => setDrafts((d) => ({ ...d, [c.code]: e.target.value }))}
                          onBlur={() => commit(c)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                          }}
                          disabled={savingCode === c.code}
                          className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-center font-mono text-xs disabled:opacity-50"
                        />
                      ) : (
                        <span className="font-mono">{c.score10 ?? "—"}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono">
                      {conv ? (
                        <span
                          className={`font-semibold ${
                            conv.gpa4 >= 3.5 ? "text-emerald-600" : conv.gpa4 >= 2.5 ? "text-blue-700" : "text-rose-600"
                          }`}
                        >
                          {conv.letter} • {conv.gpa4.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
