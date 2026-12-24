import React from "react";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

const AccessDenied = () => {
  const { t } = useTranslation("common");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 transition-colors duration-300">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-800 p-8 text-center">
        <div className="flex justify-center mb-6">
          <AlertCircle className="h-16 w-16 text-red-500 dark:text-red-400" />
        </div>

        <h1 className="text-6xl font-bold text-red-500 dark:text-red-400 mb-4">
          403
        </h1>

        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
          {t("accessDeniedTitle")}
        </h2>

        <p className="text-gray-600 dark:text-gray-300 mb-8">
          {t("accessDeniedMessage")}
        </p>

        <div className="flex justify-center">
          <button
            onClick={() => (window.location.href = "/")}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-md transition-colors duration-200 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {t("backHome")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
