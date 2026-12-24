import React, { useEffect, useState, useMemo } from "react";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getListFlashSale, toggleFlashSale } from "../../../config/api";
import Pagination from "../../../component/Pagiantion";
import { useTranslation } from "react-i18next";
import {
  Zap,
  TrendingUp,
  Clock,
  Package,
  CheckCircle,
  Plus,
  Filter,
  Edit,
  BarChart3,
  Calendar,
} from "lucide-react";

const ITEMS_PER_PAGE = 5;

const FlashSalePage = () => {
  const { t, i18n } = useTranslation("flashsale");
  const STATUS_MAP = useMemo(
    () => ({
      ongoing: ["Đang diễn ra", "Ongoing"],
      upcoming: ["Sắp diễn ra", "Upcoming"],
      ended: ["Đã kết thúc", "Ended"],
    }),
    []
  );
  const [activeTab, setActiveTab] = useState("all");
  const [dateRange, setDateRange] = useState([null, null]);
  const [flashSales, setFlashSales] = useState([]);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const location = useLocation();
  const [statistics, setStatistics] = useState({
    totalEvents: 0,
    ongoingEvents: 0,
    upcomingEvents: 0,
    endedEvents: 0,
    totalProducts: 0,
  });

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatDateRange = (dateRange) => {
    if (!dateRange[0] || !dateRange[1]) return [null, null];

    const startDate = new Date(dateRange[0]);
    const utcStartDate = new Date(
      Date.UTC(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate(),
        0,
        0,
        0,
        0
      )
    );

    const endDate = new Date(dateRange[1]);
    const utcEndDate = new Date(
      Date.UTC(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate(),
        23,
        59,
        59,
        999
      )
    );

    return [utcStartDate.toISOString(), utcEndDate.toISOString()];
  };

  const handleGetStatistics = async () => {
    try {
      const response = await getListFlashSale({
        eventType: "Flash sale",
        status: null, // Lấy tất cả để tính statistics
        page: 1,
        dateRange: [null, null],
        limit: 9999, // Lấy tất cả
      });

      const allSales = response.metadata.promotions || [];
      const statusCounts = {
        ongoing: 0,
        upcoming: 0,
        ended: 0,
      };
      allSales.forEach((sale) => {
        const key = Object.keys(STATUS_MAP).find((k) =>
          STATUS_MAP[k].includes(sale.status)
        );
        if (key && statusCounts[key] !== undefined) {
          statusCounts[key] += 1;
        }
      });

      setStatistics({
        totalEvents: allSales.length,
        ongoingEvents: statusCounts.ongoing,
        upcomingEvents: statusCounts.upcoming,
        endedEvents: statusCounts.ended,
        totalProducts: allSales.reduce(
          (sum, sale) => sum + (sale.appliedProductLength || 0),
          0
        ),
      });
    } catch (error) {
      console.error("Error fetching statistics:", error);
    }
  };

  const handleToggleDisable = async (id) => {
    try {
      const response = await toggleFlashSale(id);

      setFlashSales((prevSales) =>
        prevSales.map((sale) =>
          sale._id === id ? { ...sale, disable: !sale.disable } : sale
        )
      );
      // Refresh statistics after toggle
      handleGetStatistics();
    } catch (error) {
      console.error("Error toggling flash sale disable state:", error);
    }
  };

  const formatTimeRange = (startTime, endTime) => {
    const locale = i18n.language || "vi-VN";
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    const start = new Date(startTime).toLocaleString(locale, options);
    const end = new Date(endTime).toLocaleString(locale, options);
    return `${start} - ${end}`;
  };

  const handleGetAllFlashSale = async () => {
    try {
      const formattedDateRange = formatDateRange(dateRange);

      const response = await getListFlashSale({
        eventType: "Flash sale",
        status:
          activeTab === "all"
            ? null
            : STATUS_MAP[activeTab]
            ? STATUS_MAP[activeTab][0]
            : null,
        page: currentPage,
        dateRange: formattedDateRange,
        limit: ITEMS_PER_PAGE,
      });

      setFlashSales(response.metadata.promotions);
      setTotalPages(response.metadata.pagination.totalPages);
    } catch (error) {
      console.error("Error fetching flash sales:", error);
    }
  };

  const handleStaticPage = (id) => {
    navigate(`/admin/event/statistic/${id}`);
  };

  useEffect(() => {
    handleGetStatistics();
    handleGetAllFlashSale();
  }, [location]);

  useEffect(() => {
    handleGetAllFlashSale();
  }, [activeTab, currentPage, dateRange]);

  const handleEditFlashSale = (id) => {
    navigate(`/admin/flash-sale/edit/${id}`);
  };

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      <div className="max-w-9xl mx-auto space-y-6 px-4 sm:px-6 py-4 sm:py-6">
        {/* Header Section */}
        <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {t("programList")}
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 mt-1">
                  {t("subtitle")}
                </p>
              </div>
            </div>
            <Link
              to="/admin/flash-sale/create"
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 w-full sm:w-auto"
            >
              <Plus size={20} />
              {t("create")}
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
                  {t("totalEvents")}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {statistics.totalEvents}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
                  {t("ongoing")}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {statistics.ongoingEvents}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
                  {t("upcoming")}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {statistics.upcomingEvents}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
                  {t("ended")}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {statistics.endedEvents}
                </p>
              </div>
              <div className="p-3 bg-gray-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>

          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
                  {t("totalProducts")}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {statistics.totalProducts}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-6">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 sm:gap-3 border-b theme-border mb-4 sm:mb-6">
            <button
              className={`px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold rounded-t-lg transition-all duration-200 ${
                activeTab === "all"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800"
              }`}
              onClick={() => handleTabClick("all")}
            >
              {t("all")}
            </button>
            <button
              className={`px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold rounded-t-lg transition-all duration-200 ${
                activeTab === "ongoing"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800"
              }`}
              onClick={() => handleTabClick("ongoing")}
            >
              {t("ongoing")}
            </button>
            <button
              className={`px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold rounded-t-lg transition-all duration-200 ${
                activeTab === "upcoming"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800"
              }`}
              onClick={() => handleTabClick("upcoming")}
            >
              {t("upcoming")}
            </button>
            <button
              className={`px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold rounded-t-lg transition-all duration-200 ${
                activeTab === "ended"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800"
              }`}
              onClick={() => handleTabClick("ended")}
            >
              {t("ended")}
            </button>
          </div>

          {/* Date Filter Section */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6 bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border theme-border">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <label className="text-sm sm:text-base font-semibold text-gray-700 dark:text-gray-200">
                {t("timeSlot")}:
              </label>
            </div>
            <Flatpickr
              className="border-2 border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 w-full sm:w-72 focus:border-blue-500 focus:outline-none transition-colors bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              options={{
                mode: "range",
                dateFormat: "d-m-Y",
              }}
              value={dateRange}
              onChange={(selectedDates) => setDateRange(selectedDates)}
              placeholder={t("selectTimeSlot")}
            />
            <button className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-cyan-600 font-semibold transition-all duration-200 shadow-md hover:shadow-lg w-full sm:w-auto">
              <Filter size={18} />
              {t("filter")}
            </button>
          </div>

          {/* Table */}
          {flashSales.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <div className="flex flex-col items-center justify-center">
                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                  <Zap className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-500 dark:text-gray-300 text-base sm:text-lg font-medium">
                  {t("noData")}
                </p>
                <p className="text-gray-400 dark:text-gray-400 text-sm mt-1">
                  {t("noDataSubtitle")}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3 sm:hidden">
                {flashSales.map((sale) => {
                  const statusKey =
                    Object.keys(STATUS_MAP).find((k) =>
                      STATUS_MAP[k].includes(sale.status)
                    ) || "upcoming";
                  const isEnded = statusKey === "ended";
                  return (
                    <div
                      key={sale._id}
                      className={`rounded-xl border theme-border p-4 bg-white dark:bg-gray-900 shadow-sm ${
                        isEnded ? "opacity-70" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 text-sm text-gray-900 dark:text-gray-100">
                          <Clock className="w-4 h-4 text-blue-600 mt-0.5" />
                          <span className="font-medium">
                            {formatTimeRange(sale.startTime, sale.endTime)}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            statusKey === "ongoing"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
                              : statusKey === "upcoming"
                              ? "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                          }`}
                        >
                          {t(statusKey)}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-600 dark:text-gray-300">
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            {t("product")}
                          </p>
                          <span className="inline-flex items-center gap-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-xs font-semibold mt-1">
                            <Package size={12} />
                            {sale.appliedProductLength}
                          </span>
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            {t("toggle")}
                          </p>
                          <div
                            className={`mt-1 relative w-12 h-6 rounded-full transition-all duration-300 ${
                              sale.disable || isEnded
                                ? "bg-gray-300 cursor-not-allowed"
                                : "bg-gradient-to-r from-blue-500 to-cyan-500 cursor-pointer shadow-md"
                            }`}
                            onClick={() => {
                              if (!isEnded) handleToggleDisable(sale._id);
                            }}
                          >
                            <div
                              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                                sale.disable ? "translate-x-0" : "translate-x-6"
                              }`}
                            ></div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          className={`flex-1 p-2 rounded-lg transition-all duration-200 ${
                            isEnded
                              ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                              : "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/60 hover:shadow-md"
                          }`}
                          disabled={isEnded}
                          onClick={() => handleEditFlashSale(sale._id)}
                          title={t("edit")}
                        >
                          <Edit size={16} className="mx-auto" />
                        </button>
                        <button
                          className="flex-1 p-2 bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-200 rounded-lg hover:bg-cyan-200 dark:hover:bg-cyan-900/60 hover:shadow-md transition-all duration-200"
                          onClick={() => handleStaticPage(sale._id)}
                          title={t("statistic")}
                        >
                          <BarChart3 size={16} className="mx-auto" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden sm:block overflow-x-auto rounded-xl border theme-border">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-blue-500 to-cyan-500">
                    <tr>
                      <th className="text-left px-6 py-4 text-white font-semibold">
                        <div className="flex items-center gap-2">
                          <Clock size={18} />
                          {t("timeSlot")}
                        </div>
                      </th>
                      <th className="text-left px-6 py-4 text-white font-semibold">
                        <div className="flex items-center gap-2">
                          <Package size={18} />
                          {t("product")}
                        </div>
                      </th>
                      <th className="text-left px-6 py-4 text-white font-semibold">
                        <div className="flex items-center gap-2">
                          <BarChart3 size={18} />
                          {t("status")}
                        </div>
                      </th>
                      <th className="text-left px-6 py-4 text-white font-semibold">
                        {t("toggle")}
                      </th>
                      <th className="text-left px-6 py-4 text-white font-semibold">
                        {t("action")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                    {flashSales.map((sale) => {
                      const statusKey =
                        Object.keys(STATUS_MAP).find((k) =>
                          STATUS_MAP[k].includes(sale.status)
                        ) || "upcoming";
                      const isEnded = statusKey === "ended";
                      return (
                        <tr
                          key={sale._id}
                          className={`hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors ${
                            isEnded
                              ? "opacity-70 bg-gray-50 dark:bg-gray-800"
                              : ""
                          }`}
                        >
                          <td className="px-6 py-4 text-gray-900 dark:text-gray-100">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-blue-600" />
                              <span className="font-medium">
                                {formatTimeRange(sale.startTime, sale.endTime)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-semibold">
                              <Package size={14} />
                              {sale.appliedProductLength}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                                statusKey === "ongoing"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
                                  : statusKey === "upcoming"
                                  ? "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200"
                                  : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                              }`}
                            >
                              {t(statusKey)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div
                              className={`relative w-14 h-7 rounded-full transition-all duration-300 ${
                                sale.disable || isEnded
                                  ? "bg-gray-300 cursor-not-allowed"
                                  : "bg-gradient-to-r from-blue-500 to-cyan-500 cursor-pointer shadow-md"
                              }`}
                              onClick={() => {
                                if (!isEnded) handleToggleDisable(sale._id);
                              }}
                            >
                              <div
                                className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                                  sale.disable
                                    ? "translate-x-0"
                                    : "translate-x-7"
                                }`}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                className={`p-2 rounded-lg transition-all duration-200 ${
                                  isEnded
                                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                                    : "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/60 hover:shadow-md"
                                }`}
                                disabled={isEnded}
                                onClick={() => handleEditFlashSale(sale._id)}
                                title={t("edit")}
                              >
                                <Edit size={18} />
                              </button>
                              <button
                                className="p-2 bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-200 rounded-lg hover:bg-cyan-200 dark:hover:bg-cyan-900/60 hover:shadow-md transition-all duration-200"
                                onClick={() => handleStaticPage(sale._id)}
                                title={t("statistic")}
                              >
                                <BarChart3 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Pagination */}
          {flashSales.length > 0 && totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlashSalePage;
