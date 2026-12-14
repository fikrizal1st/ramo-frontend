import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Chip,
  Button,
  Avatar,
} from "@material-tailwind/react";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { HeartIcon } from "@heroicons/react/24/solid";

function formatLikeCount(comment) {
  const likeCount =
    comment.like_count ?? comment.total_like ?? comment.likes;
  if (likeCount === undefined || likeCount === null || likeCount === "") {
    return "-";
  }

  const count = Number(likeCount);
  return Number.isFinite(count) ? count.toLocaleString("id-ID") : "-";
}

export function CommentList() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const [commentData, setCommentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:8000/api/videos/${videoId}/comments`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setCommentData(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching comments:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [videoId]);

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

  const getCommentHierarchy = () => {
    if (!commentData?.comments) return [];
    
    // API sudah memberikan replies di dalam setiap comment
    // Filter hanya parent comments (yang tidak punya parent_id)
    return commentData.comments.filter(c => !c.parent_id);
  };

  const getPaginatedComments = () => {
    const allComments = getCommentHierarchy();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return allComments.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    return Math.ceil(getCommentHierarchy().length / itemsPerPage);
  };

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <div className="mb-6">
        <Button
          size="sm"
          variant="text"
          className="flex items-center gap-2 font-semibold text-[#1F2A44]"
          style={{ color: "#1F2A44" }}
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon strokeWidth={2} className="h-4 w-4" />
          Back to Monitoring
        </Button>
      </div>

      <Card>
        <CardHeader
          variant="gradient"
          color="yellow"
          className="mb-8 p-6"
          style={{ background: "#FDCE2D" }}
        >
          <div>
            <Typography variant="h6" className="font-bold" style={{ color: "#1F2A44" }}>
              Comments for Video {videoId}
            </Typography>
            {commentData && (
              <Typography variant="small" className="mt-2 font-medium" style={{ color: "#1F2A44" }}>
                Total Comments: {commentData.total_comments}
              </Typography>
            )}
          </div>
        </CardHeader>
        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
          {loading ? (
            <Typography className="p-6 text-center text-blue-gray-600">
              Loading comments...
            </Typography>
          ) : error ? (
            <Typography className="p-6 text-center text-red-600">
              Error: {error}
            </Typography>
          ) : !commentData || commentData.comments.length === 0 ? (
            <Typography className="p-6 text-center text-blue-gray-600">
              No comments found
            </Typography>
          ) : (
            <table className="w-full min-w-[1000px] table-auto">
              <thead>
                <tr>
                  {[
                    "User Name",
                    "Comment",
                    "Sentiment",
                    "Total Like",
                    "AI Answer",
                    "Is Replied",
                    "Created At",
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
                {getPaginatedComments().flatMap((comment) => {
                  const rows = [];
                  
                  // Parent comment row
                  rows.push(
                    <tr key={`parent-${comment.comment_id}`} className="border-b border-blue-gray-50 bg-white">
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={comment.avatar}
                            alt={comment.user_name}
                            size="sm"
                            variant="rounded"
                          />
                          <div>
                            <Typography
                              variant="small"
                              color="blue-gray"
                              className="font-semibold"
                            >
                              {comment.user_name}
                            </Typography>
                            {comment.nickname && (
                              <Typography className="text-xs text-blue-gray-600">
                                ({comment.nickname})
                              </Typography>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-5">
                        <Typography className="text-xs font-normal text-blue-gray-600">
                          {comment.text}
                        </Typography>
                      </td>
                      <td className="py-3 px-5">
                        <Chip
                          variant="gradient"
                          color={getSentimentColor(comment.sentiment.label)}
                          value={comment.sentiment.label}
                          style={getSentimentStyle(comment.sentiment.label)}
                          className="py-0.5 px-2 text-[11px] font-medium w-fit capitalize"
                        />
                      </td>
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-gray-600">
                          <HeartIcon className="h-4 w-4 text-red-500" />
                          <span>{formatLikeCount(comment)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-5">
                        <Typography className="text-xs font-normal text-blue-gray-600">
                          {comment.ai_answer || "-"}
                        </Typography>
                      </td>
                      <td className="py-3 px-5">
                        <Typography className="text-xs font-semibold text-blue-gray-600">
                          {comment.is_replied === 1 ? "yes" : "no"}
                        </Typography>
                      </td>
                      
                      <td className="py-3 px-5">
                        <Typography className="text-xs font-semibold text-blue-gray-600">
                          {formatDate(comment.created_at)}
                        </Typography>
                      </td>
                    </tr>
                  );

                  // Child comment rows
                  if (comment.replies && comment.replies.length > 0) {
                    comment.replies.forEach((reply) => {
                      rows.push(
                        <tr
                          key={`child-${reply.comment_id}`}
                          className="border-b border-[#F3E7A6] bg-[#FFF8DD]"
                        >
                          <td className="py-3 px-5 pl-12">
                            <div className="flex items-center gap-3">
                              <Avatar
                                src={reply.avatar}
                                alt={reply.user_name}
                                size="sm"
                                variant="rounded"
                              />
                              <div>
                                <Typography
                                  variant="small"
                                  color="blue-gray"
                                  className="font-semibold"
                                >
                                  ↳ {reply.user_name}
                                </Typography>
                                {reply.nickname && (
                                  <Typography className="text-xs text-blue-gray-600">
                                    ({reply.nickname})
                                  </Typography>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-5">
                            <Typography className="text-xs font-normal text-blue-gray-600 italic">
                              {reply.text}
                            </Typography>
                          </td>
                          <td className="py-3 px-5">
                            <Chip
                              variant="gradient"
                              color={getSentimentColor(reply.sentiment.label)}
                              value={reply.sentiment.label}
                              style={getSentimentStyle(reply.sentiment.label)}
                              className="py-0.5 px-2 text-[11px] font-medium w-fit capitalize"
                            />
                          </td>
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-gray-600">
                              <HeartIcon className="h-4 w-4 text-red-500" />
                              <span>{formatLikeCount(reply)}</span>
                            </div>
                          </td>
                          <td className="py-3 px-5">
                            <Typography className="text-xs font-normal text-blue-gray-600">
                              {reply.ai_answer || "-"}
                            </Typography>
                          </td>
                          <td className="py-3 px-5">
                            <Typography className="text-xs font-semibold text-blue-gray-600">
                              {reply.is_replied === 1 ? "yes" : "no"}
                            </Typography>
                          </td>
                          
                          <td className="py-3 px-5">
                            <Typography className="text-xs font-semibold text-blue-gray-600">
                              {formatDate(reply.created_at)}
                            </Typography>
                          </td>
                        </tr>
                      );
                    });
                  }

                  return rows;
                })}
              </tbody>
            </table>
          )}
        </CardBody>
        {!loading && !error && commentData && commentData.comments.length > 0 && (
          <div className="flex items-center justify-between border-t border-blue-gray-50 px-6 py-4">
            <Typography variant="small" color="blue-gray" className="font-normal">
              Page {currentPage} of {getTotalPages()} | Showing {getPaginatedComments().length} of {getCommentHierarchy().length} parent comments
            </Typography>
            <div className="flex gap-2">
              <Button
                variant="outlined"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outlined"
                size="sm"
                onClick={() => setCurrentPage(Math.min(getTotalPages(), currentPage + 1))}
                disabled={currentPage === getTotalPages()}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default CommentList;
