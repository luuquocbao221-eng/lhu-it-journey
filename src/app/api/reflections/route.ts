import { NextRequest, NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { upsertReflection } from "@/lib/store";
import { SemesterReflection } from "@/types/journey";

export async function POST(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<SemesterReflection>;
  const year = (body.year || 1) as 1 | 2 | 3 | 4;
  const semester = (body.semester || 1) as 1 | 2;
  const reflection: SemesterReflection = {
    id: body.id || `ref-y${year}s${semester}`,
    year,
    semester,
    gpaAchieved:
      body.gpaAchieved !== undefined && body.gpaAchieved !== null
        ? Number(body.gpaAchieved)
        : null,
    dsaCount: Number(body.dsaCount || 0),
    englishProgress: body.englishProgress?.trim() || "",
    chineseProgress: body.chineseProgress?.trim() || "",
    clubContribution: body.clubContribution?.trim() || "",
    wins: body.wins?.trim() || "",
    mistakesAndFixes: body.mistakesAndFixes?.trim() || "",
    nextSemesterFocus: body.nextSemesterFocus?.trim() || "",
    selfScore: Math.min(10, Math.max(1, Number(body.selfScore || 7))),
    isPublic: body.isPublic ?? true,
    updatedAt: new Date().toISOString(),
  };
  const saved = await upsertReflection(reflection);
  return NextResponse.json({ reflection: saved });
}
