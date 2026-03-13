import type { Advisory } from "./tinyfish";

// In-memory store — resets on server restart (upgrade to Vercel KV for persistence)
const store: Advisory[] = [];
let lastScanTime: string | null = null;

export function saveAdvisories(advisories: Advisory[]): number {
  const existing = new Set(store.map(a => a.cve_id));
  let saved = 0;
  for (const a of advisories) {
    if (!existing.has(a.cve_id)) {
      store.push(a);
      existing.add(a.cve_id);
      saved++;
    }
  }
  return saved;
}

export function getAdvisories(): Advisory[] {
  return [...store].sort(
    (a, b) => new Date(b.discovered_at).getTime() - new Date(a.discovered_at).getTime()
  );
}

export function setLastScanTime(iso: string) {
  lastScanTime = iso;
}

export function getLastScanTime(): string | null {
  return lastScanTime;
}

export function getStats() {
  const now = Date.now();
  const oneDayAgo = now - 86_400_000;
  return {
    total:         store.length,
    critical:      store.filter(a => a.severity === "Critical").length,
    high:          store.filter(a => a.severity === "High").length,
    sourcesActive: new Set(store.map(a => a.source_id)).size,
    last24h:       store.filter(a => new Date(a.discovered_at).getTime() > oneDayAgo).length,
    lastScanTime,
  };
}
