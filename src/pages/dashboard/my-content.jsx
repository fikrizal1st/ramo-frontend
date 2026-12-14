import { useEffect, useState } from "react";
import {
  ArrowTrendingUpIcon,
  ClipboardDocumentIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { Button, Card, CardBody, Typography } from "@material-tailwind/react";

const API_URL = "http://localhost:8000/api";
const compactNumber = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatMetric(value) {
  if (value === null || value === undefined || value === "") return "-";
  const parsed = Number(value);
  return Number.isFinite(parsed) ? compactNumber.format(parsed) : "-";
}

function getViewsDelta(item) {
  const value = item.deltas?.views;
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function makeVideoPrompt(item) {
  const caption = item.caption?.trim() || item.search_term || "konten yang sedang trending";
  const hashtags = [...new Set(caption.match(/#[^\s#]+/g) || [])].join(" ");
  const creator = item.creator_username ? `@${item.creator_username}` : "";
  const views = formatMetric(item.metrics?.view_count);
  const likes = formatMetric(item.metrics?.like_count);
  const comments = formatMetric(item.metrics?.comment_count);

  return [
    `Buat video pendek vertikal 9:16 berdurasi 20-30 detik yang terinspirasi dari tren: "${caption}".`,
    creator ? `Konteks kreator: ${creator}.` : "",
    hashtags ? `Topik dan hashtag relevan: ${hashtags}.` : "",
    `Video referensi memiliki ${views} views, ${likes} likes, dan ${comments} komentar. Gunakan insight engagement ini untuk membuat hook yang kuat dalam 2 detik pertama.`,
    "Kembangkan ide orisinal, jangan menyalin video referensi. Buat alur singkat dengan visual dinamis, teks overlay yang mudah dibaca, musik yang sesuai, dan penutup berupa ajakan berinteraksi. Hasilkan naskah, arahan visual per adegan, dan caption dalam bahasa Indonesia.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function MyContent() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [prompts, setPrompts] = useState({});
  const [copiedVideoId, setCopiedVideoId] = useState(null);
  const [copyError, setCopyError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function loadTrendingContent() {
      try {
        const response = await fetch(
          `${API_URL}/trend-radar?hours=24&limit=100`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!data || !Array.isArray(data.items)) {
          throw new Error("Format data Trend Radar tidak valid.");
        }

        const topItems = [...data.items]
          .sort((a, b) => {
            const deltaA = getViewsDelta(a);
            const deltaB = getViewsDelta(b);
            if (deltaA === null && deltaB === null) {
              return Number(b.metrics?.view_count || 0) - Number(a.metrics?.view_count || 0);
            }
            if (deltaA === null) return 1;
            if (deltaB === null) return -1;
            return deltaB - deltaA;
          })
          .slice(0, 5);

        if (!cancelled) {
          setItems(topItems);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled && loadError.name !== "AbortError") {
          console.error("Error fetching My Content trends:", loadError);
          setError(loadError.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTrendingContent();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  function generatePrompt(item) {
    setPrompts((current) => ({
      ...current,
      [item.video_id]: makeVideoPrompt(item),
    }));
    setCopiedVideoId(null);
    setCopyError(null);
  }

  async function copyPrompt(videoId, prompt) {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedVideoId(videoId);
      setCopyError(null);
    } catch (error) {
      console.error("Error copying video prompt:", error);
      setCopiedVideoId(null);
      setCopyError("Prompt tidak dapat disalin. Silakan salin teks prompt secara manual.");
    }
  }

  return (
    <div className="mt-8 space-y-6 pb-8">
      <div>
        <Typography variant="h5" className="font-bold text-[#1F2A44]">
          My Content
        </Typography>
        <Typography className="mt-1 text-sm text-blue-gray-500">
          Temukan 5 konten paling trending dan ubah insight-nya menjadi prompt video AI.
        </Typography>
      </div>

      {error && (
        <Card className="border border-red-200">
          <CardBody>
            <Typography role="alert" className="font-semibold text-red-600">
              Gagal memuat konten trending: {error}
            </Typography>
          </CardBody>
        </Card>
      )}

      {loading ? (
        <Card className="border border-blue-gray-100 shadow-sm">
          <CardBody>
            <Typography className="py-8 text-center text-blue-gray-500">
              Memuat konten trending…
            </Typography>
          </CardBody>
        </Card>
      ) : items.length ? (
        <div className="grid gap-4">
          {items.map((item, index) => {
            const prompt = prompts[item.video_id];
            const viewsDelta = getViewsDelta(item);
            const title = item.caption || item.search_term || item.video_id || "Konten trending";

            return (
              <Card
                key={`${item.video_id}-${item.captured_at || index}`}
                className="border border-blue-gray-100 shadow-sm"
              >
                <CardBody className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF4CC] font-bold text-[#1F2A44]">
                        {index + 1}
                      </div>
                      <div className="min-w-0">
                        {item.video_url ? (
                          <a
                            href={item.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-words font-semibold text-[#1F2A44] hover:text-[#FF7A00]"
                          >
                            {title}
                          </a>
                        ) : (
                          <Typography className="break-words font-semibold text-[#1F2A44]">
                            {title}
                          </Typography>
                        )}
                        <Typography className="mt-1 text-xs text-blue-gray-500">
                          {item.search_term ? `Topik: ${item.search_term} · ` : ""}
                          Video ID: {item.video_id || "-"}
                        </Typography>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="flex shrink-0 items-center justify-center gap-2 bg-[#1F2A44] text-white"
                      onClick={() => generatePrompt(item)}
                    >
                      <SparklesIcon className="h-4 w-4" />
                      Buat prompt video
                    </Button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <span className="rounded-lg bg-gray-50 px-3 py-2 text-[#1F2A44]">
                      Views: <strong>{formatMetric(item.metrics?.view_count)}</strong>
                    </span>
                    <span className="rounded-lg bg-gray-50 px-3 py-2 text-[#1F2A44]">
                      Likes: <strong>{formatMetric(item.metrics?.like_count)}</strong>
                    </span>
                    <span className="rounded-lg bg-gray-50 px-3 py-2 text-[#1F2A44]">
                      Komentar: <strong>{formatMetric(item.metrics?.comment_count)}</strong>
                    </span>
                    {viewsDelta !== null && (
                      <span className="flex items-center gap-1 rounded-lg bg-green-50 px-3 py-2 text-green-700">
                        <ArrowTrendingUpIcon className="h-4 w-4" />
                        +{formatMetric(viewsDelta)} views
                      </span>
                    )}
                  </div>

                  {prompt && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-[#FFFCF0] p-4">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <Typography className="font-semibold text-[#1F2A44]">
                          Prompt video AI
                        </Typography>
                        <Button
                          variant="text"
                          size="sm"
                          className="flex items-center gap-2 px-2 text-[#FF7A00]"
                          onClick={() => copyPrompt(item.video_id, prompt)}
                        >
                          <ClipboardDocumentIcon className="h-4 w-4" />
                          {copiedVideoId === item.video_id ? "Tersalin" : "Salin prompt"}
                        </Button>
                      </div>
                      <Typography className="whitespace-pre-wrap text-sm leading-6 text-blue-gray-700">
                        {prompt}
                      </Typography>
                      {copyError && (
                        <Typography role="alert" className="mt-2 text-xs text-red-600">
                          {copyError}
                        </Typography>
                      )}
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      ) : !error ? (
        <Card className="border border-blue-gray-100 shadow-sm">
          <CardBody>
            <Typography className="py-8 text-center text-blue-gray-500">
              Belum ada data trending. Jalankan Trend Radar terlebih dahulu.
            </Typography>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

export default MyContent;
