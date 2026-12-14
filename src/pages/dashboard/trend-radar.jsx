import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardBody, Typography } from "@material-tailwind/react";

const API_URL = "http://localhost:8000/api";
const numberFormat = new Intl.NumberFormat("id-ID");

function formatMetric(value) {
  if (value === null || value === undefined || value === "") return "-";
  const parsed = Number(value);
  return Number.isFinite(parsed) ? numberFormat.format(parsed) : "-";
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function getViewsDelta(item) {
  const delta = item.deltas?.views;
  if (delta === null || delta === undefined || delta === "") return null;
  const parsed = Number(delta);
  return Number.isFinite(parsed) ? parsed : null;
}

function TrendMetric({ value, delta, showDelta = true }) {
  const parsedDelta = Number(delta);
  const hasDelta =
    delta !== null &&
    delta !== undefined &&
    delta !== "" &&
    Number.isFinite(parsedDelta);

  return (
    <div className="whitespace-nowrap">
      <div className="text-sm font-semibold text-[#1F2A44]">
        {formatMetric(value)}
      </div>
      {showDelta && (
        <div
          className={`text-xs ${
            !hasDelta
              ? "text-blue-gray-400"
              : parsedDelta > 0
              ? "text-green-600"
              : parsedDelta < 0
              ? "text-red-500"
              : "text-blue-gray-500"
          }`}
        >
          {hasDelta
            ? `${parsedDelta > 0 ? "+" : ""}${numberFormat.format(parsedDelta)}`
            : "Belum ada baseline"}
        </div>
      )}
    </div>
  );
}

function getRunStatusStyle(status) {
  switch (status?.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-700";
    case "partial":
      return "bg-amber-100 text-amber-800";
    case "failed":
      return "bg-red-100 text-red-700";
    case "running":
      return "bg-blue-gray-100 text-blue-gray-700";
    default:
      return "bg-blue-gray-100 text-blue-gray-700";
  }
}

export function TrendRadar() {
  const [hours, setHours] = useState(1);
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState(null);
  const [runs, setRuns] = useState([]);
  const [runsLoading, setRunsLoading] = useState(true);
  const [runsError, setRunsError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchTrendRadar = async () => {
      setItemsLoading(true);
      setItemsError(null);
      try {
        const response = await fetch(
          `${API_URL}/trend-radar?hours=${hours}&limit=20`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!data || !Array.isArray(data.items)) {
          throw new Error("Format data Trend Radar tidak valid.");
        }
        if (!cancelled) {
          setItems(data.items);
          setItemsError(null);
        }
      } catch (error) {
        if (!cancelled && error.name !== "AbortError") {
          console.error("Error fetching Trend Radar data:", error);
          setItemsError(error.message);
        }
      } finally {
        if (!cancelled) setItemsLoading(false);
      }
    };

    fetchTrendRadar();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [hours]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchRuns = async () => {
      try {
        const response = await fetch(`${API_URL}/trend-radar/runs?limit=20`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const result = Array.isArray(data)
          ? data
          : data.runs || data.value || data.items;
        if (!Array.isArray(result)) {
          throw new Error("Format riwayat Trend Radar tidak valid.");
        }
        if (!cancelled) {
          setRuns(result);
          setRunsError(null);
        }
      } catch (error) {
        if (!cancelled && error.name !== "AbortError") {
          console.error("Error fetching Trend Radar runs:", error);
          setRunsError(error.message);
        }
      } finally {
        if (!cancelled) setRunsLoading(false);
      }
    };

    fetchRuns();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const sortedItems = [...items].sort((a, b) => {
    const deltaA = getViewsDelta(a);
    const deltaB = getViewsDelta(b);
    if (deltaA === null && deltaB === null) return 0;
    if (deltaA === null) return 1;
    if (deltaB === null) return -1;
    return deltaB - deltaA;
  });

  return (
    <div className="mt-8 space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <Typography variant="h5" className="font-bold text-[#1F2A44]">
            Trend Radar
          </Typography>
          <Typography className="text-sm text-blue-gray-500">
            Pantau metrik publik video dan perubahan terhadap snapshot sebelumnya.
          </Typography>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Rentang perbandingan Trend Radar"
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
            className="w-fit rounded-lg border border-blue-gray-200 bg-white px-3 py-2 text-sm text-[#1F2A44] outline-none focus:border-[#FF7A00]"
          >
            {[1, 6, 24, 72, 168, 720].map((option) => (
              <option key={option} value={option}>
                Bandingkan: {option >= 168 ? `${option / 24} hari` : `${option} jam`}
              </option>
            ))}
          </select>
          <Link
            to="/dashboard/comment-monitoring"
            className="text-sm font-semibold text-[#FF7A00] hover:underline"
          >
            Konfigurasi & jalankan
          </Link>
        </div>
      </div>

      {itemsError && (
        <Card className="border border-red-200">
          <CardBody>
            <Typography className="font-semibold text-red-600">
              Gagal memuat Trend Radar: {itemsError}
            </Typography>
          </CardBody>
        </Card>
      )}

      <Card className="border border-blue-gray-100 shadow-sm">
        <CardBody className="p-5">
          <Typography variant="h6" className="mb-1 font-bold text-[#1F2A44]">
            Video Trending
          </Typography>
          <Typography className="mb-4 text-sm text-blue-gray-500">
            Diurutkan berdasarkan kenaikan views tertinggi. Delta dibanding
            baseline {hours} jam; video tanpa baseline berada di bawah.
          </Typography>

          {itemsLoading ? (
            <Typography className="py-8 text-center text-blue-gray-500">
              Memuat data Trend Radar…
            </Typography>
          ) : sortedItems.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left">
                <thead>
                  <tr className="border-b border-blue-gray-50">
                    {[
                      "Search",
                      "Video",
                      "Views",
                      "Likes",
                      "Comments",
                      "Shares",
                      "Saves",
                      "Snapshot",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="py-3 pr-4 text-xs font-bold uppercase text-blue-gray-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedItems.map((item) => (
                    <tr
                      key={`${item.video_id}-${item.search_term}-${item.captured_at}`}
                      className="border-b border-blue-gray-50 last:border-0"
                    >
                      <td className="whitespace-nowrap py-3 pr-4 text-sm font-semibold text-[#1F2A44]">
                        {item.search_term || "-"}
                      </td>
                      <td className="max-w-[260px] py-3 pr-4">
                        {item.video_url ? (
                          <a
                            href={item.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block break-words text-sm font-semibold text-[#FF7A00] hover:underline"
                          >
                            {item.caption || item.video_id || "Buka video"}
                          </a>
                        ) : (
                          <Typography className="break-words text-sm font-semibold text-[#1F2A44]">
                            {item.caption || item.video_id || "-"}
                          </Typography>
                        )}
                        <div className="break-all text-xs text-blue-gray-400">
                          {item.video_id}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <TrendMetric
                          value={item.metrics?.view_count}
                          delta={item.deltas?.views}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <TrendMetric
                          value={item.metrics?.like_count}
                          delta={item.deltas?.likes}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <TrendMetric
                          value={item.metrics?.comment_count}
                          delta={item.deltas?.comments}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <TrendMetric
                          value={item.metrics?.share_count}
                          delta={item.deltas?.shares}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <TrendMetric
                          value={item.metrics?.save_count}
                          showDelta={false}
                        />
                      </td>
                      <td className="whitespace-nowrap py-3 text-xs text-blue-gray-500">
                        {formatDateTime(item.captured_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Typography className="py-8 text-center text-blue-gray-500">
              Belum ada snapshot pada rentang ini. Jalankan Trend Radar beberapa
              kali agar perubahan metrik dapat dibandingkan.
            </Typography>
          )}
        </CardBody>
      </Card>

      <Card className="border border-blue-gray-100 shadow-sm">
        <CardBody className="p-5">
          <Typography variant="h6" className="mb-1 font-bold text-[#1F2A44]">
            Riwayat Scan
          </Typography>
          <Typography className="mb-3 text-sm text-blue-gray-500">
            Status dan hasil pemindaian terbaru
          </Typography>
          {runsError ? (
            <Typography className="py-4 text-sm font-medium text-red-600">
              Gagal memuat riwayat: {runsError}
            </Typography>
          ) : runsLoading ? (
            <Typography className="py-4 text-sm text-blue-gray-500">
              Memuat riwayat…
            </Typography>
          ) : runs.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {runs.map((run) => (
                <div
                  key={run.id}
                  className="rounded-xl border border-blue-gray-50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Typography className="font-semibold text-[#1F2A44]">
                        {run.search_term || "Trend Radar"}
                      </Typography>
                      <Typography className="text-xs text-blue-gray-500">
                        {formatDateTime(run.started_at)}
                      </Typography>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-[11px] font-semibold capitalize ${getRunStatusStyle(run.status)}`}
                    >
                      {run.status || "unknown"}
                    </span>
                  </div>
                  <Typography className="mt-2 text-xs text-blue-gray-600">
                    {run.videos_found ?? 0} video · {run.snapshots_saved ?? 0}{" "}
                    snapshot · {run.comments_processed ?? 0} komentar
                  </Typography>
                  {run.error_message && (
                    <Typography className="mt-1 break-words text-xs text-red-600">
                      {run.error_message}
                    </Typography>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Typography className="py-4 text-sm text-blue-gray-500">
              Belum ada riwayat scan.
            </Typography>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default TrendRadar;
