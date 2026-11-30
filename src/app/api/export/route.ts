import { NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { getJourneyDatabase } from "@/lib/store";

export async function GET() {
  const isOwner = await isOwnerAuthenticated();
  const data = await getJourneyDatabase(isOwner);
  return new NextResponse(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="lhu-it-journey-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}
