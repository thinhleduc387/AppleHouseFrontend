import React from "react";
import {
  ChevronRight,
  ChevronDown,
  Shield,
  Lock,
  Eye,
  Trash2,
} from "lucide-react";

const RoleCard = ({ role, isSelected, onToggle, onDelete, children, t }) => {
  const permissionLabel =
    role.grants.length === 1
      ? t("roleCard.permission", { count: role.grants.length })
      : t("roleCard.permissions", { count: role.grants.length });

  return (
    <div
      className={`rounded-xl overflow-hidden transition-all duration-200 ${
        isSelected
          ? "theme-card shadow-lg ring-2 ring-blue-500"
          : "bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 hover:shadow-md border theme-border"
      }`}
    >
      <div
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-4 sm:p-5 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
          <div
            className={`p-2 sm:p-2.5 rounded-xl transition-all duration-200 ${
              isSelected
                ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md"
                : "bg-white dark:bg-gray-800 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {isSelected ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </div>

          <div className="p-2.5 sm:p-3 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl shadow-md">
            <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-gray-100 truncate">
                {role.name}
              </h3>
              {role.grants.length === 0 && (
                <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-200 text-xs font-semibold rounded-full">
                  {t("roleCard.noPermissions")}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2 sm:line-clamp-1">
              {role.description || t("roleCard.descFallback")}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                  role.grants.length > 0
                    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                }`}
              >
                <Lock size={12} />
                {permissionLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="p-2.5 sm:p-3 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-xl text-blue-600 dark:text-blue-300 hover:text-blue-700 transition-all duration-200 group"
            title={t("roleCard.view")}
          >
            <Eye
              size={18}
              className="group-hover:scale-110 transition-transform"
            />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(role.id, role.name);
            }}
            className="p-2.5 sm:p-3 hover:bg-red-50 dark:hover:bg-gray-800 rounded-xl text-gray-400 dark:text-gray-300 hover:text-red-500 transition-all duration-200 group"
            title={t("roleCard.delete")}
          >
            <Trash2
              size={18}
              className="group-hover:scale-110 transition-transform"
            />
          </button>
        </div>
      </div>

      {isSelected && (
        <div className="border-t theme-border bg-white dark:bg-gray-900">
          {children}
        </div>
      )}
    </div>
  );
};

export default RoleCard;
