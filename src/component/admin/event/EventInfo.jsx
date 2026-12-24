import React from "react";
import ThumbnailUpload from "../addProduct/ThumbnailUpload";
import { useTranslation } from "react-i18next";

const convertToISOWithLocalTime = (dateString) => {
  const date = new Date(dateString);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString();
};

const convertToLocalDateTime = (isoString) => {
  const date = new Date(isoString);
  return date.toISOString().slice(0, 16);
};

const EventInfo = ({ flashSaleData, setFlashSaleData }) => {
  const { t } = useTranslation("flashsale");

  const handleStartTimeChange = (value) => {
    const isoStartTime = convertToISOWithLocalTime(value);
    setFlashSaleData({ ...flashSaleData, startTime: isoStartTime });
  };

  const handleEndTimeChange = (value) => {
    const isoEndTime = convertToISOWithLocalTime(value);
    setFlashSaleData({ ...flashSaleData, endTime: isoEndTime });
  };

  return (
    <div className="theme-card rounded-lg shadow-md p-6 mb-6 border theme-border">
      <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
        {t("basic.title")}
      </h2>
      <div className="mb-6">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200 block mb-2">
          {t("basic.nameLabel")}
        </label>
        <input
          type="text"
          placeholder={t("basic.namePlaceholder")}
          className="w-full border rounded-md px-3 py-2 text-gray-700 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900"
          onChange={(e) =>
            setFlashSaleData({ ...flashSaleData, prom_name: e.target.value })
          }
          value={flashSaleData.prom_name}
        />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200 block mb-2">
            {t("basic.start")}
          </label>
          <input
            type="datetime-local"
            className="w-full border rounded-md px-3 py-2 text-gray-700 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900"
            onChange={(e) => handleStartTimeChange(e.target.value)}
            value={
              flashSaleData.startTime
                ? convertToLocalDateTime(flashSaleData.startTime)
                : ""
            }
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200 block mb-2">
            {t("basic.end")}
          </label>
          <input
            type="datetime-local"
            className="w-full border rounded-md px-3 py-2 text-gray-700 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-mainColor theme-border bg-white dark:bg-gray-900"
            onChange={(e) => handleEndTimeChange(e.target.value)}
            value={
              flashSaleData.endTime
                ? convertToLocalDateTime(flashSaleData.endTime)
                : ""
            }
          />
        </div>
      </div>

      {/* Tích hợp ThumbnailUpload */}
      <div className="mt-6">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200 block mb-2">
          {t("basic.banner")}
        </label>
        <p className="text-sm text-gray-500 dark:text-gray-300 mb-3">
          {t("basic.bannerHint")}
        </p>
        <ThumbnailUpload
          productData={{ thumb: flashSaleData.prom_banner }}
          setProductData={(data) =>
            setFlashSaleData({ ...flashSaleData, prom_banner: data.thumb })
          }
        />
      </div>
    </div>
  );
};

export default EventInfo;
