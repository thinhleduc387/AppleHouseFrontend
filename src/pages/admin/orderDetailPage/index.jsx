import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import OrderStatus from "../../../component/Profile/OrderStatus";
import { getOneOrderForAdmin } from "../../../config/api";
import { toast } from "react-toastify";
import { formatDate } from "../../../utils";
import { BsCoin } from "react-icons/bs";
import { useReactToPrint } from "react-to-print";
import { useTranslation } from "react-i18next";

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const { t } = useTranslation("order");
  const [orderDetail, setOrderDetail] = useState();
  const printRef = useRef();
  const logisticInfo = orderDetail?.logistic || orderDetail?.logistic_id;

  const formatCurrency = (value) =>
    (Number(value) || 0).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });

  const getTimeValue = (value) => {
    if (!value) return 0;
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
  };

  const formatDateTime = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return formatDate(value);
  };

  const logisticHistory =
    logisticInfo?.history
      ?.slice()
      .sort(
        (a, b) =>
          getTimeValue(b.action_time || b.created_at) -
          getTimeValue(a.action_time || a.created_at)
      ) || [];

  const formatWeight = (gram) => {
    const weightNumber = Number(gram);
    if (!weightNumber || Number.isNaN(weightNumber)) return "—";
    return `${(weightNumber / 1000).toFixed(2)} kg`;
  };

  const statusBadgeClass = (status) => {
    switch (status) {
      case "completed":
      case "delivered":
        return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-100";
      case "processing":
      case "confirmed":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-100";
      case "cancelled":
        return "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-100";
      case "shipped":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-100";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-100";
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: t("orderDetailTitle", "Chi tiết đơn"),
    onPrintError: (errorLocation, error) => {
      console.error(`Print error at ${errorLocation}:`, error);
    },
  });

  useEffect(() => {
    const fetchOrderDetail = async () => {
      const response = await getOneOrderForAdmin({ orderId });
      if (response.status === 200) {
        setOrderDetail(response.metadata);
      } else {
        toast.error(
          response.message ||
            t(
              "statusUpdateError",
              "Không thể cập nhật trạng thái. Vui lòng thử lại."
            )
        );
      }
    };
    fetchOrderDetail();
  }, [orderId, t]);

  const statusLabel = (status) => {
    if (!status) return t("ordered", "Đặt hàng");
    return t(
      status,
      status === "completed"
        ? t("completed", "Hoàn tất")
        : t("ordered", "Đặt hàng")
    );
  };

  return (
    <div className="p-4 lg:p-8 min-h-screen theme-surface transition-colors duration-200">
      <div className="theme-card rounded-md p-6 shadow-md mb-6 border theme-border">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="space-y-2">
            <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
              {t("orderNumber", { id: orderId })}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {t("orderDateLabel", "Ngày đặt")}: {" "}
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {formatDate(orderDetail?.createdAt || 0)}
              </span>{" "}
              •{" "}
              {t("productCount", {
                count: orderDetail?.order_products?.length || 0,
              })}
            </p>
          </div>
          <span
            className={`mt-4 md:mt-0 px-4 py-2 rounded-full text-sm font-bold ${statusBadgeClass(
              orderDetail?.order_status
            )}`}
          >
            {statusLabel(orderDetail?.order_status)}
          </span>
        </div>
        <div className="mt-6">
          <OrderStatus currentStatus={orderDetail?.order_status} />
        </div>
      </div>

      <div ref={printRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="theme-card rounded-md p-4 shadow-md border theme-border">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">
              {t("buyerInfo", "Thông tin người đặt")}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold">{t("customerName", "Họ tên")}:</span>{" "}
              {orderDetail?.order_userId?.usr_name ||
                t("unknownCustomer", "Khách không xác định")}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold">{t("customerEmail", "Email")}:</span>{" "}
              {orderDetail?.order_userId?.usr_email ||
                t("noEmail", "Không có email")}
            </p>
          </div>
          <div className="theme-card rounded-md p-4 shadow-md border theme-border no-print">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">
              {t("receiverInfo", "Thông tin người nhận")}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold">{t("customerName", "Họ tên")}:</span>{" "}
              {orderDetail?.order_shipping?.fullName || t("noName", "Không có tên")}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold">{t("phone", "Số điện thoại")}:</span>{" "}
              {orderDetail?.order_shipping?.phone || t("noPhone", "Không có số điện thoại")}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold">{t("address", "Địa chỉ")}:</span>{" "}
              {orderDetail?.order_shipping?.fullAddress ||
                t("noAddress", "Không có địa chỉ")}
            </p>
          </div>

          <div className="theme-card rounded-md p-4 shadow-md border theme-border no-print">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-800 dark:text-gray-100">
                {t("shippingInfo", "Thông tin vận chuyển")}
              </h3>
              <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-100 font-semibold">
                {logisticInfo?.provider?.toUpperCase() ||
                  t("notAvailable", "Chưa có")}
              </span>
            </div>
            {logisticInfo ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700 dark:text-gray-200">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("trackingCode", "Mã vận đơn")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {logisticInfo?.label_id || t("notAvailable", "Chưa có")}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("partnerCode", "Mã đối tác")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {logisticInfo?.partner_id || t("notAvailable", "Chưa có")}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("statusLabel", "Trạng thái")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {logisticInfo?.status_text ||
                        `${t("statusCode", "Mã")} ${
                          logisticInfo?.status_code ?? "—"
                        }`}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("lastUpdate", "Cập nhật gần nhất")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatDateTime(logisticInfo?.last_synced_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("shippingFee", "Phí vận chuyển")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatCurrency(logisticInfo?.ship_fee_only)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("insuranceFee", "Phí bảo hiểm")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatCurrency(logisticInfo?.insurance_fee)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("carrierTotal", "Tổng phí đối tác")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatCurrency(logisticInfo?.total_carrier_fee)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("codAmount", "Tiền thu hộ")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatCurrency(logisticInfo?.pick_money)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("declaredValue", "Giá trị khai giá")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatCurrency(logisticInfo?.declared_value)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("weight", "Khối lượng")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatWeight(logisticInfo?.weight)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("estimatedPickup", "Dự kiến lấy hàng")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {logisticInfo?.estimated_pick_time || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">
                      {t("estimatedDelivery", "Dự kiến giao")}
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {logisticInfo?.estimated_deliver_time || "—"}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-2">
                    {t("statusHistory", "Lịch sử trạng thái")}
                  </p>
                  {logisticHistory.length ? (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {logisticHistory.map((item, idx) => (
                        <div
                          key={`${item.action_time || item.created_at}-${idx}`}
                          className="p-3 rounded-md border theme-border bg-gray-50 dark:bg-gray-800"
                        >
                          <p className="font-semibold text-gray-800 dark:text-gray-100">
                            {item.status_text ||
                              `${t("statusCode", "Mã")} ${
                                item.status_code ?? "—"
                              }`}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDateTime(
                              item.action_time || item.created_at
                            )}
                          </p>
                          {(item.reason || item.reason_code) && (
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              {item.reason ||
                                t("reasonCode", {
                                  code: item.reason_code,
                                  defaultValue: `Reason code: ${item.reason_code}`,
                                })}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t("noHistory", "Chưa có lịch sử vận chuyển")}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t(
                  "noShippingInfo",
                  "Chưa có thông tin vận chuyển cho đơn này"
                )}
              </p>
            )}
          </div>

          <div className="theme-card rounded-md p-4 shadow-md border theme-border">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">
              {t("productList", "Danh sách sản phẩm")}
            </h3>
            {orderDetail?.order_products?.length ? (
              orderDetail.order_products.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center mb-4 border-b border-gray-100 dark:border-gray-800 pb-4 last:border-b-0 last:pb-0"
                >
                  <img
                    src={item?.thumb || "https://via.placeholder.com/50"}
                    alt={
                      item?.name || t("unknownProduct", "Sản phẩm không xác định")
                    }
                    className="w-16 h-16 rounded-md border border-gray-300 dark:border-gray-700"
                  />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                      {item?.name ||
                        t("unknownProduct", "Sản phẩm không xác định")}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {t("quantity", "Số lượng")}: {" "}
                      <span className="font-semibold">{item?.quantity || 0}</span>
                    </p>
                  </div>
                  <div className="ml-auto text-sm font-bold text-gray-800 dark:text-gray-100">
                    {(item?.priceAfterDiscount || 0).toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    })}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {t("noProducts", "Không có sản phẩm")}
              </p>
            )}
          </div>
        </div>

        <div className="theme-card rounded-md p-4 shadow-md border theme-border">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">
            {t("paymentInfo", "Thông tin thanh toán")}
          </h3>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
            <li className="flex justify-between">
              <span className="font-semibold">{t("total", "Tổng tiền")}</span>
              <span className="font-bold">
                {(orderDetail?.order_checkout?.totalPrice || 0).toLocaleString(
                  "vi-VN",
                  {
                    style: "currency",
                    currency: "VND",
                  }
                )}
              </span>
            </li>
            <li className="flex justify-between">
              <span>{t("directDiscount", "Giảm giá trực tiếp")}</span>
              <span>
                -
                {(orderDetail?.order_checkout?.productDiscount || 0).toLocaleString(
                  "vi-VN",
                  {
                    style: "currency",
                    currency: "VND",
                  }
                )}
              </span>
            </li>
            <li className="flex justify-between">
              <span>{t("voucherDiscount", "Giảm giá voucher")}</span>
              <span>
                -
                {(orderDetail?.order_checkout?.voucherDiscount || 0).toLocaleString(
                  "vi-VN",
                  {
                    style: "currency",
                    currency: "VND",
                  }
                )}
              </span>
            </li>
            <li className="flex justify-between">
              <span>{t("shippingFee", "Phí vận chuyển")}</span>
              <span>
                {orderDetail?.order_checkout?.feeShip ||
                  formatCurrency(orderDetail?.order_checkout?.feeShip)}
              </span>
            </li>
            <li className="flex justify-between text-base no-print">
              <span>{t("loyaltyPoints", "Điểm tích lũy")}</span>
              <span className="flex items-center font-semibold text-yellow-500">
                <BsCoin color="#e5a624" className="mr-2" />+
                {(orderDetail?.order_checkout?.accLoyalPoint || 0).toLocaleString(
                  "vi-VN"
                )}
              </span>
            </li>
          </ul>
          <hr className="my-4 border-gray-200 dark:border-gray-700" />
          <div className="flex justify-between font-bold text-gray-800 dark:text-gray-100">
            <span className="text-lg">{t("grandTotal", "Thành tiền")}</span>
            <span className="text-lg text-red-500">
              {(orderDetail?.order_checkout?.totalCheckOut || 0).toLocaleString(
                "vi-VN",
                {
                  style: "currency",
                  currency: "VND",
                }
              )}
            </span>
          </div>
          <div className="mt-4 no-print">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-2">
              {t("paymentMethod", "Phương thức thanh toán")}
            </p>
            <div className="flex items-center">
              <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                {orderDetail?.order_payment?.payment_method ||
                  t("unknownValue", "Không xác định")}
              </span>
              <span className="ml-auto text-sm font-bold text-green-600 dark:text-green-300">
                {orderDetail?.order_payment?.status || t("unknownValue", "Không xác định")}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-end mb-4 mt-3">
        <button
          onClick={handlePrint}
          className="bg-blue-500 dark:bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
        >
          {t("printInvoice", "In hóa đơn")}
        </button>
      </div>
    </div>
  );
};

export default OrderDetailPage;
