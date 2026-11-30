import { NextRequest, NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { deleteMemory, upsertMemory } from "@/lib/store";
import { MemoryEntry } from "@/types/journey";

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<MemoryEntry>;
  if (!body.title?.trim() || !body.content?.trim()) {
    return NextResponse.json(
      { error: "Vui lòng nhập tiêu đề và dòng cảm xúc." },
      { status: 400 }
    );
  }
  const entry: MemoryEntry = {
    id: body.id || `mem-${Date.now()}`,
    title: body.title.trim(),
    content: body.content.trim(),
    lessonLearned: body.lessonLearned?.trim() || undefined,
    date: body.date || new Date().toISOString().slice(0, 10),
    mood: body.mood || "inspired",
    tags: Array.isArray(body.tags) ? body.tags.filter(Boolean) : [],
    year: (body.year || 1) as 1 | 2 | 3 | 4,
    semester: (body.semester || 1) as 1 | 2,
    roadmapItemId: body.roadmapItemId || undefined,
    isPublic: body.isPublic ?? true,
    media: Array.isArray(body.media) ? body.media : [],
    createdAt: body.createdAt || new Date().toISOString(),
  };
  try {
    const saved = await upsertMemory(entry);
    return NextResponse.json({ memory: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Không thể lưu kỷ niệm lên cơ sở dữ liệu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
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
  await deleteMemory(id);
  return NextResponse.json({ ok: true });
}
