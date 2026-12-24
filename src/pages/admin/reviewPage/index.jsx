import { useEffect, useState } from "react";
import CustomersInfobox from "../../../component/admin/CustomersInfobox";
import ReviewsScore from "../../../component/admin/ReviewScore";
import { FaUserAlt } from "react-icons/fa";
import ReviewModal from "../../../component/admin/review/ReviewModal";
import ReviewList from "../../../component/admin/review/ReviewList";
import PageHeader from "../../../layout/adminLayout/PageHeader";
import RatingDistribution from "../../../component/admin/review/RatingDistribution";
import {
  createComment,
  getListCommentByAdmin,
  getStatistisReview,
} from "../../../config/api";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import ViewDetailsModal from "../../../component/admin/review/ViewDetailsModal";
import Pagination from "../../../component/Pagiantion";
import { useTranslation } from "react-i18next";

const ITEMS_PER_PAGE = 7;

const ReviewPage = () => {
  const [ratingDistribution, setRatingDistribution] = useState([]);
  const { t } = useTranslation("review");

  const userId = useSelector((state) => state.account?.user?._id);
  const [reviews, setReviews] = useState(null);
  const [sort, setSort] = useState("recent");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedReviews, setSelectedReviews] = useState([]);
  const [isReplyPopupOpen, setIsReplyPopupOpen] = useState(false);
  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isReplyAllPopupOpen, setIsReplyAllPopupOpen] = useState(false);
  const [replyAllMessage, setReplyAllMessage] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [isLoadingReply, setIsLoadingReply] = useState(false);
  const [statisticReview, setStatisticReview] = useState();

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleDropdown = (id) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const openReplyPopup = (review) => {
    setSelectedReview(review);
    setIsReplyPopupOpen(true);
  };

  const closeReplyPopup = () => {
    setIsReplyPopupOpen(false);
    setSelectedReview(null);
    setReplyMessage("");
  };

  const openViewDetailsPopup = (review, productData) => {
    setSelectedReview(review);
    setIsViewDetailsOpen(true);
  };

  const closeViewDetailsPopup = () => {
    setIsViewDetailsOpen(false);
    setSelectedReview(null);
  };

  const openReplyAllPopup = () => {
    setIsReplyAllPopupOpen(true);
  };

  const closeReplyAllPopup = () => {
    setIsReplyAllPopupOpen(false);
    setReplyAllMessage("");
  };

  const handleSelectReview = (id) => {
    setSelectedReviews((prev) =>
      prev.includes(id)
        ? prev.filter((reviewId) => reviewId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedReviews.length === reviews.length) {
      setSelectedReviews([]);
    } else {
      setSelectedReviews(reviews.map((review) => review._id));
    }
  };

  const handleReplyAll = async () => {
    if (!replyAllMessage.trim()) {
      toast.error(t("replyEmpty"));
      return;
    }

    try {
      const selectedReviewDetails = reviews.filter((review) =>
        selectedReviews.includes(review._id)
      );

      await Promise.all(
        selectedReviewDetails.map(async (selectedReview) => {
          await createComment({
            productId: selectedReview.comment_productId,
            userId: userId,
            content: replyAllMessage,
            parentCommentId: selectedReview._id,
          });
        })
      );

      closeReplyAllPopup();
      setSelectedReviews([]);
      toast.success(t("replyAllSuccess"));
    } catch (error) {
      console.error("Error creating comments:", error);
      toast.error(t("replyAllError"));
    }
  };

  const handleReply = async () => {
    if (replyMessage.trim()) {
      setIsLoadingReply(true);
      const response = await createComment({
        productId: selectedReview.comment_productId,
        userId: userId,
        content: replyMessage,
        parentCommentId: selectedReview._id,
      });

      if (response && response.metadata) {
        toast.success(t("replySuccess"));
      } else {
        toast.error(t("replyError"));
      }
      closeReplyPopup();
      setIsLoadingReply(false);
    } else {
      toast.error(t("replyEmpty"));
    }
  };

  const handleAction = async (action, review) => {
    setOpenDropdownId(null);
    switch (action) {
      case "reply":
        openReplyPopup(review);
        break;
      case "view":
        openViewDetailsPopup(review);

        break;
      default:
        break;
    }
  };

  useEffect(() => {
    const getListReview = async () => {
      setLoading(true);
      const response = await getListCommentByAdmin({
        sort,
        limit: ITEMS_PER_PAGE,
        page: currentPage,
      });

      if (response && response.metadata) {
        const { pagination, reviews } = response.metadata;
        setReviews(reviews);
        setTotalPages(pagination.totalPages);
        setLoading(false);
      }
    };

    getListReview();
  }, [sort, currentPage]);

  useEffect(() => {
    const getStatisticReview = async () => {
      setLoading(true);
      const response = await getStatistisReview();

      if (response && response.metadata) {
        setStatisticReview(response.metadata);
        const { ratingDistribution, totalRatedReview } = response.metadata;

        const distributionArray = [5, 4, 3, 2, 1].map((star) => {
          const count = ratingDistribution[star] || 0;
          const percentage =
            totalRatedReview > 0
              ? parseFloat(((count / totalRatedReview) * 100).toFixed(1))
              : 0;

          return { stars: star, percentage };
        });
        console.log(
          "🚀 ~ distributionArray ~ distributionArray:",
          distributionArray
        );

        setRatingDistribution(distributionArray);
      }
    };

    getStatisticReview();
  }, []);

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[70vh]">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 font-medium">
            {t("loading")}
          </p>
        </div>
      ) : (
        <div className="p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
            <div className="lg:col-span-2 theme-card border theme-border rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
              <ReviewsScore
                score={statisticReview?.averageRating}
                label={t("averageScore")}
              />
            </div>
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
              <div className="theme-card border theme-border rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
                <CustomersInfobox
                  label={t("statsTotal")}
                  count={statisticReview?.totalRatedReview}
                  color="green"
                  icon={FaUserAlt}
                />
              </div>
              <div className="theme-card border theme-border rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
                <CustomersInfobox
                  label={t("statsNew")}
                  count={statisticReview?.newRatingPercentage}
                  suffix="%"
                  iconClass="user-plus-solid"
                  icon={FaUserAlt}
                />
              </div>
              <div className="theme-card border theme-border rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300">
                <CustomersInfobox
                  label={t("statsRegular")}
                  count={statisticReview?.regularRatingPercentage}
                  suffix="%"
                  color="red"
                  iconClass="user-group-crown-solid"
                  icon={FaUserAlt}
                />
              </div>
            </div>
            <RatingDistribution distribution={ratingDistribution} />
          </div>

          {reviews && (
            <ReviewList
              reviews={reviews}
              selectedReviews={selectedReviews}
              onSelectReview={handleSelectReview}
              onSelectAll={handleSelectAll}
              onReplyAll={openReplyAllPopup}
              onOpenPopup={openReplyPopup}
              onToggleDropdown={toggleDropdown}
              onAction={handleAction}
              openDropdownId={openDropdownId}
              setSort={setSort}
              sort={sort}
              loading={loading}
              t={t}
            />
          )}
        </div>
      )}

      <ReviewModal
        isOpen={isReplyPopupOpen}
        onClose={closeReplyPopup}
        selectedReview={selectedReview}
        replyMessage={replyMessage}
        onReplyChange={setReplyMessage}
        onSendReply={handleReply}
        isReplyAll={false}
        isLoadingReply={isLoadingReply}
        t={t}
      />

      <ReviewModal
        isOpen={isReplyAllPopupOpen}
        onClose={closeReplyAllPopup}
        replyMessage={replyAllMessage}
        onReplyChange={setReplyAllMessage}
        onSendReply={handleReplyAll}
        isReplyAll={true}
        selectedCount={selectedReviews.length}
        t={t}
      />

      <ViewDetailsModal
        isOpen={isViewDetailsOpen}
        onClose={closeViewDetailsPopup}
        selectedReview={selectedReview}
        t={t}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default ReviewPage;
