"use client";

import React, { useCallback, useState } from "react";
import {
  BookHeart,
  ClipboardCheck,
  Cloud,
  Download,
  Eye,
  FolderGit2,
  GraduationCap,
  HardDrive,
  LayoutDashboard,
  Lock,
  LogOut,
  Map,
  ShieldCheck,
} from "lucide-react";
import {
  JourneyDatabase,
  JourneyProfile,
  MemoryEntry,
  ProjectItem,
  RoadmapItem,
  SemesterReflection,
} from "@/types/journey";
import { KpiDashboard } from "./KpiDashboard";
import { RoadmapBoard } from "./RoadmapBoard";
import { MemoryTimeline } from "./MemoryTimeline";
import { ProjectShowcase } from "./ProjectShowcase";
import { ReflectionPanel } from "./ReflectionPanel";
import { AuthModal } from "./AuthModal";
import { CurriculumPanel } from "./CurriculumPanel";

type TabId = "dashboard" | "roadmap" | "curriculum" | "memories" | "projects" | "reflections";

interface JourneyAppProps {
  initialData: JourneyDatabase;
  initialIsOwner: boolean;
  storageMode: "supabase" | "local";
}

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "dashboard", label: "Tổng quan & KPI", icon: LayoutDashboard },
  { id: "roadmap", label: "Lộ trình 4 năm", icon: Map },
  { id: "curriculum", label: "CTĐT & GPA", icon: GraduationCap },
  { id: "memories", label: "Kỷ niệm & Cảm xúc", icon: BookHeart },
  { id: "projects", label: "Dự án", icon: FolderGit2 },
  { id: "reflections", label: "Tự đánh giá", icon: ClipboardCheck },
];

export function JourneyApp({
  initialData,
  initialIsOwner,
  storageMode,
}: JourneyAppProps) {
  const [data, setData] = useState<JourneyDatabase>(initialData);
  const [isOwner, setIsOwner] = useState<boolean>(initialIsOwner);
  const [previewPublic, setPreviewPublic] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [showAuth, setShowAuth] = useState<boolean>(false);
  const [roadmapMemoryFilter, setRoadmapMemoryFilter] = useState<string | null>(null);

  const canEdit = isOwner && !previewPublic;

  const refreshData = useCallback(async () => {
    const res = await fetch("/api/journey", { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    setData(json.data);
    setIsOwner(json.isOwner);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setPreviewPublic(false);
    await refreshData();
  }

  async function handleUpdateProfile(profile: JourneyProfile) {
    await fetch("/api/journey", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile }),
    });
    await refreshData();
  }

  async function handleSaveRoadmap(item: Partial<RoadmapItem>) {
    await fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    await refreshData();
  }

  async function handleDeleteRoadmap(id: string) {
    await fetch(`/api/roadmap?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshData();
  }

  async function handleSaveMemory(memory: Partial<MemoryEntry>) {
    const res = await fetch("/api/memories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(memory),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      throw new Error(json.error || "Lưu kỷ niệm thất bại.");
    }
    await refreshData();
  }

  async function handleDeleteMemory(id: string) {
    await fetch(`/api/memories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshData();
  }

  async function handleSaveProject(project: Partial<ProjectItem>) {
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    });
    await refreshData();
  }

  async function handleDeleteProject(id: string) {
    await fetch(`/api/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await refreshData();
  }

  async function handleSaveCourseScore(code: string, score10: number | null) {
    await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, score10 }),
    });
    await refreshData();
  }

  async function handleSaveReflection(reflection: Partial<SemesterReflection>) {
    await fetch("/api/reflections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reflection),
    });
    await refreshData();
  }

  const visibleMemories = previewPublic
    ? data.memories.filter((m) => m.isPublic)
    : data.memories;
  const visibleProjects = previewPublic
    ? data.projects.filter((p) => p.isPublic)
    : data.projects;
  const visibleReflections = previewPublic
    ? data.reflections.filter((r) => r.isPublic)
    : data.reflections;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 font-mono text-sm font-bold text-white shadow-xs">
              LHU
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900">
                IT Journey 2026–2030
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                {storageMode === "supabase" ? (
                  <>
                    <Cloud className="h-3 w-3 text-emerald-600" /> Supabase Cloud
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3 text-blue-600" /> Local Mode
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <a
              href="/api/export"
              title="Tải bản sao lưu JSON toàn bộ lộ trình & kỷ niệm"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              Sao lưu
            </a>

            {isOwner ? (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewPublic(!previewPublic)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    previewPublic
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {previewPublic ? (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Đang xem như Khách
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" /> Chế độ Chủ nhân
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Đăng xuất về chế độ Công khai"
                  className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuth(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Lock className="h-3.5 w-3.5" />
                Đăng nhập Chủ nhân
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === "dashboard" && (
          <KpiDashboard
            profile={data.profile}
            roadmap={data.roadmap}
            courses={data.courses}
            memoriesCount={visibleMemories.length}
            projectsCount={visibleProjects.length}
            canEdit={canEdit}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {activeTab === "roadmap" && (
          <RoadmapBoard
            items={data.roadmap}
            memories={visibleMemories}
            canEdit={canEdit}
            onSaveItem={handleSaveRoadmap}
            onDeleteItem={handleDeleteRoadmap}
            onJumpToMemory={(roadmapId) => {
              setRoadmapMemoryFilter(roadmapId);
              setActiveTab("memories");
            }}
          />
        )}

        {activeTab === "curriculum" && (
          <CurriculumPanel
            courses={data.courses}
            canEdit={canEdit}
            onSaveScore={handleSaveCourseScore}
          />
        )}

        {activeTab === "memories" && (
          <MemoryTimeline
            memories={visibleMemories}
            roadmap={data.roadmap}
            canEdit={canEdit}
            initialRoadmapFilter={roadmapMemoryFilter}
            onClearRoadmapFilter={() => setRoadmapMemoryFilter(null)}
            onSaveMemory={handleSaveMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        )}

        {activeTab === "projects" && (
          <ProjectShowcase
            projects={visibleProjects}
            canEdit={canEdit}
            onSaveProject={handleSaveProject}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeTab === "reflections" && (
          <ReflectionPanel
            reflections={visibleReflections}
            canEdit={canEdit}
            onSaveReflection={handleSaveReflection}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        LHU IT Journey (2026–2030) • Xây dựng bằng Next.js, TypeScript, Tailwind CSS & Supabase
      </footer>

      {showAuth && (
        <AuthModal
          storageMode={storageMode}
          onClose={() => setShowAuth(false)}
          onSuccess={refreshData}
        />
      )}
    </div>
  );
}
