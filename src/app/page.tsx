import { isOwnerAuthenticated } from "@/lib/auth";
import { getJourneyDatabase } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { JourneyApp } from "@/components/JourneyApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const isOwner = await isOwnerAuthenticated();
  const data = await getJourneyDatabase(isOwner);
  const storageMode = isSupabaseConfigured() ? "supabase" : "local";

  return (
    <JourneyApp
      initialData={data}
      initialIsOwner={isOwner}
      storageMode={storageMode}
    />
  );
}
