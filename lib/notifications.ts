import type { Advisory } from "./tinyfish";

export async function sendAlert(advisory: Advisory) {
  const hoursAhead = advisory.nvd_published_at
    ? Math.floor(
        (new Date(advisory.nvd_published_at).getTime() - new Date(advisory.discovered_at).getTime()) /
          3_600_000
      )
    : null;

  const nvdStatus =
    hoursAhead !== null
      ? `NVD published ${hoursAhead}h after us`
      : "NOT YET ON NVD — you are ahead";

  const message = `
🚨 CRITICAL VULNERABILITY DETECTED [PRE-NVD]

CVE ID:            ${advisory.cve_id}
Vendor:            ${advisory.source_name}
Severity:          ${advisory.severity.toUpperCase()}${advisory.cvss_score ? ` (CVSS ${advisory.cvss_score})` : ""}
Affected Versions: ${advisory.affected_products}
Published by OEM:  ${advisory.published_date}
NVD Status:        ${nvdStatus}

Summary:
${advisory.summary}

Mitigation:
${advisory.mitigation}

Advisory: ${advisory.advisory_url}
  `.trim();

  if (process.env.SLACK_WEBHOOK_URL) {
    await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message }),
    });
  }

  if (process.env.RESEND_API_KEY && process.env.ALERT_EMAIL) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:    "vulnwatch@yourdomain.com",
        to:      [process.env.ALERT_EMAIL],
        subject: `[${advisory.severity.toUpperCase()}] ${advisory.cve_id} — ${advisory.title}`,
        text:    message,
      }),
    });
  }
}
