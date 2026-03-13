const BASE = "https://agent.tinyfish.ai/v1";
const KEY  = process.env.TINYFISH_API_KEY!;

export interface Advisory {
  cve_id:            string;
  title:             string;
  severity:          "Critical" | "High" | "Medium" | "Low" | "Unknown";
  cvss_score:        number | null;
  affected_products: string;
  published_date:    string;
  summary:           string;
  mitigation:        string;
  advisory_url:      string;
  source_id:         string;
  source_name:       string;
  discovered_at:     string;
  nvd_published_at:  string | null;
}

export function buildGoal(sourceName: string): string {
  return `You are a cybersecurity analyst scanning the ${sourceName} official security advisory page.

TASK: Find all security advisories or CVEs published or updated in the LAST 7 DAYS.

For each advisory found, extract:
- cve_id: CVE identifier (e.g. CVE-2024-12345). Use "PENDING" if not yet assigned.
- title: short description of the vulnerability (1 sentence)
- severity: EXACTLY one of: Critical, High, Medium, Low
- cvss_score: numeric CVSS score if visible (e.g. 9.8), or null
- affected_products: comma-separated list of affected software and versions
- published_date: date the vendor published this advisory (ISO format preferred)
- summary: 1-2 sentence technical description of the vulnerability
- mitigation: what action should be taken (e.g. "Update to version X")
- advisory_url: direct URL to the full advisory detail page

IMPORTANT: Only include Critical and High severity findings.
Ignore Medium, Low, and informational advisories.

Return ONLY a valid JSON object — no markdown, no explanation, no code fences:
{
  "advisories": [
    {
      "cve_id": "CVE-2024-XXXXX",
      "title": "...",
      "severity": "Critical",
      "cvss_score": 9.8,
      "affected_products": "...",
      "published_date": "2024-05-14",
      "summary": "...",
      "mitigation": "...",
      "advisory_url": "https://..."
    }
  ]
}

If no Critical or High advisories found in the last 7 days, return: { "advisories": [] }`;
}

// ── ASYNC (cron) ──────────────────────────────────────────────────────────────

export async function startAsyncScan(url: string, goal: string): Promise<string> {
  const res = await fetch(`${BASE}/automation/run-async`, {
    method: "POST",
    headers: { "X-API-Key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ url, goal }),
  });
  if (!res.ok) throw new Error(`TinyFish async error: ${res.status}`);
  const { run_id } = await res.json();
  return run_id;
}

export async function pollRunResult(runId: string, timeoutMs = 300_000): Promise<unknown> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(`${BASE}/runs/${runId}`, { headers: { "X-API-Key": KEY } });
    const run = await res.json();
    if (run.status === "COMPLETED") return run.result;
    if (run.status === "FAILED" || run.status === "CANCELLED")
      throw new Error(`Run ${runId} ended: ${run.status}`);
    await new Promise(r => setTimeout(r, 10_000));
  }
  throw new Error(`Run ${runId} timed out`);
}

// ── SSE STREAM (dashboard) ────────────────────────────────────────────────────

export async function* streamScan(url: string, goal: string) {
  const res = await fetch(`${BASE}/automation/run-sse`, {
    method: "POST",
    headers: { "X-API-Key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ url, goal }),
  });
  if (!res.ok) throw new Error(`TinyFish SSE error: ${res.status}`);

  const reader  = res.body!.getReader();
  const decoder = new TextDecoder();
  let   buffer  = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try { yield JSON.parse(line.slice(6)); } catch { /* skip malformed */ }
      }
    }
  }
}
