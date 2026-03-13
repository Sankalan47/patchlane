export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { streamScan, buildGoal } from "@/lib/tinyfish";
import type { Advisory } from "@/lib/tinyfish";
import { OEM_SOURCES } from "@/lib/sources";
import { saveAdvisories } from "@/lib/db";
import { sendAlert } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  const { source_id } = await req.json();
  const source = OEM_SOURCES.find(s => s.id === source_id);
  if (!source) return new Response("Unknown source", { status: 404 });

  const encoder = new TextEncoder();
  const goal    = buildGoal(source.name);

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (data: object) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));

      try {
        for await (const event of streamScan(source.url, goal)) {
          emit(event);

          if (event.type === "COMPLETE" && event.status === "COMPLETED") {
            const tagged: Advisory[] = (event.resultJson?.advisories ?? []).map((a: Advisory) => ({
              ...a,
              source_id:        source.id,
              source_name:      source.name,
              discovered_at:    new Date().toISOString(),
              nvd_published_at: null,
            }));

            const saved = saveAdvisories(tagged);
            emit({ type: "SAVED", count: saved });

            for (const cve of tagged.filter(a => a.severity === "Critical")) {
              await sendAlert(cve);
              emit({ type: "ALERTED", cve_id: cve.cve_id });
            }
          }
        }
      } catch (err: unknown) {
        emit({ type: "ERROR", message: err instanceof Error ? err.message : String(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type":  "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection":    "keep-alive",
    },
  });
}
