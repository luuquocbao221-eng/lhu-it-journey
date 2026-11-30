import { cookies } from "next/headers";
import { isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";

export const LOCAL_SESSION_COOKIE = "lhu_journey_owner";

export async function isOwnerAuthenticated(): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return false;
    const { data } = await supabase.auth.getUser();
    return Boolean(data.user);
  }

  const cookieStore = await cookies();
  return cookieStore.get(LOCAL_SESSION_COOKIE)?.value === "authenticated";
}
