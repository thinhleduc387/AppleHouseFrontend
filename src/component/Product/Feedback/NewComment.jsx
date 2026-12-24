import React, { useEffect, useState } from "react";
import {
  checkExistCommentofPurchaser,
  checkPurchase,
  createComment,
} from "../../../config/api";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const NewComment = ({ spuId, handleGetListComment, setHaveNewRating }) => {
  const { t } = useTranslation("detailProduct");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const maxLength = 500;

  const [hasPurchased, setHasPurchased] = useState(false);
  const [isCommented, setIsCommented] = useState(false);

  const userId = useSelector((state) => state.account?.user?._id);

  const handleCheckPurchase = async () => {
    const response = await checkPurchase({ userId, spuId });
    setHasPurchased(response.metadata);
  };

  const checkIsCommentedByPurchaser = async () => {
    const response = await checkExistCommentofPurchaser({
      userId,
      productId: spuId,
    });
    setIsCommented(response.metadata);
  };

  const handleRatingChange = (score) => {
    if (!hasPurchased) {
      setShowAlert(true);
      return;
    }
    setRating(score);
  };

  const handleCommentChange = (e) => {
    const input = e.target.value;
    if (input.length <= maxLength) {
      setComment(input);
      setCharacterCount(input.length);
    }
  };

  const handleMouseEnter = async (score) => {
    if (!hasPurchased) return;
    setHoverRating(score);
  };

  const handleMouseLeave = () => {
    setHoverRating(0);
  };

  const handleSubmit = async () => {
    if (!comment.trim()) {
      alert(t("pleaseShareRating"));
      return;
    }

    const newComment = await createComment({
      productId: spuId,
      rating: rating || 0,
      userId,
      content: comment,
    });

    if (newComment && newComment.metadata) {
      await handleGetListComment();
      setHaveNewRating((prev) => !prev);
      toast.success(t("submitRatingSuccess"));
    } else {
      toast.error(t("submitRatingError"));
    }

    // Reset form
    setRating(0);
    setComment("");
    setCharacterCount(0);
  };

  useEffect(() => {
    handleCheckPurchase();
    checkIsCommentedByPurchaser();
  }, [rating]);

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700">
      <div className="space-y-5">
        {/* Rating Section */}
        {hasPurchased && !isCommented && (
          <div className="flex items-center gap-3 pb-5 border-b border-gray-200 dark:border-gray-700">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t("yourRating")}:
            </p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-7 h-7 ${
                    hasPurchased ? "cursor-pointer" : "cursor-not-allowed"
                  } 
                    transform transition-all duration-300 
                    ${
                      rating >= star || hoverRating >= star
                        ? "fill-amber-400 dark:fill-amber-500 scale-110"
                        : "fill-gray-300 dark:fill-gray-600 hover:scale-105"
                    }`}
                  onClick={() => handleRatingChange(star)}
                  onMouseEnter={() => handleMouseEnter(star)}
                  onMouseLeave={handleMouseLeave}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927C9.366 2.017 10.634 2.017 10.951 2.927l1.696 3.432 3.79.553c.669.097.935.92.451 1.391l-2.737 2.664.645 3.766c.116.677-.598 1.213-1.219.891l-3.389-1.781-3.388 1.781c-.62.322-1.335-.214-1.219-.891l.645-3.766-2.737-2.664c-.484-.471-.218-1.294.451-1.391l3.79-.553 1.696-3.432z" />
                </svg>
              ))}
            </div>
            {rating > 0 && (
              <span className="text-sm font-medium text-amber-600 dark:text-amber-400 ml-2">
                ({rating}/5)
              </span>
            )}
          </div>
        )}

        {/* Comment Input */}
        <div className="space-y-3">
          <label
            htmlFor="comment"
            className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
            </svg>
            {t("shareYourRating")}
          </label>
          <div className="relative">
            <textarea
              id="comment"
              rows="4"
              value={comment}
              onChange={handleCommentChange}
              placeholder={t("placeholderComment")}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 resize-none transition-all duration-200"
            />
            <div className="absolute bottom-3 right-3 text-xs font-medium text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-900 px-2 py-1 rounded">
              {characterCount}/{maxLength}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={handleSubmit}
            disabled={!comment.trim()}
            className="px-6 py-2.5 text-sm font-semibold rounded-lg shadow-md transform hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white hover:shadow-lg focus:ring-blue-500 dark:focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            {t("submitRating")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewComment;
