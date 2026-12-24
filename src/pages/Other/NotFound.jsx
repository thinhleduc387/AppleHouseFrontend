import React from "react";
import { SearchX, Home } from "lucide-react";
import { useTranslation } from "react-i18next";

const NotFound = () => {
  const { t } = useTranslation("common");

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 flex items-center justify-center p-4 transition-colors duration-300">
      <div className="max-w-lg w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-800 p-8 text-center">
        {/* Icon Section */}
        <div className="relative mb-8">
          <div className="flex justify-center">
            <SearchX className="h-24 w-24 text-gray-400 dark:text-gray-300" />
          </div>
          <h1 className="text-8xl font-bold text-gray-300 dark:text-gray-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            404
          </h1>
        </div>

        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">
          {t("notFoundTitle")}
        </h2>

        <div className="space-y-4 mb-8">
          <p className="text-gray-600 dark:text-gray-300">
            {t("notFoundLead")}
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {t("notFoundHint")}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button
            onClick={() => (window.location.href = "/")}
            className="flex items-center justify-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <Home className="h-5 w-5" />
            <span>{t("backHome")}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
