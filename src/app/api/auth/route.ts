import { NextRequest, NextResponse } from "next/server";
import { LOCAL_SESSION_COOKIE } from "@/lib/auth";
import { getLocalOwnerPin, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    email?: string;
    password?: string;
    pin?: string;
  };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 500 });
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: body.email || "",
      password: body.password || "",
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ ok: true, mode: "supabase" });
  }

  const expectedPin = getLocalOwnerPin();
  if ((body.pin || "").trim() !== expectedPin) {
    return NextResponse.json(
      { error: "Mã PIN không đúng. Mặc định ở chế độ Local là: lhu2026" },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true, mode: "local" });
  res.cookies.set(LOCAL_SESSION_COOKIE, "authenticated", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) await supabase.auth.signOut();
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(LOCAL_SESSION_COOKIE);
  return res;
}
