import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json({
    service: "Daryx Realtime Leads Engine",
    status: "healthy",
    backend: "https://ikbtfvevphcvyaromjly.supabase.co",
  });
}
