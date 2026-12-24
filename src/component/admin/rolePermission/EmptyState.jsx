import React from "react";
import { Shield, Search, Plus } from "lucide-react";

const EmptyState = ({ type, onCreateRole, onClearFilters, t }) => {
  if (type === "no-roles") {
    return (
      <div className="text-center py-12 sm:py-16 px-4">
        <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 mb-4">
          <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          {t("empty.noRolesTitle")}
        </h3>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-300 mb-6">
          {t("empty.noRolesDesc")}
        </p>
        <button
          onClick={onCreateRole}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 w-full sm:w-auto text-sm"
        >
          <Plus size={20} />
          {t("empty.createFirst")}
        </button>
      </div>
    );
  }

  if (type === "no-results") {
    return (
      <div className="text-center py-12 sm:py-16 px-4">
        <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gray-100 mb-4">
          <Search className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          {t("empty.noResultsTitle")}
        </h3>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-300 mb-4">
          {t("empty.noResultsDesc")}
        </p>
        <button
          onClick={onClearFilters}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          {t("filter.clear")}
        </button>
      </div>
    );
  }

  return null;
};

export default EmptyState;
