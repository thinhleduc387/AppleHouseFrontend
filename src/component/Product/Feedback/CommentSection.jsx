import { useEffect, useState } from "react";
import NewComment from "./NewComment";
import { createComment, getListCommentBySpuId } from "../../../config/api";
import { useSelector } from "react-redux";
import CommentItem from "./CommentItem";
import Pagination from "../../Pagiantion";

const ITEMS_PER_PAGE = 7;

const CommentSection = ({ productId, setHaveNewRating }) => {
  const [comments, setComments] = useState([]);
  console.log("🚀 ~ CommentSection ~ comments:", comments);
  const userId = useSelector((state) => state.account?.user?._id);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const handleSendNewComment = async (comment) => {
    const newComment = await createComment({
      productId,
      userId,
      content: comment,
    });
    if (newComment && newComment.metadata) {
      await handleGetListComment();
    } else {
      throw new Error("Không thể tạo bình luận");
    }
  };

  const handleGetListComment = async () => {
    const response = await getListCommentBySpuId({
      productId,
      page: currentPage,
      limit: ITEMS_PER_PAGE,
    });
    if (response.status === 200) {
      setComments(response.metadata.comments);
      setTotalPages(response.metadata.pagination.totalPages);
    }
  };

  useEffect(() => {
    handleGetListComment();
  }, []);

  useEffect(() => {
    handleGetListComment();
  }, [currentPage]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          Bình luận ({comments.length})
        </h3>
      </div>

      {/* New Comment Form */}
      <div>
        <NewComment
          onSend={handleSendNewComment}
          spuId={productId}
          handleGetListComment={handleGetListComment}
          setHaveNewRating={setHaveNewRating}
        />
      </div>

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length > 0 ? (
          <>
            {comments.map((comment) => (
              <CommentItem key={comment._id} comment={comment} />
            ))}
            {totalPages > 1 && (
              <div className="pt-4">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
            <svg
              className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <p className="mt-4 text-sm font-medium text-gray-500 dark:text-gray-400">
              Chưa có bình luận nào
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Hãy là người đầu tiên bình luận về sản phẩm này
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
