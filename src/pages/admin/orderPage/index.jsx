import React, { useEffect, useState } from "react";
import OrderTable from "../../../component/admin/order/OrderTable";
import { getAllOrder, getCountOrderStatus, getGhtkLabel } from "../../../config/api";
import Loading from "../../../component/Loading";
import {
  HiOutlineCheckCircle,
  HiOutlineClipboardList,
  HiOutlineTruck,
  HiOutlineXCircle,
  HiOutlineCheck,
  HiRefresh,
} from "react-icons/hi";
import { AiOutlineLeft, AiOutlineRight, AiOutlineDown } from "react-icons/ai";
import { formatVND } from "../../../utils";
import { FaInfoCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Pagination from "../../../component/Pagiantion";
import { useTranslation } from "react-i18next"; // Import hook for translation
import { toast } from "react-toastify";

const ITEMS_PER_PAGE = 7; // Số lượng đơn hàng mỗi trang

const OrderPage = () => {
  const { t } = useTranslation("order"); // Initialize translation hook
  const [listOrder, setListOrder] = useState([]); // State cho danh sách đơn hàng
  const [isLoading, setIsLoading] = useState(false); // State cho trạng thái loading
  const [statusCounts, setStatusCounts] = useState({
    confirmed: 0,
    processing: 0,
    shipped: 0,
    cancelled: 0,
    delivered: 0,
  }); // State đếm trạng thái đơn hàng
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeCollapse, setActiveCollapse] = useState(null); // State collapse cho đơn hàng
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const navigate = useNavigate(); // Hook for navigation
  const hasActiveFilter = Boolean(searchQuery) || statusFilter !== "all";
  const emptyMessage = hasActiveFilter
    ? t("noOrdersFiltered", "Không tìm thấy đơn hàng phù hợp")
    : t("noOrders", "Chưa có đơn hàng");
  const canResetFilters =
    Boolean(searchTerm) ||
    Boolean(searchQuery) ||
    statusFilter !== "all" ||
    sortOrder !== "desc";

  useEffect(() => {
    handleGetCountOrderStatus();
  }, []);

  useEffect(() => {
    handleGetAllOrder();
  }, [currentPage, searchQuery, statusFilter, sortOrder]);

  const handleGetCountOrderStatus = async () => {
    try {
      const response = await getCountOrderStatus();

      if (response && Array.isArray(response.metadata)) {
        const counts = response.metadata.reduce(
          (acc, item) => {
            acc[item._id] = item.count;
            return acc;
          },
          {
            confirmed: 0,
            processing: 0,
            shipped: 0,
            cancelled: 0,
            delivered: 0,
          }
        );

        setStatusCounts(counts);
      } else {
        console.error("Dữ liệu trạng thái không hợp lệ.");
      }
    } catch (error) {
      console.error("Lỗi khi lấy số lượng trạng thái đơn hàng:", error);
    }
  };

  const handleGetAllOrder = async () => {
    setIsLoading(true);
    try {
      const response = await getAllOrder({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: searchQuery || null,
        order_status: statusFilter === "all" ? null : statusFilter,
        sort: sortOrder,
      });
      if (response && response.metadata) {
        setTotalPages(response.metadata.pagination.totalPages);
        setListOrder(response.metadata.orders);
        console.log("Admin Orders fetched:", response.metadata.orders);
      } else {
        console.error("Không tìm thấy đơn hàng trong phản hồi.");
      }
    } catch (error) {
      console.error("Lỗi khi lấy đơn hàng:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const paginatedOrders = () => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return listOrder.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };

  const toggleCollapse = (id) => {
    setActiveCollapse((prev) => (prev === id ? null : id));
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      await Promise.all([handleGetAllOrder(), handleGetCountOrderStatus()]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    setSearchQuery(searchTerm.trim());
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  const handleStatusFilterChange = (event) => {
    setCurrentPage(1);
    setStatusFilter(event.target.value);
  };

  const handleSortChange = (event) => {
    setCurrentPage(1);
    setSortOrder(event.target.value);
  };

  const handleResetFilters = () => {
    setCurrentPage(1);
    setSearchTerm("");
    setSearchQuery("");
    setStatusFilter("all");
    setSortOrder("desc");
  };

  const handlePrintLabel = async (order) => {
    const trackingNumber = order?.logistic_id?.label_id;
    if (!trackingNumber) {
      toast.info(t("logisticNotSent"));
      return;
    }
    const toastId = toast.loading(
      t("printLabelLoading", "Đang tạo nhãn...")
    );
    try {
      const blob = await getGhtkLabel({ trackingNumber });
      const fileName = `ghtk-label-${trackingNumber}.pdf`;
      const url = window.URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" })
      );
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        toast.update(toastId, {
          render: t("printLabelPopupBlocked", "Đã tải nhãn do popup bị chặn"),
          type: "info",
          isLoading: false,
          autoClose: 2500,
        });
      } else {
        toast.update(toastId, {
          render: t("printLabelSuccess", "Đã mở nhãn"),
          type: "success",
          isLoading: false,
          autoClose: 2000,
        });
      }
      setTimeout(() => window.URL.revokeObjectURL(url), 10000);
    } catch (error) {
      console.error("Error printing label:", error);
      toast.update(toastId, {
        render:
          error?.message ||
          error?.response?.data?.message ||
          t("printLabelError", "Không thể in nhãn"),
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500 text-white";
      case "processing":
        return "bg-yellow-500 text-white";
      case "shipped":
        return "bg-blue-500 text-white";
      case "cancelled":
        return "bg-red-500 text-white";
      case "delivered":
        return "bg-purple-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getShippingStatusLabel = (order) => {
    if (order?.logistic_id?.status_text) {
      return order.logistic_id.status_text;
    }
    if (order?.logistic_id?.status_code != null) {
      return `Mã ${order.logistic_id.status_code}`;
    }
    return t("noShippingStatus");
  };

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 rounded-xl shadow-lg mb-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              {t("orderManagement")}
            </h1>
            <p className="text-blue-100 text-sm">{t("subtitle")}</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <HiRefresh
              className={`text-white text-xl ${isLoading ? "animate-spin" : ""}`}
            />
            <span className="text-white font-medium hidden sm:inline">
              {t("refresh")}
            </span>
          </button>
        </div>
      </div>

      {/* Status Summary Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
        <StatusCard
          icon={HiOutlineCheckCircle}
          label={t("confirmed")}
          count={statusCounts.confirmed}
          color="from-emerald-500 to-green-600"
          iconColor="text-emerald-600"
        />
        <StatusCard
          icon={HiOutlineClipboardList}
          label={t("processing")}
          count={statusCounts.processing}
          color="from-amber-500 to-orange-600"
          iconColor="text-amber-600"
        />
        <StatusCard
          icon={HiOutlineTruck}
          label={t("shipping")}
          count={statusCounts.shipped}
          color="from-blue-500 to-cyan-600"
          iconColor="text-blue-600"
        />
        <StatusCard
          icon={HiOutlineXCircle}
          label={t("canceled")}
          count={statusCounts.cancelled}
          color="from-red-500 to-rose-600"
          iconColor="text-red-600"
        />
        <StatusCard
          icon={HiOutlineCheck}
          label={t("delivered")}
          count={statusCounts.delivered}
          color="from-purple-500 to-indigo-600"
          iconColor="text-purple-600"
        />
      </div>

      <div className="theme-card rounded-xl shadow-md border theme-border p-4 mb-6 bg-white/90 dark:bg-gray-900/70 backdrop-blur">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="flex w-full max-w-[360px] min-w-[200px] items-center gap-2 rounded-full border theme-border bg-slate-50/90 dark:bg-gray-900/60 px-4 py-2 shadow-sm transition focus-within:ring-2 focus-within:ring-blue-500/30">
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 focus:outline-none"
                placeholder={t(
                  "searchOrderPlaceholder",
                  "Tìm theo mã vận đơn hoặc ID"
                )}
              />
              <button
                type="button"
                onClick={handleSearch}
                className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
              >
                {t("search", "Tìm")}
              </button>
            </div>
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="min-w-[180px] rounded-full border theme-border bg-white/90 dark:bg-gray-900 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-800 focus:outline-none"
            >
              <option value="all">{t("allStatus", "Tất cả trạng thái")}</option>
              <option value="confirmed">{t("confirmed")}</option>
              <option value="processing">{t("processing")}</option>
              <option value="shipped">{t("shipping")}</option>
              <option value="cancelled">{t("canceled")}</option>
              <option value="delivered">{t("delivered")}</option>
            </select>
            <select
              value={sortOrder}
              onChange={handleSortChange}
              className="min-w-[160px] rounded-full border theme-border bg-white/90 dark:bg-gray-900 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-800 focus:outline-none"
            >
              <option value="desc">{t("sortNewest", "Mới nhất")}</option>
              <option value="asc">{t("sortOldest", "Cũ nhất")}</option>
            </select>
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!canResetFilters}
              className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t("resetFilters", "Reset")}
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center min-h-[320px] theme-card rounded-xl shadow-lg border theme-border">
          <Loading />
        </div>
      ) : (
        <>
          {/* Order List for Small Screens */}
          <div className="md:hidden space-y-4">
            {listOrder.length === 0 ? (
              <div className="theme-card rounded-xl border theme-border p-6 text-center text-sm text-gray-500 dark:text-gray-400">
                {emptyMessage}
              </div>
            ) : (
              listOrder.map((order) => (
                <div
                  key={order._id}
                  className="theme-card shadow-lg rounded-xl overflow-hidden border theme-border hover:shadow-xl transition-shadow duration-300"
                >
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-white text-sm">
                        {t("orderID")}: #{order._id.slice(-8)}
                      </p>
                      <p className="text-xs text-blue-100 mt-1">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <FaInfoCircle
                        className="text-white cursor-pointer text-xl hover:scale-110 transition-transform"
                        title={t("details")}
                        onClick={() =>
                          navigate(`/admin/orders/detail/${order._id}`)
                        }
                      />
                      <AiOutlineDown
                        className={`text-white ${
                          activeCollapse === order._id ? "rotate-180" : ""
                        } transition-transform cursor-pointer text-xl hover:scale-110`}
                        onClick={() => toggleCollapse(order._id)}
                      />
                    </div>
                  </div>
                </div>

                {activeCollapse === order._id && (
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 space-y-3">
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                      <span className="font-semibold text-blue-600 dark:text-blue-300">
                        👤 {t("customer")}:
                      </span>
                      <span>{order.order_userId.usr_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                      <span className="font-semibold text-blue-600 dark:text-blue-300">
                        💳 {t("payment")}:
                      </span>
                      <span>{order.order_payment.payment_method}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-blue-600 dark:text-blue-300">
                        📊 {t("status")}:
                      </span>
                      <span
                        className={`px-3 py-1 text-sm rounded-full font-medium ${getStatusClass(
                          order.order_status
                        )}`}
                      >
                        {t(order.order_status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-blue-600 dark:text-blue-300">
                        🚚 {t("shippingCarrier", "Vận chuyển")}:
                      </span>
                      {order?.order_source === "pos" ? (
                        <span className="px-3 py-1 text-sm rounded-full font-medium bg-amber-100 text-amber-700">
                          {t("directPurchase", "Mua trực tiếp")}
                        </span>
                      ) : order?.logistic_id ? (
                        <div
                          className={`inline-flex flex-col px-3 py-1.5 rounded-full text-sm font-medium ${
                            Number(order.logistic_id.status_code) === -1
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          <span className="leading-tight">
                            {Number(order.logistic_id.status_code) === -1
                              ? t("logisticCanceled")
                              : t("logisticSent")}
                          </span>
                          <span className="text-[11px] leading-tight opacity-80">
                            GHTK: {getShippingStatusLabel(order)}
                          </span>
                        </div>
                      ) : (
                        <span className="px-3 py-1 text-sm rounded-full font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                          {t("logisticNotSent")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-blue-200 dark:border-blue-900/40">
                      <span className="font-semibold text-blue-600 dark:text-blue-300">
                        💰 {t("totalAmount")}:
                      </span>
                      <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                        {formatVND(order.order_checkout.totalCheckOut)}
                      </span>
                    </div>
                    {order?.logistic_id?.label_id && (
                      <button
                        type="button"
                        onClick={() => handlePrintLabel(order)}
                        className="mt-2 inline-flex items-center justify-center rounded-full border border-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-600 hover:bg-emerald-50"
                      >
                        {t("printLabel", "In nhãn")}
                      </button>
                    )}
                  </div>
                )}
              </div>
              ))
            )}
          </div>

          {/* Order Table for Larger Screens */}
          <div className="hidden md:block theme-card rounded-xl shadow-lg border theme-border overflow-hidden">
            <OrderTable
              listOrder={listOrder}
              setListOrder={setListOrder}
              onStatusUpdate={handleRefresh}
              emptyMessage={emptyMessage}
            />
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

const StatusCard = ({ icon: Icon, label, count, color, iconColor }) => (
  <div className="relative group">
    <div className="theme-card shadow-lg rounded-xl p-6 border theme-border hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="flex flex-col h-full">
        <div
          className={`${iconColor} mb-4 transform group-hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="text-5xl" />
        </div>
        <div className="text-gray-600 dark:text-gray-200 text-sm font-semibold mb-2 uppercase tracking-wide">
          {label}
        </div>
        <div
          className={`text-4xl font-bold bg-gradient-to-r ${color} bg-clip-text text-transparent`}
        >
          {count}
        </div>
      </div>
      <div
        className={`absolute inset-0 bg-gradient-to-r ${color} opacity-0 group-hover:opacity-5 rounded-xl transition-opacity duration-300`}
      ></div>
    </div>
  </div>
);

export default OrderPage;
