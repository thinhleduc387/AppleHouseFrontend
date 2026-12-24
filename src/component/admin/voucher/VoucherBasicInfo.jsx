import React from "react";
import { useTranslation } from "react-i18next";

const VoucherBasicInfo = ({ voucherData, setVoucherData, type }) => {
  const { t } = useTranslation("voucher");
  const voucherType = voucherData.applies_to || type || "specific";

  const formatDateToInputValue = (date) => {
    if (!date) return "";
    const localDate = new Date(date);
    const offset = localDate.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(localDate - offset);
    return adjustedDate.toISOString().slice(0, 16);
  };

  const handleDateChange = (field, value) => {
    const isoDate = value ? new Date(value).toISOString() : "";
    setVoucherData({ ...voucherData, [field]: isoDate });
  };

  return (
    <div className="flex flex-col gap-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        {t("basic.title")}
      </h1>

      <div className="flex flex-col md:flex-row md:items-center">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/5 mb-2 md:mb-0">
          {t("basic.typeLabel")}
        </label>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 font-semibold rounded-lg">
            {t(`basic.type.${voucherType === "all" ? "all" : "specific"}`)}
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4 mb-2 md:mb-0">
          {t("basic.nameLabel")}
        </label>
        <div className="flex flex-col w-full gap-2">
          <input
            type="text"
            className="border rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            placeholder={t("basic.namePlaceholder")}
            value={voucherData.name}
            onChange={(e) =>
              setVoucherData({ ...voucherData, name: e.target.value })
            }
          />
          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-300">
            <p className="font-normal">{t("basic.nameHelper")}</p>
            <p className="font-semibold">{voucherData.name.length}/100</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4 mb-2 md:mb-0">
          {t("basic.descriptionLabel")}
        </label>
        <div className="flex flex-col w-full gap-2">
          <textarea
            className="border rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-mainColor resize-none theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            rows={4}
            placeholder={t("basic.descriptionPlaceholder")}
            value={voucherData.description}
            onChange={(e) =>
              setVoucherData({ ...voucherData, description: e.target.value })
            }
          />
          <p className="text-sm text-gray-500 dark:text-gray-300">
            {t("basic.descriptionHelper")}
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4 mb-2 md:mb-0">
          {t("basic.codeLabel")}
        </label>
        <div className="flex flex-col w-full gap-2">
          <input
            type="text"
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            placeholder={t("basic.codePlaceholder")}
            value={voucherData.code}
            maxLength={10}
            onChange={(e) =>
              setVoucherData({ ...voucherData, code: e.target.value })
            }
          />
          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-300">
            <p className="font-normal">{t("basic.codeHelper")}</p>
            <p className="font-semibold">{voucherData.code.length}/10</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4 mb-2 md:mb-0">
          {t("basic.timeLabel")}
        </label>
        <div className="flex flex-col md:flex-row md:items-center gap-4 w-full">
          <input
            type="datetime-local"
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
            value={formatDateToInputValue(voucherData.start_date)}
            onChange={(e) => handleDateChange("start_date", e.target.value)}
            placeholder={t("basic.startDate")}
          />
          <input
            type="datetime-local"
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
            value={formatDateToInputValue(voucherData.end_date)}
            onChange={(e) => handleDateChange("end_date", e.target.value)}
            placeholder={t("basic.endDate")}
          />
        </div>
      </div>
    </div>
  );
};

export default VoucherBasicInfo;
