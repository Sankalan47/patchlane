import { NextResponse } from "next/server";
import { getAdvisories, getStats } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    advisories: getAdvisories(),
    stats:      getStats(),
  });
}
