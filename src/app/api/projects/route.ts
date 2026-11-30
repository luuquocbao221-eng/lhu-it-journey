import { NextRequest, NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { deleteProject, upsertProject } from "@/lib/store";
import { ProjectItem } from "@/types/journey";

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<ProjectItem>;
  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Vui lòng nhập tên dự án." }, { status: 400 });
  }
  const project: ProjectItem = {
    id: body.id || `proj-${Date.now()}`,
    name: body.name.trim(),
    tagline: body.tagline?.trim() || "",
    description: body.description?.trim() || "",
    status: body.status || "building",
    techStack: Array.isArray(body.techStack) ? body.techStack.filter(Boolean) : [],
    year: (body.year || 1) as 1 | 2 | 3 | 4,
    repoUrl: body.repoUrl?.trim() || undefined,
    liveUrl: body.liveUrl?.trim() || undefined,
    coverImage: body.coverImage?.trim() || undefined,
    highlights: Array.isArray(body.highlights) ? body.highlights.filter(Boolean) : [],
    isPublic: body.isPublic ?? true,
    createdAt: body.createdAt || new Date().toISOString(),
  };
  const saved = await upsertProject(project);
  return NextResponse.json({ project: saved });
}

export async function PATCH(req: NextRequest) {
  return POST(req);
}

export async function DELETE(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteProject(id);
  return NextResponse.json({ ok: true });
}
