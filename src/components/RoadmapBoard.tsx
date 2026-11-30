"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  Heart,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { CATEGORY_META, STATUS_META, YEAR_TITLES } from "@/lib/constants";
import {
  MemoryEntry,
  RoadmapCategory,
  RoadmapItem,
  RoadmapStatus,
} from "@/types/journey";

interface RoadmapBoardProps {
  items: RoadmapItem[];
  memories: MemoryEntry[];
  canEdit: boolean;
  onSaveItem: (item: Partial<RoadmapItem>) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onJumpToMemory?: (roadmapItemId: string) => void;
}

const NEXT_STATUS: Record<RoadmapStatus, RoadmapStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

export function RoadmapBoard({
  items,
  memories,
  canEdit,
  onSaveItem,
  onDeleteItem,
  onJumpToMemory,
}: RoadmapBoardProps) {
  const [selectedYear, setSelectedYear] = useState<1 | 2 | 3 | 4>(1);
  const [categoryFilter, setCategoryFilter] = useState<RoadmapCategory | "all">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    year: 1 as 1 | 2 | 3 | 4,
    semester: 1 as 1 | 2,
    category: "tech" as RoadmapCategory,
    title: "",
    description: "",
    isCore: false,
    status: "todo" as RoadmapStatus,
  });

  const yearStats = useMemo(() => {
    const map: Record<number, { total: number; done: number }> = {
      1: { total: 0, done: 0 },
      2: { total: 0, done: 0 },
      3: { total: 0, done: 0 },
      4: { total: 0, done: 0 },
    };
    for (const item of items) {
      map[item.year].total += 1;
      if (item.status === "done") map[item.year].done += 1;
    }
    return map;
  }, [items]);

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          i.year === selectedYear &&
          (categoryFilter === "all" || i.category === categoryFilter)
      ),
    [items, selectedYear, categoryFilter]
  );

  const sem1 = filtered.filter((i) => i.semester === 1);
  const sem2 = filtered.filter((i) => i.semester === 2);

  async function handleToggleStatus(item: RoadmapItem) {
    if (!canEdit) return;
    await onSaveItem({ ...item, status: NEXT_STATUS[item.status] });
  }

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSaveItem(form);
      setForm({
        year: selectedYear,
        semester: 1,
        category: "tech",
        title: "",
        description: "",
        isCore: false,
        status: "todo",
      });
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  }

  function renderSemesterColumn(title: string, list: RoadmapItem[]) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs text-slate-600">
            {list.filter((x) => x.status === "done").length}/{list.length} xong
          </span>
        </div>

        {list.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            Chưa có mục tiêu nào trong học kỳ này theo bộ lọc hiện tại.
          </p>
        ) : (
          <div className="space-y-3">
            {list.map((item) => {
              const cat = CATEGORY_META[item.category];
              const st = STATUS_META[item.status];
              const linkedCount = memories.filter(
                (m) => m.roadmapItemId === item.id
              ).length;

              return (
                <div
                  key={item.id}
                  className={`group rounded-xl border p-4 transition ${
                    item.status === "done"
                      ? "border-emerald-200/80 bg-emerald-50/30"
                      : "border-slate-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => handleToggleStatus(item)}
                      title={
                        canEdit
                          ? "Bấm để đổi trạng thái (Chưa làm → Đang làm → Hoàn thành)"
                          : "Đăng nhập chế độ Chủ nhân để cập nhật tiến độ"
                      }
                      className={`mt-0.5 shrink-0 transition ${
                        canEdit ? "cursor-pointer hover:scale-110" : "cursor-default"
                      }`}
                    >
                      {item.status === "done" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : item.status === "in_progress" ? (
                        <Clock className="h-5 w-5 text-blue-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${cat.bg} ${cat.color}`}
                        >
                          {cat.label}
                        </span>
                        {item.isCore && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                            Xương sống
                          </span>
                        )}
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${st.badge}`}
                        >
                          {st.label}
                        </span>
                      </div>

                      <h4
                        className={`mt-2 text-sm font-semibold ${
                          item.status === "done"
                            ? "text-slate-500 line-through"
                            : "text-slate-900"
                        }`}
                      >
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        {linkedCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => onJumpToMemory?.(item.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline"
                          >
                            <Heart className="h-3 w-3 fill-rose-500" />
                            {linkedCount} kỷ niệm gắn với mốc này
                          </button>
                        ) : (
                          <span />
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            className="rounded-lg p-1 text-slate-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                            title="Xóa mục tiêu"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Year Selector Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([1, 2, 3, 4] as const).map((y) => {
          const st = yearStats[y];
          const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
          const active = selectedYear === y;
          return (
            <button
              key={y}
              type="button"
              onClick={() => setSelectedYear(y)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-900 hover:border-blue-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                  Năm {y}
                </span>
                <span className="font-mono text-xs font-semibold">{pct}%</span>
              </div>
              <div className="mt-1.5 text-sm font-semibold">
                {y === 1 && "2026–2027 • Nền tảng"}
                {y === 2 && "2027–2028 • Chiều sâu"}
                {y === 3 && "2028–2029 • System & Rust"}
                {y === 4 && "2029–2030 • Thực chiến"}
              </div>
              <div
                className={`mt-3 h-1.5 w-full overflow-hidden rounded-full ${
                  active ? "bg-white/25" : "bg-slate-100"
                }`}
              >
                <div
                  className={`h-full rounded-full ${
                    active ? "bg-white" : "bg-blue-600"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p
                className={`mt-1.5 text-[11px] ${
                  active ? "text-blue-100" : "text-slate-500"
                }`}
              >
                {st.done}/{st.total} mục hoàn thành
              </p>
            </button>
          );
        })}
      </div>

      {/* Header + Category Filter + Add Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {YEAR_TITLES[selectedYear]}
          </h2>
          <p className="text-xs text-slate-500">
            {canEdit
              ? "Bấm vào biểu tượng trạng thái bên trái mỗi mục để cập nhật tiến độ."
              : "Đang ở chế độ Công khai (chỉ xem). Đăng nhập Chủ nhân để cập nhật."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as RoadmapCategory | "all")
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="all">Tất cả hạng mục</option>
            {(Object.keys(CATEGORY_META) as RoadmapCategory[]).map((k) => (
              <option key={k} value={k}>
                {CATEGORY_META[k].label}
              </option>
            ))}
          </select>

          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setForm((f) => ({ ...f, year: selectedYear }));
                setShowAdd(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Thêm mục tiêu
            </button>
          )}
        </div>
      </div>

      {/* 2 Semesters Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {renderSemesterColumn(`Học kỳ 1 — Năm ${selectedYear}`, sem1)}
        {renderSemesterColumn(`Học kỳ 2 & Hè — Năm ${selectedYear}`, sem2)}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddSubmit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Thêm mục tiêu mới vào Lộ trình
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
              <div className="grid grid-cols-3 gap-3">
                <label className="text-xs font-medium text-slate-700">
                  Năm học
                  <select
                    value={form.year}
                    onChange={(e) =>
                      setForm({ ...form, year: Number(e.target.value) as 1 | 2 | 3 | 4 })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
                  >
                    <option value={1}>Năm 1</option>
                    <option value={2}>Năm 2</option>
                    <option value={3}>Năm 3</option>
                    <option value={4}>Năm 4</option>
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-700">
                  Học kỳ
                  <select
                    value={form.semester}
                    onChange={(e) =>
                      setForm({ ...form, semester: Number(e.target.value) as 1 | 2 })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
                  >
                    <option value={1}>Học kỳ 1</option>
                    <option value={2}>Học kỳ 2 & Hè</option>
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-700">
                  Hạng mục
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as RoadmapCategory })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm"
                  >
                    {(Object.keys(CATEGORY_META) as RoadmapCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {CATEGORY_META[k].label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-medium text-slate-700">
                Tên mục tiêu / Môn học *
                <input
                  required
                  placeholder="VD: Hoàn thành môn Cấu trúc dữ liệu & Giải thuật"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-xs font-medium text-slate-700">
                Mô tả chi tiết & tiêu chí hoàn thành
                <textarea
                  rows={3}
                  placeholder="Đo lường kết quả bằng điểm số, link GitHub hoặc sản phẩm cụ thể..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isCore}
                  onChange={(e) => setForm({ ...form, isCore: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Đánh dấu là mục tiêu / môn học &quot;xương sống&quot; (★ ưu tiên cao nhất)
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
                {saving ? "Đang lưu..." : "Thêm vào lộ trình"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
