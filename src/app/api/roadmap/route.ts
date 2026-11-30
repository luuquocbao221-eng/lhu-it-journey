import { NextRequest, NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { deleteRoadmapItem, upsertRoadmapItem } from "@/lib/store";
import { RoadmapItem } from "@/types/journey";

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<RoadmapItem>;
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Tiêu đề không được để trống." }, { status: 400 });
  }
  const item: RoadmapItem = {
    id: body.id || `rm-${Date.now()}`,
    year: (body.year || 1) as 1 | 2 | 3 | 4,
    semester: (body.semester || 1) as 1 | 2,
    category: body.category || "tech",
    title: body.title.trim(),
    description: body.description?.trim() || "",
    isCore: Boolean(body.isCore),
    status: body.status || "todo",
    createdAt: body.createdAt || new Date().toISOString(),
  };
  const saved = await upsertRoadmapItem(item);
  return NextResponse.json({ item: saved });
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
  await deleteRoadmapItem(id);
  return NextResponse.json({ ok: true });
}
