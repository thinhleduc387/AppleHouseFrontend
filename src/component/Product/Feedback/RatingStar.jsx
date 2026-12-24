import React, { useEffect, useState } from "react";
import { checkPurchase, createComment, ratingCount } from "../../../config/api";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

const RatingStar = ({ spuId = null, numberOfRating, haveNewRating }) => {
  const { t } = useTranslation("detailProduct");
  const [hasPurchased, setHasPurchased] = useState(false);
  const [ratingPercentages, setRatingPercentages] = useState([]);
  const userId = useSelector((state) => state.account?.user?._id);

  const handleCheckPurchase = async () => {
    const response = await checkPurchase({ userId, spuId });
    setHasPurchased(response.metadata);
  };

  useEffect(() => {
    handleCheckPurchase();
    getRatingPercentages(spuId);
  }, []);

  useEffect(() => {
    handleCheckPurchase();
    getRatingPercentages(spuId);
  }, [haveNewRating]);

  const getRatingPercentages = async (productId) => {
    const response = await ratingCount({ productId });
    const ratingCounts = fillMissingScores(response.metadata);

    const totalReviews = ratingCounts.reduce(
      (total, rating) => total + rating.count,
      0
    );

    const ratingPercentages = ratingCounts.map((rating) => ({
      score: rating._id,
      percent:
        totalReviews !== 0 ? `${(rating.count / totalReviews) * 100}%` : 0,
    }));

    setRatingPercentages(ratingPercentages);
  };

  const fillMissingScores = (ratingCounts) => {
    const allPossibleScores = [1, 2, 3, 4, 5];
    const filledRatingCounts = allPossibleScores.map((score) => {
      const rating = ratingCounts.find((r) => r._id === score);
      if (!rating) {
        return { _id: score, count: 0 };
      }
      return rating;
    });

    return filledRatingCounts;
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-md p-6 w-full mx-auto border border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {t("ratings")}
        </h3>
        {!hasPurchased && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-1.5">
            <span className="text-xs text-amber-700 dark:text-amber-400 font-medium flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              {t("onlyPurchasedCanRate")}
            </span>
          </div>
        )}
      </div>

      {/* Main Content - 2 Columns Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column - Average Rating Display */}
        <div className="md:col-span-1 flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-amber-100 dark:border-amber-800">
          <div className="text-5xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {ratingPercentages.reduce((acc, rating) => {
              const percentage = parseFloat(rating.percent) || 0;
              return acc + (rating.score * percentage) / 100;
            }, 0).toFixed(1)}
          </div>
          <div className="flex mb-2">
            {[1, 2, 3, 4, 5].map((star) => {
              const avgRating = ratingPercentages.reduce((acc, rating) => {
                const percentage = parseFloat(rating.percent) || 0;
                return acc + (rating.score * percentage) / 100;
              }, 0);
              
              return (
                <svg
                  key={star}
                  className={`w-5 h-5 ${
                    star <= Math.round(avgRating)
                      ? "fill-amber-400 dark:fill-amber-500"
                      : "fill-gray-300 dark:fill-gray-600"
                  }`}
                  viewBox="0 0 14 13"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M7 0L9.4687 3.60213L13.6574 4.83688L10.9944 8.29787L11.1145 12.6631L7 11.2L2.8855 12.6631L3.00556 8.29787L0.342604 4.83688L4.5313 3.60213L7 0Z" />
                </svg>
              );
            })}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
            {numberOfRating} đánh giá
          </div>
        </div>

        {/* Right Column - Rating Breakdown */}
        <div className="md:col-span-2 space-y-3">
          {ratingPercentages.slice().reverse().map((ratingData, index) => {
            const actualScore = 5 - index;
            const percentage = parseFloat(ratingData.percent) || 0;
            
            return (
              <div className="flex items-center gap-3 group" key={actualScore}>
                {/* Star Score */}
                <div className="flex items-center gap-1.5 min-w-[55px]">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {actualScore}
                  </span>
                  <svg
                    className="w-4 h-4 fill-amber-400 dark:fill-amber-500"
                    viewBox="0 0 14 13"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M7 0L9.4687 3.60213L13.6574 4.83688L10.9944 8.29787L11.1145 12.6631L7 11.2L2.8855 12.6631L3.00556 8.29787L0.342604 4.83688L4.5313 3.60213L7 0Z" />
                  </svg>
                </div>

                {/* Progress Bar */}
                <div className="flex-1 relative">
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-500 dark:from-amber-500 dark:to-amber-600 rounded-full transition-all duration-700 ease-out group-hover:from-amber-500 group-hover:to-orange-500"
                      style={{ width: ratingData.percent }}
                    ></div>
                  </div>
                </div>

                {/* Percentage */}
                <div className="min-w-[45px] text-right">
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RatingStar;
