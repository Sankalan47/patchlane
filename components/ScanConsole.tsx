"use client";

import { useState } from "react";
import { OEM_SOURCES } from "@/lib/sources";

export function ScanConsole() {
  const [sourceId, setSourceId] = useState(OEM_SOURCES[0].id);
  const [events, setEvents]     = useState<string[]>([]);
  const [liveUrl, setLiveUrl]   = useState<string | null>(null);
  const [found, setFound]       = useState<number | null>(null);
  const [scanning, setScanning] = useState(false);

  const scan = async () => {
    setScanning(true);
    const source = OEM_SOURCES.find(s => s.id === sourceId);
    setEvents([`> Dispatching TinyFish agent to ${source?.url}`]);
    setFound(null);
    setLiveUrl(null);

    const res     = await fetch("/api/scan", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ source_id: sourceId }),
    });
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
        if (!line.startsWith("data: ")) continue;
        const event = JSON.parse(line.slice(6));
        if (event.type === "STREAMING_URL") setLiveUrl(event.streamingUrl);
        if (event.type === "PROGRESS")      setEvents(e => [...e, `> ${event.purpose}`]);
        if (event.type === "SAVED")         setFound(event.count);
        if (event.type === "ALERTED")       setEvents(e => [...e, `⚠ ALERTED: ${event.cve_id}`]);
        if (event.type === "COMPLETE")      setScanning(false);
        if (event.type === "ERROR")         setEvents(e => [...e, `ERROR: ${event.message}`]);
      }
    }
    setScanning(false);
  };

  return (
    <div className="bg-gray-950 border border-gray-800 rounded-lg p-4 font-mono text-sm">
      <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">Scan Console</div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <select
          value={sourceId}
          onChange={e => setSourceId(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-green-400 px-3 py-1.5 rounded text-sm"
        >
          {OEM_SOURCES.map(s => (
            <option key={s.id} value={s.id}>
              [{s.category}] {s.name}
            </option>
          ))}
        </select>
        <button
          onClick={scan}
          disabled={scanning}
          className="bg-green-800 hover:bg-green-700 disabled:opacity-40 text-green-300 px-4 py-1.5 rounded border border-green-700 text-sm font-bold"
        >
          {scanning ? "SCANNING..." : "▸ SCAN NOW"}
        </button>
      </div>

      {liveUrl && (
        <iframe
          src={liveUrl}
          className="w-full h-52 border border-gray-700 rounded mb-3"
          title="TinyFish live browser"
        />
      )}

      <div className="h-40 overflow-y-auto space-y-0.5 bg-black rounded p-2">
        {events.length === 0 && (
          <div className="text-gray-700">Select a source and click SCAN NOW to begin.</div>
        )}
        {events.map((e, i) => (
          <div
            key={i}
            className={
              e.startsWith("⚠")
                ? "text-red-400"
                : e.startsWith("ERROR")
                ? "text-orange-400"
                : "text-green-400"
            }
          >
            {e}
          </div>
        ))}
        {scanning && (
          <div className="text-yellow-400 animate-pulse">▸ agent running...</div>
        )}
      </div>

      {found !== null && (
        <div className="mt-3 font-bold text-sm">
          {found > 0 ? (
            <span className="text-red-400">⚠ {found} new Critical/High CVE(s) saved — alerts sent</span>
          ) : (
            <span className="text-green-400">✓ No new critical advisories found</span>
          )}
        </div>
      )}
    </div>
  );
}
