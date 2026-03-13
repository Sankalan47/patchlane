export function TimeAdvantage({
  discoveredAt,
  nvdPublishedAt,
}: {
  discoveredAt:   string;
  nvdPublishedAt: string | null;
}) {
  if (!nvdPublishedAt) {
    return (
      <span className="bg-red-900 text-red-300 text-xs px-2 py-0.5 rounded font-mono font-bold">
        NOT ON NVD YET
      </span>
    );
  }
  const hrs = Math.floor(
    (new Date(nvdPublishedAt).getTime() - new Date(discoveredAt).getTime()) / 3_600_000
  );
  return (
    <span className="bg-green-900 text-green-300 text-xs px-2 py-0.5 rounded font-mono">
      {hrs}h ahead of NVD
    </span>
  );
}
