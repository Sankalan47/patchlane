"use client";

import { useEffect, useState } from "react";
import type { Advisory } from "@/lib/tinyfish";
import { SeverityBadge } from "./SeverityBadge";
import { TimeAdvantage } from "./TimeAdvantage";

interface ApiResponse {
  advisories: Advisory[];
}

export function VulnFeed() {
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [expanded, setExpanded]     = useState<string | null>(null);

  const fetchData = async () => {
    const res  = await fetch("/api/vulnerabilities");
    const data: ApiResponse = await res.json();
    setAdvisories(data.advisories);
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 30_000);
    return () => clearInterval(id);
  }, []);

  if (advisories.length === 0) {
    return (
      <div className="text-gray-600 text-sm font-mono py-8 text-center">
        No vulnerabilities detected yet. Run a scan to begin.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm font-mono border-collapse">
        <thead>
          <tr className="text-gray-500 text-xs uppercase border-b border-gray-800">
            <th className="text-left py-2 px-3">CVE ID</th>
            <th className="text-left py-2 px-3">Vendor</th>
            <th className="text-left py-2 px-3">Severity</th>
            <th className="text-left py-2 px-3">CVSS</th>
            <th className="text-left py-2 px-3">Affected</th>
            <th className="text-left py-2 px-3">Published</th>
            <th className="text-left py-2 px-3">NVD Status</th>
            <th className="text-left py-2 px-3">Advisory</th>
          </tr>
        </thead>
        <tbody>
          {advisories.map(a => (
            <>
              <tr
                key={a.cve_id}
                className="border-b border-gray-900 hover:bg-gray-900 cursor-pointer"
                onClick={() => setExpanded(expanded === a.cve_id ? null : a.cve_id)}
              >
                <td className="py-2 px-3 text-green-400 font-bold">{a.cve_id}</td>
                <td className="py-2 px-3 text-gray-300">{a.source_name}</td>
                <td className="py-2 px-3"><SeverityBadge severity={a.severity} /></td>
                <td className="py-2 px-3 text-gray-400">{a.cvss_score ?? "—"}</td>
                <td className="py-2 px-3 text-gray-400 max-w-48 truncate">{a.affected_products}</td>
                <td className="py-2 px-3 text-gray-500">{a.published_date}</td>
                <td className="py-2 px-3">
                  <TimeAdvantage discoveredAt={a.discovered_at} nvdPublishedAt={a.nvd_published_at} />
                </td>
                <td className="py-2 px-3">
                  <a
                    href={a.advisory_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline text-xs"
                    onClick={e => e.stopPropagation()}
                  >
                    View ↗
                  </a>
                </td>
              </tr>
              {expanded === a.cve_id && (
                <tr key={`${a.cve_id}-expanded`} className="bg-gray-900">
                  <td colSpan={8} className="px-6 py-4">
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-500 uppercase text-xs">Summary: </span>
                        <span className="text-gray-300">{a.summary}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 uppercase text-xs">Mitigation: </span>
                        <span className="text-yellow-300">{a.mitigation}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 uppercase text-xs">Title: </span>
                        <span className="text-gray-400">{a.title}</span>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
