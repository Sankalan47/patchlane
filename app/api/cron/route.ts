import { NextRequest, NextResponse } from "next/server";
import { startAsyncScan, pollRunResult, buildGoal } from "@/lib/tinyfish";
import type { Advisory } from "@/lib/tinyfish";
import { OEM_SOURCES } from "@/lib/sources";
import { saveAdvisories, setLastScanTime } from "@/lib/db";
import { sendAlert } from "@/lib/notifications";

export async function GET(req: NextRequest) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return new NextResponse("Unauthorized", { status: 401 });

  const results = await Promise.allSettled(
    OEM_SOURCES.map(async source => {
      const runId  = await startAsyncScan(source.url, buildGoal(source.name));
      const result = await pollRunResult(runId) as { advisories?: Advisory[] } | null;
      const tagged: Advisory[] = (result?.advisories ?? []).map(a => ({
        ...a,
        source_id:        source.id,
        source_name:      source.name,
        discovered_at:    new Date().toISOString(),
        nvd_published_at: null,
      }));

      const saved     = saveAdvisories(tagged);
      const criticals = tagged.filter(a => a.severity === "Critical");
      await Promise.all(criticals.map(sendAlert));

      return { source: source.id, scanned: tagged.length, saved, alerted: criticals.length };
    })
  );

  setLastScanTime(new Date().toISOString());
  return NextResponse.json({ timestamp: new Date().toISOString(), results });
}
