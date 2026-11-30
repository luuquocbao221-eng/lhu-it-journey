import { NextRequest, NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { getJourneyDatabase, updateProfile } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { JourneyProfile } from "@/types/journey";

export async function GET() {
  const isOwner = await isOwnerAuthenticated();
  const data = await getJourneyDatabase(isOwner);
  return NextResponse.json({
    data,
    isOwner,
    storageMode: isSupabaseConfigured() ? "supabase" : "local",
  });
}

export async function PATCH(req: NextRequest) {
  if (!(await isOwnerAuthenticated())) {
    return NextResponse.json({ error: "Vui lòng đăng nhập chế độ chủ nhân." }, { status: 401 });
  }
  const body = (await req.json()) as { profile?: JourneyProfile };
  if (!body.profile) {
    return NextResponse.json({ error: "Thiếu dữ liệu hồ sơ." }, { status: 400 });
  }
  const updated = await updateProfile(body.profile);
  return NextResponse.json({ profile: updated });
}
