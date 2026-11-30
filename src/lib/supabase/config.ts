export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function getLocalOwnerPin(): string {
  return process.env.LOCAL_OWNER_PIN?.trim() || "lhu2026";
}
