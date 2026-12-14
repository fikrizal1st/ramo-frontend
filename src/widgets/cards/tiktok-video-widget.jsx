import { useEffect, useMemo, useState } from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";

const API_URL = "http://localhost:8000/api";
const compactNumber = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function getVideoId(videoId, videoUrl) {
  if (/^\d+$/.test(String(videoId || ""))) return String(videoId);
  const match = videoUrl?.match(/\/video\/(\d+)/);
  return match?.[1] || null;
}

function getCreatorUsername(videoUrl) {
  return videoUrl?.match(/\/@([^/?]+)/)?.[1] || "";
}

function getHashtags(caption) {
  return [...new Set((caption?.match(/#[^\s#]+/g) || []).map((tag) => tag.slice(1)))];
}

function formatMetric(value) {
  if (value === null || value === undefined || value === "") return "-";
  const parsed = Number(value);
  return Number.isFinite(parsed) ? compactNumber.format(parsed) : "-";
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-semibold text-[#1F2A44]">{formatMetric(value)}</p>
    </div>
  );
}

export function TikTokVideoWidget({ videoId }) {
  const [video, setVideo] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const loadVideoData = async () => {
      setLoading(true);
      setErrors([]);

      const [videoResult, snapshotResult] = await Promise.allSettled([
        fetch(`${API_URL}/videos`, { signal: controller.signal }).then(
          async (response) => {
            if (!response.ok) throw new Error(`Video metadata HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) {
              throw new Error("Format metadata video tidak valid.");
            }
            return data.find(
              (item) => String(item.video_id) === String(videoId)
            ) || null;
          }
        ),
        fetch(`${API_URL}/trend-radar?hours=720&limit=100`, {
          signal: controller.signal,
        }).then(async (response) => {
          if (!response.ok) throw new Error(`Metrik video HTTP ${response.status}`);
          const data = await response.json();
          if (!data || !Array.isArray(data.items)) {
            throw new Error("Format metrik Trend Radar tidak valid.");
          }
          return (
            data.items
              .filter((item) => String(item.video_id) === String(videoId))
              .sort(
                (a, b) =>
                  new Date(b.captured_at || 0) - new Date(a.captured_at || 0)
              )[0] || null
          );
        }),
      ]);

      if (!cancelled) {
        const nextErrors = [];
        if (videoResult.status === "fulfilled") {
          setVideo(videoResult.value);
        } else if (videoResult.reason.name !== "AbortError") {
          console.error("Error loading video metadata:", videoResult.reason);
          nextErrors.push("Metadata video tidak berhasil dimuat.");
        }

        if (snapshotResult.status === "fulfilled") {
          setSnapshot(snapshotResult.value);
        } else if (snapshotResult.reason.name !== "AbortError") {
          console.error("Error loading video metrics:", snapshotResult.reason);
          nextErrors.push("Metrik publik video tidak berhasil dimuat.");
        }

        setErrors(nextErrors);
        setLoading(false);
      }
    };

    loadVideoData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [videoId]);

  const videoUrl = video?.video_url || snapshot?.video_url || "";
  const embedVideoId = getVideoId(videoId, videoUrl);
  const caption = video?.caption || snapshot?.caption || "";
  const creatorUsername =
    video?.creator_username || snapshot?.creator_username || getCreatorUsername(videoUrl);
  const hashtags = useMemo(
    () => video?.hashtags || getHashtags(caption),
    [caption, video?.hashtags]
  );
  const metrics = {
    views: snapshot?.metrics?.view_count ?? video?.view_count ?? null,
    likes:
      snapshot?.metrics?.like_count ??
      video?.total_like ??
      video?.like_count ??
      null,
    comments:
      snapshot?.metrics?.comment_count ??
      video?.total_comment ??
      video?.comment_count ??
      null,
    shares: snapshot?.metrics?.share_count ?? video?.share_count ?? null,
  };

  const viewsDelta = snapshot?.deltas?.views;
  const views = Number(metrics.views);
  const delta = Number(viewsDelta);
  const baselineViews = views - delta;
  const growthPercent =
    viewsDelta !== null &&
    viewsDelta !== undefined &&
    Number.isFinite(views) &&
    Number.isFinite(delta) &&
    baselineViews > 0
      ? (delta / baselineViews) * 100
      : null;

  return (
    <Card className="overflow-hidden border border-blue-gray-100 shadow-sm">
      <CardBody className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(220px,280px)_1fr]">
          <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-xl bg-black">
            {embedVideoId ? (
              <iframe
                title={`TikTok video ${embedVideoId}${creatorUsername ? ` by ${creatorUsername}` : ""}`}
                src={`https://www.tiktok.com/player/v1/${embedVideoId}`}
                className="aspect-[9/16] w-full"
                loading="lazy"
                allow="fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div className="flex aspect-[9/16] items-center justify-center p-4 text-center text-white">
                Video ID tidak valid
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <Typography className="text-sm text-blue-gray-500">
                {creatorUsername ? `@${creatorUsername}` : "TikTok video"}
                {video?.search && ` · ${video.search}`}
              </Typography>
              <Typography className="mt-1 whitespace-pre-wrap break-words font-semibold text-[#1F2A44]">
                {caption || "Caption tidak tersedia."}
              </Typography>
            </div>

            {errors.map((message) => (
              <Typography key={message} role="alert" className="text-xs text-amber-700">
                {message}
              </Typography>
            ))}

            {loading ? (
              <Typography className="text-sm text-blue-gray-500">
                Memuat metrik video…
              </Typography>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Metric label="Views" value={metrics.views} />
                <Metric label="Likes" value={metrics.likes} />
                <Metric label="Comments" value={metrics.comments} />
                <Metric label="Shares" value={metrics.shares} />
              </div>
            )}

            {snapshot?.trend_score !== null &&
              snapshot?.trend_score !== undefined && (
                <div className="rounded-lg bg-[#FFF8DD] p-3">
                  <p className="text-sm text-blue-gray-500">Trend Score</p>
                  <p className="text-2xl font-bold text-[#1F2A44]">
                    {formatMetric(snapshot.trend_score)}
                  </p>
                  {growthPercent !== null && (
                    <p
                      className={`text-sm ${
                        growthPercent >= 0 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {growthPercent > 0 ? "+" : ""}
                      {growthPercent.toFixed(1)}% pertumbuhan views
                    </p>
                  )}
                </div>
              )}

            {hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#FFF8DD] px-2.5 py-1 text-xs font-medium text-[#1F2A44]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto rounded-lg border border-[#FF7A00] px-3 py-2 text-center text-sm font-semibold text-[#FF7A00] hover:bg-[#FFF8DD]"
              >
                Buka video asli di TikTok ↗
              </a>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default TikTokVideoWidget;
