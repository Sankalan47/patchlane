import { StatCards } from "@/components/StatCards";
import { ScanConsole } from "@/components/ScanConsole";
import { VulnFeed } from "@/components/VulnFeed";
import { getStats } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Home() {
  const stats = getStats();

  return (
    <main className="min-h-screen bg-gray-950 text-green-400 font-mono">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-green-300 tracking-tight">
              ⚡ PatchLane
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Real-time OEM vulnerability intelligence — ahead of NVD
            </p>
          </div>
          <div className="text-xs text-gray-600 text-right">
            <div>Scanning 5 OEM sources</div>
            <div className="text-gray-700">every 30 minutes via cron</div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stat Cards */}
        <StatCards stats={stats} />

        {/* Two-column: ScanConsole + Alert format */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Manual Scan
            </div>
            <ScanConsole />
          </div>

          <div className="bg-gray-950 border border-gray-800 rounded-lg p-4">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">
              Alert Format (Slack / Email)
            </div>
            <pre className="text-green-400 whitespace-pre-wrap leading-relaxed text-[11px]">{`🚨 CRITICAL VULNERABILITY DETECTED [PRE-NVD]

CVE ID:       CVE-2024-XXXXX
Vendor:       Google (Chrome)
Severity:     CRITICAL (CVSS 9.8)
Affected:     Chrome < 124.0.6367.201
NVD Status:   NOT YET PUBLISHED

Summary:
Use-after-free in Visuals. Remote attacker
can execute arbitrary code.

Mitigation: Update to Chrome 124.0.6367.201

─────────────────────────────────────────
Time Advantage vs NVD: YOU ARE AHEAD.`}</pre>
          </div>
        </div>

        {/* CVE Feed */}
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <span>Live CVE Feed</span>
            <span className="text-gray-700">— auto-refreshes every 30s — click a row to expand</span>
          </div>
          <div className="bg-gray-950 border border-gray-800 rounded-lg p-4">
            <VulnFeed />
          </div>
        </div>

        {/* Sources grid */}
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            Monitored Sources (Tier 1 — 30 min scan interval)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { name: "Google Chrome",  cat: "Browser" },
              { name: "Microsoft MSRC", cat: "OS/Platform" },
              { name: "Cisco PSIRT",    cat: "Networking" },
              { name: "Fortinet PSIRT", cat: "Security Appliance" },
              { name: "Palo Alto",      cat: "Security Appliance" },
            ].map(s => (
              <div key={s.name} className="bg-gray-900 border border-gray-800 rounded p-3">
                <div className="text-green-400 font-bold text-sm">{s.name}</div>
                <div className="text-gray-600 text-xs mt-1">{s.cat}</div>
                <div className="text-green-700 text-xs mt-2">● Active</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
