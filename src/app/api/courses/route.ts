import { NextRequest, NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { updateCourseScore } from "@/lib/store";
import { CURRICULUM_SEED } from "@/lib/curriculum-data";

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { code?: string; score10?: number | null };
  if (!body.code || !CURRICULUM_SEED.some((c) => c.code === body.code)) {
    return NextResponse.json({ error: "Mã môn không tồn tại trong CTĐT." }, { status: 400 });
  }
  let score: number | null = null;
  if (body.score10 !== null && body.score10 !== undefined) {
    score = Number(body.score10);
    if (Number.isNaN(score) || score < 0 || score > 10) {
      return NextResponse.json({ error: "Điểm phải nằm trong khoảng 0–10." }, { status: 400 });
    }
    score = Math.round(score * 100) / 100;
  }
  await updateCourseScore(body.code, score);
  return NextResponse.json({ ok: true, code: body.code, score10: score });
}
