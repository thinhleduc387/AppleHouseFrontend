import React from "react";
import { useTranslation } from "react-i18next";

const RatingDistribution = ({ distribution }) => {
  const { t } = useTranslation("review");
  return (
    <div className="lg:col-span-4 theme-card border theme-border rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 p-4 sm:p-6">
      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4 sm:mb-6">
        {t("distributionTitle")}
      </h2>
      <div className="space-y-3 sm:space-y-4">
        {distribution.map(({ stars, percentage }) => (
          <div key={stars} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className="w-14 sm:w-16 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200">
              {t("stars", { count: stars })}
            </div>
            <div className="flex-1 h-2 sm:h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-yellow-400 rounded-full transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="w-10 sm:w-12 text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-300">
              {t("percentage", { value: percentage })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RatingDistribution;
