const COLORS: Record<string, string> = {
  Critical: "bg-red-600 text-white",
  High:     "bg-orange-500 text-white",
  Medium:   "bg-yellow-500 text-gray-900",
  Low:      "bg-gray-600 text-gray-200",
};

export function SeverityBadge({ severity }: { severity: string }) {
  const cls = COLORS[severity] ?? "bg-gray-700 text-gray-300";
  return (
    <span className={`${cls} text-xs font-bold px-2 py-0.5 rounded font-mono uppercase`}>
      {severity}
    </span>
  );
}
