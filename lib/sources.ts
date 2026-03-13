export interface OEMSource {
  id: string;
  name: string;
  url: string;
  category: string;
}

export const OEM_SOURCES: OEMSource[] = [
  {
    id: "google-chrome",
    name: "Google Chrome",
    url: "https://chromereleases.googleblog.com/",
    category: "Browser",
  },
  {
    id: "microsoft-msrc",
    name: "Microsoft MSRC",
    url: "https://msrc.microsoft.com/update-guide/releaseNote",
    category: "OS/Platform",
  },
  {
    id: "cisco-psirt",
    name: "Cisco PSIRT",
    url: "https://sec.cloudapps.cisco.com/security/center/publicationListing.x",
    category: "Networking",
  },
  {
    id: "fortinet",
    name: "Fortinet PSIRT",
    url: "https://www.fortiguard.com/psirt",
    category: "Security Appliance",
  },
  {
    id: "paloalto",
    name: "Palo Alto Networks",
    url: "https://security.paloaltonetworks.com/",
    category: "Security Appliance",
  },
];

export const OEM_SOURCES_TIER2: OEMSource[] = [
  { id: "juniper", name: "Juniper Networks", url: "https://supportportal.juniper.net/s/article/Juniper-SIRT-Advisories", category: "Networking" },
  { id: "vmware",  name: "VMware/Broadcom",  url: "https://support.broadcom.com/web/ecx/security-advisory", category: "Virtualization" },
  { id: "apache",  name: "Apache HTTP",      url: "https://httpd.apache.org/security/vulnerabilities_24.html", category: "Web Server" },
  { id: "mozilla", name: "Mozilla Firefox",  url: "https://www.mozilla.org/en-US/security/advisories/", category: "Browser" },
  { id: "apple",   name: "Apple Security",   url: "https://support.apple.com/en-us/100100", category: "OS/Platform" },
];

export const SOURCE_HINTS: Record<string, string> = {
  microsoft: "The page shows a table. Apply the 'Critical' severity filter first if available.",
  cisco:     "Look for entries with CVSS score 7.0 or higher.",
  fortinet:  "Fortinet uses FG-IR-XX-XXX advisory IDs. Use these as cve_id if no CVE assigned.",
  apple:     "Look for HT article numbers (e.g. HT214100). These are Apple advisory IDs.",
};
