import React, { useState } from "react";
import { formatVND } from "../../../utils/format";
import { changeOrderStatus, getGhtkLabel } from "../../../config/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const OrderTable = ({ listOrder, setListOrder, onStatusUpdate, emptyMessage }) => {
  const { t } = useTranslation("order");
  const navigate = useNavigate();
  const [printingById, setPrintingById] = useState({});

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

  const statusOptions = [
    { value: "confirmed", label: t("confirmed"), color: "bg-green-500" },
    { value: "processing", label: t("processing"), color: "bg-yellow-500" },
    { value: "shipped", label: t("shipping"), color: "bg-blue-500" },
    { value: "cancelled", label: t("canceled"), color: "bg-red-500" },
    { value: "delivered", label: t("delivered"), color: "bg-purple-500" },
  ];

  const getShippingStatusLabel = (order) => {
    if (order?.logistic_id?.status_text) {
      return order.logistic_id.status_text;
    }
    if (order?.logistic_id?.status_code != null) {
      return `Mã ${order.logistic_id.status_code}`;
    }
    return t("noShippingStatus");
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await changeOrderStatus(orderId, newStatus);

      if (response.status === 200) {
        toast.success(
          t("statusUpdateSuccess", "Cập nhật trạng thái thành công!")
        );

        setListOrder((prevOrders) =>
          prevOrders.map((order) =>
            order._id === orderId
              ? { ...order, order_status: newStatus }
              : order
          )
        );

        // Gọi callback để fetch lại số lượng trạng thái
        if (onStatusUpdate) {
          onStatusUpdate();
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(
        t(
          "statusUpdateError",
          "Không thể cập nhật trạng thái. Vui lòng thử lại."
        )
      );
    }
  };

  const handlePrintLabel = async (order) => {
    const trackingNumber = order?.logistic_id?.label_id;
    const orderId = order?._id;
    if (!trackingNumber) {
      toast.info(t("logisticNotSent"));
      return;
    }
    const toastId = toast.loading(
      t("printLabelLoading", "Đang tạo nhãn...")
    );
    if (orderId) {
      setPrintingById((prev) => ({ ...prev, [orderId]: true }));
    }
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
    } finally {
      if (orderId) {
        setPrintingById((prev) => ({ ...prev, [orderId]: false }));
      }
    }
  };

  const handleViewDetails = (orderId) => {
    navigate(`/admin/orders/detail/${orderId}`);
  };

  return (
    <div className="hidden md:block">
      <table className="w-full table-auto shadow-md rounded-lg overflow-hidden theme-card border border-gray-100 dark:border-gray-700">
        <thead className="rounded-t-lg theme-muted">
          <tr>
            <th className="p-5 text-left rounded-tl-lg text-gray-800 dark:text-gray-100">
              {t("orderID")}
            </th>
            <th className="p-5 text-left text-gray-800 dark:text-gray-100">
              {t("customer")}
            </th>
            <th className="p-5 text-left text-gray-800 dark:text-gray-100">
              {t("payment")}
            </th>
            <th className="p-5 text-left text-gray-800 dark:text-gray-100">
              {t("status")}
            </th>
            <th className="p-5 text-left text-gray-800 dark:text-gray-100">
              {t("shippingCarrier", "Vận chuyển")}
            </th>
            <th className="p-5 text-left text-gray-800 dark:text-gray-100">
              {t("totalAmount")}
            </th>
            <th className="p-5 text-center rounded-tr-lg text-gray-800 dark:text-gray-100">
              {t("actions")}
            </th>
          </tr>
        </thead>
        <tbody>
          {listOrder.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="p-6 text-center text-sm text-gray-500 dark:text-gray-400"
              >
                {emptyMessage || t("noOrders", "Chưa có đơn hàng")}
              </td>
            </tr>
          ) : (
            listOrder.map((order) => (
              <tr
                key={order._id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
            <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-mainColor font-semibold">
              {order._id}
            </td>
              <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 font-semibold">
                <div className="flex items-center gap-4 text-gray-800 dark:text-gray-100">
                  <img
                    src={
                      order?.order_userId?.usr_avatar ||
                      "https://via.placeholder.com/50"
                    }
                    alt={order?.order_userId?.usr_name}
                    className="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700"
                  />
                  <span>{order?.order_userId?.usr_name}</span>
                </div>
              </td>
              <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 font-semibold">
                {order.order_payment.payment_method}
              </td>
              <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-left">
                <select
                  className={`px-3 py-1 text-sm rounded-full ${getStatusClass(
                    order.order_status
                  )} focus:outline-none`}
                  value={order.order_status}
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value)
                  }
                >
                  {statusOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      style={{
                        backgroundColor: "white",
                        color: "black",
                      }}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </td>
              <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 font-semibold">
                {order?.order_source === "pos" ? (
                  <span className="inline-flex px-3 py-1 rounded-full text-sm bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-100">
                    {t("directPurchase", "Mua trực tiếp")}
                  </span>
                ) : order?.logistic_id ? (
                  <div
                    className={`inline-flex flex-col px-3 py-1.5 rounded-full text-sm ${
                      Number(order.logistic_id.status_code) === -1
                        ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-100"
                        : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-100"
                    }`}
                  >
                    <span className="font-medium leading-tight">
                      {Number(order.logistic_id.status_code) === -1
                        ? t("logisticCanceled")
                        : t("logisticSent")}
                    </span>
                    <span className="text-[11px] leading-tight opacity-80">
                      GHTK: {getShippingStatusLabel(order)}
                    </span>
                  </div>
                ) : (
                  <span className="inline-flex px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    {t("logisticNotSent")}
                  </span>
                )}
              </td>
              <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200 font-semibold">
                {formatVND(order.order_checkout.totalCheckOut)}
              </td>
              <td className="p-5 border-b border-gray-100 dark:border-gray-800 text-center">
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleViewDetails(order._id)}
                    className="flex border cursor-pointer border-mainColor text-mainColor hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-full justify-center items-center gap-x-2 px-3 py-2"
                  >
                    {t("details")}
                  </button>
                  {order?.logistic_id?.label_id && (
                    <button
                      type="button"
                      onClick={() => handlePrintLabel(order)}
                      disabled={printingById[order._id]}
                      className="flex border border-emerald-500 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-full justify-center items-center gap-x-2 px-3 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {printingById[order._id]
                        ? t("printLabelLoading", "Đang tạo nhãn...")
                        : t("printLabel", "In nhãn")}
                    </button>
                  )}
                </div>
              </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default OrderTable;
