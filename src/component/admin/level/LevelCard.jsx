import React from "react";
import { TfiCup, TfiMedall, TfiCrown, TfiStar, TfiGift } from "react-icons/tfi";
import { Edit, Trash2, Gift, ShoppingBag, DollarSign } from "lucide-react";
import { formatVND } from "../../../utils/format";
import { useTranslation } from "react-i18next";

const iconMap = {
  cup: TfiCup,
  medal: TfiMedall,
  crown: TfiCrown,
  star: TfiStar,
  gift: TfiGift,
};

const LevelCard = ({ level, benefits, onEdit, onDelete, onManageBenefits }) => {
  const { t } = useTranslation("level");
  const IconComponent = iconMap[level.icon] || TfiCup;

  return (
    <div
      className="theme-card rounded-2xl shadow-lg border-2 theme-border hover:shadow-xl transition-all duration-300 overflow-hidden"
      style={{ borderColor: level.color || "#3B82F6" }}
    >
      {/* Header with gradient */}
      <div
        className="p-4 sm:p-6 text-white relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${
            level.color || "#3B82F6"
          } 0%, ${level.color || "#2563EB"}dd 100%)`,
        }}
      >
        <div className="absolute top-0 right-0 opacity-10 transform translate-x-4 -translate-y-4">
          <IconComponent className="w-20 h-20 sm:w-28 sm:h-28" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm">
                <IconComponent className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div>
                <div className="text-xs sm:text-sm opacity-90 font-medium">
                  {t("cardLevel", { num: level.level_number })}
                </div>
                <h3 className="text-lg sm:text-2xl font-bold">
                  {level.display_name}
                </h3>
              </div>
            </div>
            {!level.is_active && (
              <span className="px-3 py-1 bg-red-500 bg-opacity-80 rounded-full text-xs font-semibold">
                {t("status.inactive")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 space-y-4">
        {/* Requirements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mt-0.5" />
            <div>
              <div className="text-xs text-gray-500 dark:text-gray-300 font-medium">
                {t("modal.orders")}
              </div>
              <div className="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-100">
                {level.orders_required}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/30 rounded-xl">
            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mt-0.5" />
            <div>
              <div className="text-xs text-gray-500 dark:text-gray-300 font-medium">
                {t("modal.money")}
              </div>
              <div className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-100">
                {formatVND(level.money_required)}
              </div>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2">
              <Gift className="w-4 h-4" />
              {`${t("benefitsCount")} (${benefits?.length || 0})`}
            </h4>
            <button
              onClick={() => onManageBenefits(level)}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline"
            >
              {t("manage")}
            </button>
          </div>
          {benefits && benefits.length > 0 ? (
            <div className="space-y-2">
              <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                {benefits.map((benefit, index) => (
                  <div
                    key={benefit._id || index}
                    className="text-xs text-gray-700 dark:text-gray-200 p-3 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 rounded-lg border border-blue-100 dark:border-gray-700 hover:border-blue-200 transition-all"
                  >
                    <div className="flex items-start gap-2 mb-1">
                      <Gift className="w-3.5 h-3.5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800 dark:text-gray-100 mb-1">
                          {benefit.benefit_template_id?.name || t("benefitsCount")}
                          {benefit.value &&
                            typeof benefit.value !== "object" && (
                              <span className="ml-2 px-2 py-0.5 bg-blue-600 text-white rounded-full text-xs font-bold">
                                {benefit.value}
                                {benefit.benefit_template_id?.value_type ===
                                "percentage"
                                  ? "%"
                                  : ""}
                              </span>
                            )}
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                          {benefit.custom_description ||
                            benefit.benefit_template_id?.description ||
                            t("benefitModal.noDescription")}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap ${
                          benefit.is_active
                            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200"
                            : "bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {benefit.is_active ? "✓" : "✕"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-400 dark:text-gray-300 text-center py-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              {t("noBenefits")}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <button
            onClick={() => onEdit(level)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm"
          >
            <Edit className="w-4 h-4" />
            {t("edit")}
          </button>
          <button
            onClick={() => onDelete(level)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium text-sm"
          >
            <Trash2 className="w-4 h-4" />
            {t("delete")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LevelCard;
