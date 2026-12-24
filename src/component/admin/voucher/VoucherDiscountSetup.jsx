import React from "react";
import { useTranslation } from "react-i18next";

const VoucherDiscountSetup = ({ voucherData, setVoucherData }) => {
  const { t, i18n } = useTranslation("voucher");

  // Hàm loại bỏ định dạng "₫" hoặc bất kỳ ký tự không phải số nào từ chuỗi đầu vào
  const handleFormattedInputChange = (field, value) => {
    const numericValue = value.replace(/[^\d]/g, ""); // Loại bỏ ký tự không phải số
    setVoucherData({
      ...voucherData,
      [field]: numericValue,
    });
  };

  // Hàm định dạng số thành dạng tiền tệ mà không thêm "₫"
  const formatNumber = (value) => {
    return value ? Number(value).toLocaleString(i18n.language || "vi-VN") : "";
  };

  return (
    <div className="flex flex-col gap-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        {t("discount.title")}
      </h1>

      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/3">
          {t("discount.typeLabel")}
        </label>
        <div className="flex flex-col md:flex-row md:items-center gap-4 w-full">
          <select
            className="border rounded-lg px-4 py-2 w-full md:w-1/5 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
            value={voucherData.type}
            onChange={(e) =>
              setVoucherData({ ...voucherData, type: e.target.value })
            }
          >
            <option value="fixed_amount">{t("discount.type.fixed")}</option>
            <option value="percentage">{t("discount.type.percentage")}</option>
          </select>
          <div className="flex items-center gap-2 w-full">
            <input
              type="text"
              className="border rounded-lg px-4 py-2 w-full md:w-7/12 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
              placeholder={t("discount.valuePlaceholder")}
              value={formatNumber(voucherData.value)}
              onChange={(e) =>
                handleFormattedInputChange("value", e.target.value)
              }
            />
            <span className="text-gray-700 text-xl font-medium ml-3">
              {voucherData.type === "percentage"
                ? "%"
                : t("discount.currency")}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/3">
          {t("discount.minOrderLabel")}
        </label>
        <div className="flex items-center gap-4 w-full">
          <input
            type="text"
            className="border rounded-lg px-4 py-2 w-full md:w-2/3 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            placeholder={t("discount.minOrderPlaceholder")}
            value={formatNumber(voucherData.min_order_value)}
            onChange={(e) =>
              handleFormattedInputChange("min_order_value", e.target.value)
            }
          />
          <span className="text-gray-700 dark:text-gray-200 text-xl font-medium">
            {t("discount.currency")}
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4">
          {t("discount.maxUsesLabel")}
        </label>
        <div className="flex flex-col gap-2 w-full md:w-1/2">
          <input
            type="number"
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            placeholder={t("discount.maxUsesPlaceholder")}
            value={voucherData.max_uses}
            onChange={(e) =>
              setVoucherData({
                ...voucherData,
                max_uses: e.target.value,
              })
            }
          />
          <p className="text-gray-500 dark:text-gray-300 text-sm">
            {t("discount.maxUsesHelper")}
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4">
          {t("discount.maxPerUserLabel")}
        </label>
        <input
          type="number"
          className="border rounded-lg px-4 py-2 w-full md:w-6/12 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
          placeholder={t("discount.maxPerUserPlaceholder")}
          value={voucherData.max_uses_per_user}
          onChange={(e) =>
            setVoucherData({
              ...voucherData,
              max_uses_per_user: e.target.value,
            })
          }
        />
      </div>
    </div>
  );
};

export default VoucherDiscountSetup;
