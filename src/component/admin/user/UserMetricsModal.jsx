import React from "react";
import { useTranslation } from "react-i18next";
import Loading from "../../Loading";
import { formatVND } from "../../../utils/format";

const UserMetricsModal = ({ user, metrics, loading, error, onClose }) => {
  const { t } = useTranslation("userManagement");
  const year = metrics?.year || new Date().getFullYear();
  const hasMetrics = metrics && !error && !loading;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="theme-card border theme-border p-6 rounded-lg shadow-lg w-96">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t("userMetricsTitle", { name: user?.usr_name || "" })}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {t("userMetricsYear", { year })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
            aria-label={t("cancel")}
          >
            X
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-6">
            <Loading />
          </div>
        ) : error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : !hasMetrics ? (
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {t("userMetricsEmpty")}
          </p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {t("orderCount")}
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {metrics?.order_count ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {t("totalSpent")}
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {formatVND(metrics?.total_spent ?? 0)}
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-end mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-700"
          >
            {t("cancel")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserMetricsModal;
