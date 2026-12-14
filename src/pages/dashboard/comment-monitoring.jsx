import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Chip,
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
} from "@material-tailwind/react";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import { HeartIcon } from "@heroicons/react/24/solid";

export function CommentMonitoring() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openScrapDialog, setOpenScrapDialog] = useState(false);
  const [videoSearch, setVideoSearch] = useState("");
  const [commentKeywords, setCommentKeywords] = useState("");
  const [maxVideo, setMaxVideo] = useState(2);
  const [maxScroll, setMaxScroll] = useState(5);
  const [scrapLoading, setScrapLoading] = useState(false);
  const [scrapError, setScrapError] = useState(null);
  const [openTrendRadarDialog, setOpenTrendRadarDialog] = useState(false);
  const [trendRadarConfigLoading, setTrendRadarConfigLoading] = useState(false);
  const [trendRadarConfigError, setTrendRadarConfigError] = useState(null);
  const [trendRadarConfig, setTrendRadarConfig] = useState({
    enabled: false,
    cron_expression: "0 */6 * * *",
    update_cron_expression: "0 */1 * * *",
    timezone: "Asia/Jakarta",
    search_terms: "",
    max_videos_per_term: 20,
    scroll_count: 5,
  });
  const [trendRadarLoading, setTrendRadarLoading] = useState(false);
  const [trendRadarMessage, setTrendRadarMessage] = useState(null);
  const [trendRadarError, setTrendRadarError] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const response = await fetch("http://localhost:8000/api/videos");
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setVideos(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching videos:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const getSentimentColor = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case "positive":
        return "yellow";
      case "negative":
        return "orange";
      case "neutral":
        return "gray";
      default:
        return "gray";
    }
  };

  const getSentimentStyle = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case "positive":
        return { backgroundColor: "#FDCE2D", color: "#1F2A44" };
      case "negative":
        return { backgroundColor: "#FF7A00", color: "#FFFFFF" };
      case "neutral":
        return { backgroundColor: "#1F2A44", color: "#FFFFFF" };
      default:
        return { backgroundColor: "#94A3B8", color: "#FFFFFF" };
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleRowClick = (videoId) => {
    navigate(`/dashboard/comment-list/${videoId}`);
  };

  const handleOpenTrendRadarDialog = async () => {
    setOpenTrendRadarDialog(true);
    setTrendRadarConfigLoading(true);
    setTrendRadarConfigError(null);
    setTrendRadarError(null);
    try {
      const response = await fetch(
        "http://localhost:8000/api/trend-radar/config"
      );
      if (!response.ok) {
        throw new Error(
          `Gagal memuat konfigurasi Trend Radar (HTTP ${response.status}).`
        );
      }
      const result = await response.json();
      const config = result.config || result;
      setTrendRadarConfig({
        enabled: Boolean(config.enabled),
        cron_expression: config.cron_expression || "0 */6 * * *",
        update_cron_expression:
          config.update_cron_expression || "0 */1 * * *",
        timezone: config.timezone || "Asia/Jakarta",
        search_terms: Array.isArray(config.search_terms)
          ? config.search_terms.join(", ")
          : config.search_terms || "",
        max_videos_per_term: config.max_videos_per_term ?? 20,
        scroll_count: config.scroll_count ?? 5,
      });
    } catch (err) {
      console.error("Error loading Trend Radar configuration:", err);
      setTrendRadarConfigError(err.message);
    } finally {
      setTrendRadarConfigLoading(false);
    }
  };

  const handleSaveAndRunTrendRadar = async () => {
    const searchTerms = trendRadarConfig.search_terms
      .split(/[,\n]/)
      .map((term) => term.trim())
      .filter(Boolean);
    const maxVideosPerTerm = Number(trendRadarConfig.max_videos_per_term);
    const scrollCount = Number(trendRadarConfig.scroll_count);

    if (!searchTerms.length) {
      setTrendRadarConfigError("Masukkan minimal satu search term.");
      return;
    }
    if (trendRadarConfig.cron_expression.trim().split(/\s+/).length !== 5) {
      setTrendRadarConfigError(
        "Cron discovery harus terdiri dari 5 field."
      );
      return;
    }
    if (
      trendRadarConfig.update_cron_expression.trim().split(/\s+/).length !== 5
    ) {
      setTrendRadarConfigError(
        "Cron update harus terdiri dari 5 field."
      );
      return;
    }
    if (!trendRadarConfig.timezone.trim()) {
      setTrendRadarConfigError("Timezone wajib diisi.");
      return;
    }
    if (
      !Number.isInteger(maxVideosPerTerm) ||
      maxVideosPerTerm < 1 ||
      maxVideosPerTerm > 100
    ) {
      setTrendRadarConfigError("Max videos per term harus antara 1-100.");
      return;
    }
    if (!Number.isInteger(scrollCount) || scrollCount < 1 || scrollCount > 20) {
      setTrendRadarConfigError("Scroll count harus antara 1-20.");
      return;
    }

    setTrendRadarLoading(true);
    setTrendRadarMessage(null);
    setTrendRadarError(null);
    setTrendRadarConfigError(null);
    try {
      const configResponse = await fetch(
        "http://localhost:8000/api/trend-radar/config",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enabled: trendRadarConfig.enabled,
            cron_expression: trendRadarConfig.cron_expression.trim(),
            update_cron_expression:
              trendRadarConfig.update_cron_expression.trim(),
            timezone: trendRadarConfig.timezone.trim(),
            search_terms: searchTerms,
            max_videos_per_term: maxVideosPerTerm,
            scroll_count: scrollCount,
          }),
        }
      );
      if (!configResponse.ok) {
        throw new Error(
          `Gagal menyimpan konfigurasi Trend Radar (HTTP ${configResponse.status}).`
        );
      }

      const runResponse = await fetch(
        "http://localhost:8000/api/trend-radar/run",
        { method: "POST" }
      );
      if (!runResponse.ok) {
        throw new Error(
          `Konfigurasi tersimpan, tetapi Trend Radar gagal dijalankan (HTTP ${runResponse.status}).`
        );
      }
      setTrendRadarMessage(
        "Konfigurasi tersimpan dan Trend Radar masuk antrean."
      );
      setOpenTrendRadarDialog(false);
    } catch (err) {
      console.error("Error saving or starting Trend Radar:", err);
      setTrendRadarConfigError(err.message);
    } finally {
      setTrendRadarLoading(false);
    }
  };

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      {/* Button Scrap Video */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => setOpenScrapDialog(true)}
          style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
          className="font-semibold"
        >
          Scrap Video
        </Button>
        <Button
          variant="outlined"
          onClick={handleOpenTrendRadarDialog}
          loading={trendRadarLoading}
          disabled={trendRadarLoading}
          style={{ borderColor: "#FF7A00", color: "#FF7A00" }}
          className="font-semibold"
        >
          Run Trend Radar
        </Button>
        {trendRadarMessage && (
          <Typography role="status" className="text-sm font-medium text-green-700">
            {trendRadarMessage}
          </Typography>
        )}
        {trendRadarError && (
          <Typography role="alert" className="text-sm font-medium text-red-600">
            {trendRadarError}
          </Typography>
        )}
      </div>
      <Dialog
        open={openTrendRadarDialog}
        handler={(open) => {
          if (!trendRadarLoading) setOpenTrendRadarDialog(open);
        }}
        size="lg"
      >
        <DialogHeader>Konfigurasi Trend Radar</DialogHeader>
        <DialogBody divider className="max-h-[70vh] overflow-y-auto">
          {trendRadarConfigLoading ? (
            <Typography className="py-8 text-center text-blue-gray-600">
              Memuat konfigurasi tersimpan...
            </Typography>
          ) : (
            <div className="flex flex-col gap-5">
              {trendRadarConfigError && (
                <Typography role="alert" className="text-sm text-red-600">
                  {trendRadarConfigError}
                </Typography>
              )}
              <label className="flex items-center gap-3 text-sm font-medium text-[#1F2A44]">
                <input
                  type="checkbox"
                  checked={trendRadarConfig.enabled}
                  onChange={(event) =>
                    setTrendRadarConfig((config) => ({
                      ...config,
                      enabled: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#FF7A00]"
                />
                Aktifkan jadwal scan berkala
              </label>
              <Input
                label="Jadwal discovery - Cron (5 field)"
                value={trendRadarConfig.cron_expression}
                onChange={(event) =>
                  setTrendRadarConfig((config) => ({
                    ...config,
                    cron_expression: event.target.value,
                  }))
                }
                crossOrigin=""
              />
              <Input
                label="Jadwal update video - Cron (5 field)"
                value={trendRadarConfig.update_cron_expression}
                onChange={(event) =>
                  setTrendRadarConfig((config) => ({
                    ...config,
                    update_cron_expression: event.target.value,
                  }))
                }
                crossOrigin=""
              />
              <Typography className="-mt-4 text-xs text-blue-gray-500">
                Discovery mencari video baru; update memperbarui metrik dan
                komentar video yang sudah tersimpan.
              </Typography>
              <Input
                label="Timezone"
                value={trendRadarConfig.timezone}
                onChange={(event) =>
                  setTrendRadarConfig((config) => ({
                    ...config,
                    timezone: event.target.value,
                  }))
                }
                crossOrigin=""
              />
              <div>
                <label
                  htmlFor="trend-radar-search-terms"
                  className="mb-2 block text-sm font-medium text-blue-gray-700"
                >
                  Search terms
                </label>
                <textarea
                  id="trend-radar-search-terms"
                  value={trendRadarConfig.search_terms}
                  onChange={(event) =>
                    setTrendRadarConfig((config) => ({
                      ...config,
                      search_terms: event.target.value,
                    }))
                  }
                  placeholder="baju, sepatu"
                  rows={3}
                  className="w-full rounded-lg border border-blue-gray-200 p-3 text-sm text-blue-gray-800 outline-none focus:border-[#FF7A00]"
                />
                <Typography className="mt-1 text-xs text-blue-gray-500">
                  Pisahkan dengan koma atau baris baru.
                </Typography>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Max videos per term (1-100)"
                  type="number"
                  min={1}
                  max={100}
                  value={trendRadarConfig.max_videos_per_term}
                  onChange={(event) =>
                    setTrendRadarConfig((config) => ({
                      ...config,
                      max_videos_per_term: event.target.value,
                    }))
                  }
                  crossOrigin=""
                />
                <Input
                  label="Scroll count (1-20)"
                  type="number"
                  min={1}
                  max={20}
                  value={trendRadarConfig.scroll_count}
                  onChange={(event) =>
                    setTrendRadarConfig((config) => ({
                      ...config,
                      scroll_count: event.target.value,
                    }))
                  }
                  crossOrigin=""
                />
              </div>
              <Typography className="text-xs text-blue-gray-500">
                Simpan & Jalankan menjalankan discovery dan update sekaligus,
                meskipun jadwal berkala dinonaktifkan.
              </Typography>
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="blue-gray"
            onClick={() => setOpenTrendRadarDialog(false)}
            disabled={trendRadarLoading}
            className="mr-2"
          >
            Batal
          </Button>
          <Button
            onClick={handleSaveAndRunTrendRadar}
            loading={trendRadarLoading}
            disabled={trendRadarConfigLoading || trendRadarLoading}
            style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
          >
            Simpan & Jalankan
          </Button>
        </DialogFooter>
      </Dialog>
      {/* Dialog Popup */}
      <Dialog open={openScrapDialog} handler={setOpenScrapDialog} size="sm">
        <DialogHeader>Start Video Scrapping</DialogHeader>
        <DialogBody divider>
          <div className="flex flex-col gap-6">
            <Input
              label="Topic"
              value={videoSearch}
              onChange={e => setVideoSearch(e.target.value)}
              placeholder=""
              crossOrigin=""
            />
            <Input
              label="Sub Topic"
              value={commentKeywords}
              onChange={e => setCommentKeywords(e.target.value)}
              placeholder=""
              crossOrigin=""
            />
            <Input
              label="Max Video"
              type="number"
              value={maxVideo}
              onChange={e => setMaxVideo(Number(e.target.value))}
              min={1}
              crossOrigin=""
            />
            <Input
              label="Max Scroll"
              type="number"
              value={maxScroll}
              onChange={e => setMaxScroll(Number(e.target.value))}
              min={1}
              crossOrigin=""
            />
            {scrapError && (
              <Typography color="red" className="text-xs">
                {scrapError}
              </Typography>
            )}
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="blue-gray"
            onClick={() => {
              setOpenScrapDialog(false);
              setVideoSearch("");
              setCommentKeywords("");
              setMaxVideo(2);
              setMaxScroll(5);
              setScrapError(null);
            }}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button
            style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
            loading={scrapLoading}
            onClick={async () => {
              setScrapLoading(true);
              setScrapError(null);
              try {
                // Implementasi endpoint baru
                const res = await fetch("http://localhost:8000/api/scrap-search-flow", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    search: videoSearch.split(",").map(s => s.trim()).filter(Boolean),
                    max: maxVideo,
                    output: "data",
                    scroll: maxScroll,
                    keywords: commentKeywords.split(",").map(k => k.trim()).filter(Boolean),
                  }),
                });
                if (!res.ok) throw new Error("Failed to start scrapping");
                setOpenScrapDialog(false);
                setVideoSearch("");
                setCommentKeywords("");
                setMaxVideo(2);
                setMaxScroll(5);
                // Optionally, refresh video list after scraping
                // fetchVideos();
              } catch (err) {
                setScrapError(err.message);
              } finally {
                setScrapLoading(false);
              }
            }}
            disabled={scrapLoading || !videoSearch}
          >
            Start Scrapping
          </Button>
        </DialogFooter>
      </Dialog>
      {/* ...existing code... */}
      <Card>
        <CardHeader
          variant="gradient"
          color="yellow"
          className="mb-8 p-6"
          style={{ background: "#FDCE2D" }}
        >
          <Typography
            variant="h6"
            className="font-bold"
            style={{ color: "#1F2A44" }}
          >
            Video Monitoring
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          {loading ? (
            <Typography className="p-6 text-center text-blue-gray-600">
              Loading data...
            </Typography>
          ) : error ? (
            <Typography className="p-6 text-center text-red-600">
              Error: {error}
            </Typography>
          ) : (
            <table className="w-full min-w-[1000px] table-auto">
              <thead>
                <tr>
                  {[
                    "Video ID",
                    "Video Address",
                    "Topic",
                    "Sub Topic",
                    "Caption",
                    "Total Comments",
                    "Total Like",
                    "Total Filtered Comments",
                    "Sentiment",
                    "Avg Score",
                    "Scraped At",
                  ].map((el) => (
                    <th
                      key={el}
                      className="border-b border-blue-gray-50 py-3 px-5 text-left"
                    >
                      <Typography
                        variant="small"
                        className="text-[11px] font-bold uppercase text-blue-gray-400"
                      >
                        {el}
                      </Typography>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {videos.map((video, key) => {
                  const className = `py-3 px-5 ${
                    key === videos.length - 1
                      ? ""
                      : "border-b border-blue-gray-50"
                  }`;
                  const sentimentStats = video.sentiment_stats || {};
                  const totalLikes =
                    video.total_like ?? video.like_count ?? video.likes;
                  const formattedTotalLikes =
                    totalLikes !== undefined &&
                    totalLikes !== null &&
                    totalLikes !== "" &&
                    Number.isFinite(Number(totalLikes))
                      ? Number(totalLikes).toLocaleString("id-ID")
                      : "-";
                  return (
                    <tr
                      key={video.id}
                      onClick={() => null}
                      className="cursor-pointer hover:bg-[#FFF8DD] transition-colors duration-200"
                    >
                      <td className={className}>
                        {video.video_url ? (
                          <Typography
                            as="a"
                            onClick={()=>handleRowClick(video.video_id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#FF7A00] hover:text-[#D96500] hover:underline truncate max-w-[150px] block"
                          >
                            {video.video_id}
                          </Typography>
                        ) : (
                          <Typography className="text-xs font-semibold text-blue-gray-600 truncate max-w-[150px]">
                            {video.video_id}
                          </Typography>
                        )}
                      </td>
                      <td className={className}>
                        {video.video_url ? (
                          <Typography
                            as="a"
                            href={video.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#FF7A00] hover:text-[#D96500] hover:underline truncate max-w-[180px] block"
                          >
                            {video.video_url}
                          </Typography>
                        ) : (
                          <Typography className="text-xs font-normal text-blue-gray-500">
                            -
                          </Typography>
                        )}
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {video.search || "-"}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {Array.isArray(video.keywords) ? video.keywords.join(", ") : (video.keywords || "-")}
                        </Typography>
                      </td>
                      <td className={`${className} min-w-[220px] max-w-[420px] whitespace-normal`}>
                        <Typography className="whitespace-normal break-words text-xs font-normal text-blue-gray-500">
                          {video.caption ? video.caption : "-"}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography className="text-xs font-semibold text-blue-gray-600">
                          {video.total_comment}
                        </Typography>
                      </td>
                      <td className={className}>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-gray-600">
                          <HeartIcon className="h-4 w-4 text-red-500" />
                          <span>{formattedTotalLikes}</span>
                        </div>
                      </td>
                      <td className={className}>
                        <Typography className="text-xs font-semibold text-blue-gray-600">
                          {video.comment_count}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Chip
                          variant="gradient"
                          color={getSentimentColor(
                            sentimentStats.dominant_sentiment
                          )}
                          value={sentimentStats.dominant_sentiment || "-"}
                          style={getSentimentStyle(
                            sentimentStats.dominant_sentiment
                          )}
                          className="py-0.5 px-2 text-[11px] font-medium w-fit capitalize"
                        />
                      </td>
                      <td className={className}>
                        <Typography className="text-xs font-semibold text-blue-gray-600">
                          {typeof sentimentStats.avg_compound === "number"
                            ? sentimentStats.avg_compound.toFixed(2)
                            : "0.00"}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography className="text-xs font-semibold text-blue-gray-600">
                          {formatDate(video.scraped_at)}
                        </Typography>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
