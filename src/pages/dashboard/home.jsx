import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Chart from "react-apexcharts";
import { Card, CardBody, Typography } from "@material-tailwind/react";
import { apiFetch, API_URL } from "@/utils/api";
import { useAuth } from "@/context/auth";
import {
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  FilmIcon,
  HeartIcon,
  UserGroupIcon,
} from "@heroicons/react/24/solid";

const numberFormat = new Intl.NumberFormat("id-ID");
const palette = {
  yellow: "#FDCE2D",
  orange: "#FF7A00",
  navy: "#1F2A44",
  muted: "#94A3B8",
};

function MetricCard({ title, value, caption, icon: Icon, accent }) {
  return (
    <Card className="border border-blue-gray-100 shadow-sm">
      <CardBody className="flex items-center justify-between gap-4 p-5">
        <div>
          <Typography className="text-sm font-medium text-blue-gray-500">
            {title}
          </Typography>
          <Typography variant="h4" className="mt-1 font-bold text-[#1F2A44]">
            {value}
          </Typography>
          <Typography className="mt-1 text-xs text-blue-gray-500">
            {caption}
          </Typography>
        </div>
        <div
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl"
          style={{ backgroundColor: accent, color: palette.navy }}
        >
          <Icon className="h-6 w-6" />
        </div>
      </CardBody>
    </Card>
  );
}

function ChartCard({ title, description, action, children }) {
  return (
    <Card className="border border-blue-gray-100 shadow-sm">
      <CardBody className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Typography variant="h6" className="font-bold text-[#1F2A44]">
              {title}
            </Typography>
            <Typography className="mb-4 text-sm text-blue-gray-500">
              {description}
            </Typography>
          </div>
          {action}
        </div>
        {children}
      </CardBody>
    </Card>
  );
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getDateLabel(value) {
  if (!value) return "-";
  const dateValue =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00`
      : value;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function getSentimentStyle(sentiment) {
  switch (sentiment?.toLowerCase()) {
    case "positive":
      return { backgroundColor: palette.yellow, color: palette.navy };
    case "negative":
      return { backgroundColor: palette.orange, color: "#FFFFFF" };
    case "neutral":
      return { backgroundColor: palette.navy, color: "#FFFFFF" };
    default:
      return { backgroundColor: palette.muted, color: "#FFFFFF" };
  }
}

export function Home() {
  const [dashboardData, setDashboardData] = useState(null);
  const [days, setDays] = useState(30);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const navigate = useNavigate();
  const { token, logout } = useAuth();

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchDashboard = async () => {
      setDashboardLoading(true);
      setDashboardError(null);
      try {
        const response = await apiFetch(
          `/dashboard?days=${days}`,
          { signal: controller.signal },
          token
        );
        if (response.status === 401) {
          logout();
          throw new Error("Sesi Anda berakhir. Silakan masuk kembali.");
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (
          !data ||
          !data.summary ||
          !Array.isArray(data.comment_trend) ||
          !data.sentiment_distribution ||
          !Array.isArray(data.top_topics) ||
          !Array.isArray(data.top_likes) ||
          !Array.isArray(data.recent_videos)
        ) {
          throw new Error("Format data dashboard tidak valid.");
        }
        if (!cancelled) {
          setDashboardData(data);
          setDashboardError(null);
        }
      } catch (error) {
        if (!cancelled && error.name !== "AbortError") {
          console.error("Error fetching dashboard data:", error);
          setDashboardError(error.message);
        }
      } finally {
        if (!cancelled) setDashboardLoading(false);
      }
    };

    fetchDashboard();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [days, logout, token]);

  useEffect(() => {
    let cancelled = false;

    const fetchUsers = async () => {
      try {
        const response = await fetch(`${API_URL}/users-bot`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Format data akun tidak valid.");
        }
        if (!cancelled) {
          setUsers(data);
          setUsersError(null);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching dashboard users:", error);
          setUsersError(error.message);
        }
      } finally {
        if (!cancelled) setUsersLoading(false);
      }
    };

    fetchUsers();
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = dashboardData?.summary || {};
  const commentTrend = dashboardData?.comment_trend || [];
  const sentimentDistribution = dashboardData?.sentiment_distribution || {};
  const topTopics = dashboardData?.top_topics || [];
  const topLikes = dashboardData?.top_likes || [];
  const recentVideos = dashboardData?.recent_videos || [];
  const topLikedTopics = useMemo(() => {
    const likesByTopic = new Map();
    topLikes.forEach((video) => {
      const topic = String(video.topic || "").trim();
      const likes = video.total_like;
      if (!topic || likes === null || likes === undefined || likes === "") return;
      const totalLikes = Number(likes);
      if (!Number.isFinite(totalLikes)) return;
      likesByTopic.set(topic, (likesByTopic.get(topic) || 0) + totalLikes);
    });

    return [...likesByTopic.entries()]
      .map(([topic, totalLikes]) => ({ topic, totalLikes }))
      .sort((a, b) => b.totalLikes - a.totalLikes)
      .slice(0, 5);
  }, [topLikes]);
  const sentimentSeries = [
    toNumber(sentimentDistribution.positive?.count),
    toNumber(sentimentDistribution.neutral?.count),
    toNumber(sentimentDistribution.negative?.count),
  ];

  const activeUsers = users.filter(
    (user) => user.status?.toLowerCase() === "active"
  ).length;
  const connectedUsers = users.filter(
    (user) => user.connection_status?.toLowerCase() === "connected"
  ).length;

  const trendOptions = {
    chart: { toolbar: { show: false }, fontFamily: "Albert Sans, sans-serif" },
    colors: [palette.orange],
    dataLabels: { enabled: false },
    plotOptions: { bar: { borderRadius: 4, columnWidth: "45%" } },
    xaxis: {
      categories: commentTrend.map((item) => getDateLabel(item.date)),
      labels: { style: { colors: "#64748B" } },
    },
    yaxis: { min: 0, labels: { style: { colors: "#64748B" } } },
    grid: { borderColor: "#E2E8F0" },
    tooltip: {
      y: { formatter: (value) => `${numberFormat.format(value)} komentar` },
    },
  };

  const sentimentOptions = {
    chart: { fontFamily: "Albert Sans, sans-serif" },
    labels: ["Positif", "Netral", "Negatif"],
    colors: [palette.yellow, palette.navy, palette.orange],
    legend: { position: "bottom", fontSize: "13px" },
    dataLabels: { enabled: false },
    stroke: { width: 0 },
    plotOptions: { pie: { donut: { size: "68%" } } },
    tooltip: {
      y: { formatter: (value) => `${numberFormat.format(value)} komentar` },
    },
  };

  const topicOptions = {
    chart: { toolbar: { show: false }, fontFamily: "Albert Sans, sans-serif" },
    colors: [palette.yellow],
    plotOptions: {
      bar: { horizontal: true, borderRadius: 4, barHeight: "55%" },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: topTopics.map((topic) => topic.topic),
      labels: { style: { colors: "#64748B" } },
    },
    yaxis: { labels: { style: { colors: palette.navy } } },
    grid: { borderColor: "#E2E8F0" },
    tooltip: {
      y: { formatter: (value) => `${numberFormat.format(value)} komentar` },
    },
  };

  const topicLikesOptions = {
    ...topicOptions,
    colors: [palette.orange],
    xaxis: {
      ...topicOptions.xaxis,
      categories: topLikedTopics.map((topic) => topic.topic),
    },
    tooltip: {
      y: { formatter: (value) => `${numberFormat.format(value)} likes` },
    },
  };

  const daysSelector = (
    <select
      aria-label="Rentang tren komentar"
      value={days}
      onChange={(event) => setDays(Number(event.target.value))}
      className="rounded-lg border border-blue-gray-200 bg-white px-2 py-1.5 text-sm text-[#1F2A44] outline-none focus:border-[#FF7A00]"
    >
      {[7, 30, 90, 365].map((option) => (
        <option key={option} value={option}>
          {option} hari
        </option>
      ))}
    </select>
  );
  return (
    <div className="mt-8 space-y-6 pb-8">
      {dashboardError && (
        <Card className="border border-red-200">
          <CardBody>
            <Typography className="font-semibold text-red-600">
              Gagal memuat data dashboard: {dashboardError}
            </Typography>
          </CardBody>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Video Dipantau"
          value={
            dashboardLoading
              ? "…"
              : numberFormat.format(toNumber(summary.total_videos))
          }
          caption="Total video yang sudah di-scrape"
          icon={FilmIcon}
          accent={palette.yellow}
        />
        <MetricCard
          title="Total Komentar"
          value={
            dashboardLoading
              ? "…"
              : numberFormat.format(toNumber(summary.total_comments))
          }
          caption="Komentar pada seluruh video"
          icon={ChatBubbleLeftRightIcon}
          accent="#FFE8C7"
        />
        <MetricCard
          title="Komentar Terfilter"
          value={
            dashboardLoading
              ? "…"
              : numberFormat.format(toNumber(summary.filtered_comments))
          }
          caption="Komentar yang masuk analisis"
          icon={CheckCircleIcon}
          accent="#E8EDF5"
        />
        <MetricCard
          title="Sentimen Positif"
          value={
            dashboardLoading
              ? "…"
              : `${toNumber(summary.positive_percentage).toFixed(1)}%`
          }
          caption={
            dashboardLoading
              ? "Menghitung sentimen"
              : `${toNumber(summary.negative_percentage).toFixed(1)}% sentimen negatif`
          }
          icon={ExclamationTriangleIcon}
          accent="#FFE0CC"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Tren Komentar"
          description={`Jumlah komentar dalam ${days} hari terakhir`}
          action={daysSelector}
        >
          {dashboardLoading ? (
            <Typography className="grid h-[280px] place-items-center text-sm text-blue-gray-500">
              Memuat data…
            </Typography>
          ) : commentTrend.length ? (
            <Chart
              type="bar"
              height={280}
              options={trendOptions}
              series={[
                {
                  name: "Komentar",
                  data: commentTrend.map((item) =>
                    toNumber(item.comment_count)
                  ),
                },
              ]}
            />
          ) : (
            <Typography className="grid h-[280px] place-items-center text-sm text-blue-gray-500">
              Belum ada data tren komentar.
            </Typography>
          )}
        </ChartCard>

        <ChartCard
          title="Distribusi Sentimen"
          description="Proporsi sentimen dari komentar yang dianalisis"
        >
          {dashboardLoading ? (
            <Typography className="grid h-[280px] place-items-center text-sm text-blue-gray-500">
              Memuat data…
            </Typography>
          ) : sentimentSeries.some((value) => value > 0) ? (
            <Chart
              type="donut"
              height={280}
              options={sentimentOptions}
              series={sentimentSeries}
            />
          ) : (
            <Typography className="grid h-[280px] place-items-center text-sm text-blue-gray-500">
              Belum ada data sentimen.
            </Typography>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Topik Teratas"
          description="Topik populer dari jumlah komentar dan video dengan likes tertinggi"
        >
          <div>
            <Typography className="mb-2 text-sm font-semibold text-[#1F2A44]">
              Topik berdasarkan jumlah komentar
            </Typography>
            {dashboardLoading ? (
              <Typography className="grid h-[220px] place-items-center text-sm text-blue-gray-500">
                Memuat data…
              </Typography>
            ) : topTopics.length ? (
              <Chart
                type="bar"
                height={220}
                options={topicOptions}
                series={[
                  {
                    name: "Komentar",
                    data: topTopics.map((topic) =>
                      toNumber(topic.comment_count)
                    ),
                  },
                ]}
              />
            ) : (
              <Typography className="grid h-[220px] place-items-center text-sm text-blue-gray-500">
                Belum ada data komentar per topik.
              </Typography>
            )}
          </div>
          <div className="mt-4 border-t border-blue-gray-50 pt-4">
            <Typography className="mb-2 text-sm font-semibold text-[#1F2A44]">
              Topik berdasarkan total likes
            </Typography>
            {dashboardLoading ? (
              <Typography className="grid h-[220px] place-items-center text-sm text-blue-gray-500">
                Memuat data likes…
              </Typography>
            ) : topLikedTopics.length ? (
              <Chart
                type="bar"
                height={220}
                options={topicLikesOptions}
                series={[
                  {
                    name: "Total Likes",
                    data: topLikedTopics.map((topic) => topic.totalLikes),
                  },
                ]}
              />
            ) : (
              <Typography className="grid h-[220px] place-items-center text-sm text-blue-gray-500">
                Belum ada data video likes per topik.
              </Typography>
            )}
          </div>
        </ChartCard>

        <Card className="border border-blue-gray-100 shadow-sm xl:col-span-2">
          <CardBody className="p-5">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <Typography variant="h6" className="font-bold text-[#1F2A44]">
                  Video Terbaru
                </Typography>
                <Typography className="text-sm text-blue-gray-500">
                  10 video terakhir yang di-scrape
                </Typography>
              </div>
              <button
                type="button"
                onClick={() => navigate("/dashboard/comment-monitoring")}
                className="text-sm font-semibold text-[#FF7A00] hover:underline"
              >
                Lihat semua
              </button>
            </div>

            {dashboardLoading ? (
              <Typography className="py-8 text-center text-blue-gray-500">
                Memuat video…
              </Typography>
            ) : recentVideos.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-blue-gray-50">
                      <th className="py-3 pr-4 text-xs font-bold uppercase text-blue-gray-400">
                        Topik
                      </th>
                      <th className="py-3 pr-4 text-xs font-bold uppercase text-blue-gray-400">
                        Video URL
                      </th>
                      <th className="py-3 pr-4 text-xs font-bold uppercase text-blue-gray-400">
                        Komentar
                      </th>
                      <th className="py-3 pr-4 text-xs font-bold uppercase text-blue-gray-400">
                        Total Likes
                      </th>
                      <th className="py-3 pr-4 text-xs font-bold uppercase text-blue-gray-400">
                        Sentimen
                      </th>
                      <th className="py-3 text-xs font-bold uppercase text-blue-gray-400">
                        Scraped
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentVideos.map((video) => (
                      <tr
                        key={video.video_id}
                        className="border-b border-blue-gray-50 last:border-0"
                      >
                        <td className="max-w-[200px] py-3 pr-4">
                          <button
                            type="button"
                            onClick={() =>
                              video.video_id &&
                              navigate(
                                `/dashboard/comment-list/${video.video_id}`
                              )
                            }
                            className="block truncate text-left text-sm font-semibold text-[#1F2A44] hover:text-[#FF7A00]"
                          >
                            {video.topic || video.video_id}
                          </button>
                        </td>
                        <td className="max-w-[280px] py-3 pr-4">
                          {video.video_url || video.video_id ? (
                            <a
                              href={
                                video.video_url ||
                                `https://www.tiktok.com/@/video/${video.video_id}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="break-all text-xs font-medium text-[#FF7A00] hover:underline"
                            >
                              {video.video_url ||
                                `https://www.tiktok.com/@/video/${video.video_id}`}
                            </a>
                          ) : (
                            <span className="text-sm text-blue-gray-400">-</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-sm text-blue-gray-600">
                          {numberFormat.format(toNumber(video.comment_count))}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1.5 whitespace-nowrap text-sm text-blue-gray-600">
                            <HeartIcon className="h-4 w-4 text-red-500" />
                            <span>
                              {video.total_like === null ||
                              video.total_like === undefined
                                ? "-"
                                : numberFormat.format(
                                    toNumber(video.total_like)
                                  )}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className="rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
                            style={getSentimentStyle(video.sentiment)}
                          >
                            {video.sentiment || "N/A"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 text-sm text-blue-gray-500">
                          {formatDate(video.scraped_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Typography className="py-8 text-center text-blue-gray-500">
                Belum ada video yang dipantau.
              </Typography>
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="border border-blue-gray-100 shadow-sm">
        <CardBody className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#E8EDF5] text-[#1F2A44]">
              <UserGroupIcon className="h-6 w-6" />
            </div>
            <div>
              <Typography variant="h6" className="font-bold text-[#1F2A44]">
                Akun Bot
              </Typography>
              <Typography className="text-sm text-blue-gray-500">
                Status akun yang terdaftar
              </Typography>
            </div>
          </div>
          {usersError ? (
            <Typography className="text-sm font-medium text-red-600">
              Gagal memuat akun: {usersError}
            </Typography>
          ) : usersLoading ? (
            <Typography className="text-sm text-blue-gray-500">
              Memuat akun…
            </Typography>
          ) : (
            <div className="flex flex-wrap gap-6">
              <div>
                <Typography className="text-xs text-blue-gray-500">
                  Aktif
                </Typography>
                <Typography variant="h6" className="font-bold text-[#1F2A44]">
                  {activeUsers} / {users.length}
                </Typography>
              </div>
              <div>
                <Typography className="text-xs text-blue-gray-500">
                  Terhubung
                </Typography>
                <Typography variant="h6" className="font-bold text-[#1F2A44]">
                  {connectedUsers}
                </Typography>
              </div>
              <button
                type="button"
                onClick={() => navigate("/dashboard/users")}
                className="self-center text-sm font-semibold text-[#FF7A00] hover:underline"
              >
                Kelola akun
              </button>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default Home;
