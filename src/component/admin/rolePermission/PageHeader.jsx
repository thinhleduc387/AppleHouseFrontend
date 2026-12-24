import React from "react";
import { Shield, Plus } from "lucide-react";

const PageHeader = ({ onCreateRole, t }) => {
  return (
    <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
            <Shield className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              {t("pageTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 mt-1">
              {t("pageSubtitle")}
            </p>
          </div>
        </div>
        <button
          onClick={onCreateRole}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 w-full sm:w-auto text-sm sm:text-base"
        >
          <Plus size={20} />
          {t("createRole")}
        </button>
      </div>
    </div>
  );
};

export default PageHeader;
