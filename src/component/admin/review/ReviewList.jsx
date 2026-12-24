import React, { useEffect, useRef, useState } from "react";
import { MoreVertical, Star } from "lucide-react";
import i18n from "i18next";
import useMediaQuery from "../../../utils/useMediaQuery";

const ReviewList = ({
  reviews,
  selectedReviews,
  onSelectReview,
  onSelectAll,
  onReplyAll,
  onOpenPopup,
  onToggleDropdown,
  onAction,
  openDropdownId,
  setSort,
  sort,
  loading, // Already passed from parent
  t,
}) => {
  const tt = t || ((key, opts) => (opts && opts.count ? `${key} ${opts.count}` : key));
  const isMobile = useMediaQuery("(max-width: 1023px)");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef(null);

  const sortOptions = [
    { value: "recent", label: tt("sortRecent") },
    { value: "oldest", label: tt("sortOldest") },
    { value: "highest", label: tt("sortHighest") },
    { value: "lowest", label: tt("sortLowest") },
  ];

  useEffect(() => {
    if (!isSortOpen) return;
    const handleClickOutside = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [isSortOpen]);

  useEffect(() => {
    if (!isMobile) {
      setIsSortOpen(false);
    }
  }, [isMobile]);

  return (
    <div className="theme-card rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 border theme-border">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between p-4 sm:p-6 border-b theme-border">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-100 sm:max-w-[60%]">
          {tt("latestReviews")}
        </h2>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto sm:ml-auto">
          <div className="relative w-full sm:w-auto sm:min-w-[160px]" ref={sortRef}>
            {isMobile ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsSortOpen((prev) => !prev)}
                  className="flex items-center justify-between w-full px-4 py-2 border theme-border rounded-xl text-sm text-gray-600 dark:text-gray-200 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {sortOptions.find((option) => option.value === sort)?.label ||
                    tt("sortRecent")}
                  <span className="text-base leading-none">▾</span>
                </button>
                {isSortOpen && (
                  <div className="absolute z-50 mt-1 w-full rounded-xl border theme-border bg-white dark:bg-gray-900 shadow-lg overflow-hidden">
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setSort(option.value);
                          setIsSortOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 ${
                          sort === option.value
                            ? "text-blue-600 dark:text-blue-300 font-semibold"
                            : "text-gray-700 dark:text-gray-200"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <select
                className="w-full sm:w-auto sm:min-w-[160px] px-4 py-2 border theme-border rounded-xl text-sm text-gray-600 dark:text-gray-200 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => setSort(e.target.value.toLowerCase())}
                value={sort}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input
              type="checkbox"
              checked={
                selectedReviews.length === reviews.length && reviews.length > 0
              }
              onChange={onSelectAll}
              className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300">
              {tt("selectAll")}
            </span>
          </div>
          {selectedReviews.length > 0 && (
            <button
              onClick={onReplyAll}
              className="w-full sm:w-auto sm:min-w-[160px] px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors duration-200 text-sm font-medium"
            >
              {tt("replyAllCount", { count: selectedReviews.length })}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <ReviewItem
                key={review._id}
                review={review}
                isSelected={selectedReviews.includes(review._id)}
                onSelect={() => onSelectReview(review._id)}
                onOpenPopup={onOpenPopup}
                onToggleDropdown={onToggleDropdown}
                onAction={onAction}
                isDropdownOpen={openDropdownId === review._id}
                t={tt}
              />
            ))
          ) : (
            <div className="p-6 text-center text-gray-500 dark:text-gray-400">
              {tt("noReviews")}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ReviewItem = ({
  review,
  isSelected,
  onSelect,
  onOpenPopup,
  onToggleDropdown,
  onAction,
  isDropdownOpen,
  t,
}) => {
  const { comment_content, comment_userId } = review;
  const { usr_avatar, usr_email, usr_name } = comment_userId;
  return (
    <div className="p-4 sm:p-6 hover:bg-gray-50/50 dark:hover:bg-gray-800 transition-colors duration-200">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Review content structure remains the same */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap sm:flex-nowrap min-w-0">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onSelect}
            className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
          />
          <img
            src={usr_avatar}
            alt={usr_name}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full ring-2 ring-gray-100 dark:ring-gray-700"
          />
          <div className="min-w-0">
            <h3 className="font-medium text-gray-800 dark:text-gray-100 leading-tight">
              {usr_name}
            </h3>
            <p className="text-xs sm:text-sm text-blue-500 hover:text-blue-600 truncate max-w-[180px] sm:max-w-none">
              {usr_email}
            </p>
          </div>
        </div>

        {/* Comment section */}
        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-start gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 sm:px-4 py-3 min-w-0">
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-200 line-clamp-2 sm:line-clamp-1 break-words min-w-0">
              {comment_content}
            </p>
            <button
              onClick={() => onOpenPopup(review)}
              className="text-blue-500 hover:text-blue-600 transition-colors duration-200"
            ></button>
          </div>
        </div>

        {/* Rating and actions */}
        <ReviewActions
          review={review}
          onToggleDropdown={onToggleDropdown}
          onAction={onAction}
          isDropdownOpen={isDropdownOpen}
          t={t}
        />
      </div>
    </div>
  );
};

const ReviewActions = ({
  review,
  onToggleDropdown,
  onAction,
  isDropdownOpen,
  t,
}) => {
  const tt = t || ((key) => key);
  const { comment_rating, createdAt } = review;
  const locale = i18n.language || undefined;
  const createdDate = new Date(createdAt);
  const date = createdDate.toLocaleDateString(locale);
  const time = createdDate.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex w-full flex-wrap items-center gap-3 sm:gap-4 lg:w-auto lg:gap-6">
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-3 h-3 sm:w-4 sm:h-4 ${
              i < comment_rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-200"
            }`}
          />
        ))}
      </div>

      <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 text-left sm:text-right">
        <div>{date}</div>
        <div>
          {tt("dateAt")} {time}
        </div>
      </div>

      <div className="relative ml-auto lg:ml-0">
        <button
          onClick={() => onToggleDropdown(review._id)}
          className="p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
        >
          <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
        </button>
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 z-10 overflow-hidden">
            <button
              onClick={() => onAction("reply", review)}
              className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
            >
              {tt("reply")}
            </button>

            <button
              onClick={() => onAction("view", review)}
              className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200"
            >
              {tt("viewDetails")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewList;
