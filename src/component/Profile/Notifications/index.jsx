import React, { useEffect, useState, memo } from "react";
import { formatDistanceToNow } from "date-fns";
import { vi, enUS } from "date-fns/locale";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { getListNotification } from "../../../config/api";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { getNotificationThumbnail } from "../../../utils";

const formatNotificationDate = (dateString, language, t) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return t("justNow");
    }
    return formatDistanceToNow(date, {
      addSuffix: true,
      locale: language === "vi" ? vi : enUS,
    });
  } catch (error) {
    return t("justNow");
  }
};

const NotificationStorage = () => {
  const { t, i18n } = useTranslation("notification");
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState([]);
  console.log("🚀 ~ NotificationStorage ~ notifications:", notifications);
  const [isLoading, setIsLoading] = useState(false);
  const userId = useSelector((state) => state.account?.user?._id);

  const handleGetListNotification = async () => {
    setIsLoading(true);
    try {
      const response = await getListNotification({ userId, type: activeTab });
      if (response?.metadata?.length > 0) {
        setNotifications(response.metadata);
      } else {
        setNotifications([]);
        toast.info(t("noNotifications"));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || t("errorGeneric"));
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      setNotifications(
        notifications.map((notif) =>
          notif._id === id ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      toast.error(t("errorMarkAsRead"));
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications(
        notifications.map((notif) => ({ ...notif, isRead: true }))
      );
      toast.success(t("allMarkedAsRead"));
    } catch (error) {
      toast.error(t("errorMarkAllAsRead"));
    }
  };

  useEffect(() => {
    if (userId) {
      handleGetListNotification();
    }
  }, [userId, activeTab]);

  return (
    <div className="bg-[#f3f4f6] dark:bg-gray-900 transition-colors duration-300 max-w-6xl mx-auto p-4 sm:p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md dark:shadow-gray-700 p-4 sm:p-8 mb-6 font-sans">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              {t("notificationStorage")}
            </h1>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-300 mt-2">
              {t("manageNotifications")}
            </p>
          </div>
          {notifications.some((notif) => !notif.isRead) && (
            <button
              className="text-blue-600 dark:text-blue-400 text-sm sm:text-base font-semibold hover:underline hover:text-blue-800 dark:hover:text-blue-300 transition-colors duration-300"
              onClick={markAllAsRead}
            >
              {t("markAllAsRead")}
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-3 mb-6 sm:mb-8 border-b border-gray-200 dark:border-gray-600 overflow-x-auto pb-2">
          <button
            className={`pb-2 px-4 text-sm sm:text-base font-semibold whitespace-nowrap ${
              activeTab === "all"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            } transition-colors duration-300`}
            onClick={() => setActiveTab("all")}
          >
            {t("all")}
          </button>
          <button
            className={`pb-2 px-4 text-sm sm:text-base font-semibold whitespace-nowrap ${
              activeTab === "ORDER"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            } transition-colors duration-300`}
            onClick={() => setActiveTab("ORDER")}
          >
            {t("orderUpdates")}
          </button>
          <button
            className={`pb-2 px-4 text-sm sm:text-base font-semibold whitespace-nowrap ${
              activeTab === "COUPON"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            } transition-colors duration-300`}
            onClick={() => setActiveTab("COUPON")}
          >
            {t("promotions")}
          </button>
        </div>

        {/* Notification List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="relative">
                <div className="w-12 h-12 border-4 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute top-0 left-0 w-12 h-12 border-4 border-gray-200 dark:border-gray-600 rounded-full"></div>
              </div>
              <p className="ml-4 text-lg text-gray-600 dark:text-gray-300">
                {t("loading")}
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 mb-4">
                <svg
                  className="w-20 h-20 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                {t("noNotifications")}
              </p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification._id}
                onClick={() => markAsRead(notification._id)}
                className={`relative p-4 sm:p-6 rounded-xl transition-all duration-300 border cursor-pointer ${
                  !notification.isRead
                    ? "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/50 hover:shadow-lg dark:hover:shadow-gray-700"
                    : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md dark:hover:shadow-gray-700"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="relative flex-shrink-0">
                    <img
                      src={
                        notification.metadata?.imageUrl ||
                        getNotificationThumbnail(notification.type)
                      }
                      alt="Notification"
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-gray-300 dark:border-gray-600"
                    />
                    {!notification.isRead && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-blue-600 dark:bg-blue-400 rounded-full border-2 border-white dark:border-gray-800"></span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3 mb-2">
                      <p className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {notification.title}
                      </p>
                      <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">
                        {formatNotificationDate(
                          notification.createdAt,
                          i18n.language,
                          t
                        )}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 line-clamp-2">
                      {notification.message}
                    </p>
                    {notification.actionUrl && (
                      <a
                        href={notification.actionUrl}
                        className="inline-flex items-center mt-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold transition-colors duration-300"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {t("viewDetails")}
                        <span className="ml-2">→</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(NotificationStorage);
