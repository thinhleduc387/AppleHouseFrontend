import React from "react";
import { Search } from "lucide-react";

const SearchFilterBar = ({
  searchQuery,
  setSearchQuery,
  filterBy,
  setFilterBy,
  totalRoles,
  activeRoles,
  filteredCount,
  showClearButton,
  onClearFilters,
  t,
}) => {
  return (
    <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-5">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 w-full lg:w-auto">
          <button
            onClick={() => setFilterBy("all")}
            className={`flex-1 sm:flex-none px-4 py-3 rounded-xl font-medium transition-all text-sm ${
              filterBy === "all"
                ? "bg-blue-500 text-white shadow-md"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {t("filter.all", { count: totalRoles })}
          </button>
          <button
            onClick={() => setFilterBy("hasPermissions")}
            className={`flex-1 sm:flex-none px-4 py-3 rounded-xl font-medium transition-all text-sm ${
              filterBy === "hasPermissions"
                ? "bg-green-500 text-white shadow-md"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {t("filter.active", { count: activeRoles })}
          </button>
          <button
            onClick={() => setFilterBy("noPermissions")}
            className={`flex-1 sm:flex-none px-4 py-3 rounded-xl font-medium transition-all text-sm ${
              filterBy === "noPermissions"
                ? "bg-orange-500 text-white shadow-md"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {t("filter.empty", { count: totalRoles - activeRoles })}
          </button>
        </div>
      </div>

      {/* Results count */}
      {(searchQuery || filterBy !== "all") && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
            {t("filter.showing", {
              shown: filteredCount,
              total: totalRoles,
            })}
          </p>
          {showClearButton && (
            <button
              onClick={onClearFilters}
              className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              {t("filter.clear")}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchFilterBar;
