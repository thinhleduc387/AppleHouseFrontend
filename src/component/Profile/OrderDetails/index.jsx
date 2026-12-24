import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OrderStatus from "../OrderStatus";
import { cancelOrder, getOneOrder, getShopSetting } from "../../../config/api";
import { toast } from "react-toastify";
import { formatDate } from "../../../utils";
import { BsCoin } from "react-icons/bs";
import LogisticMapModal from "../../Logistic/LogisticMapModal";

const OrderDetails = () => {
  const { orderId } = useParams();
  const [orderDetail, setOrderDetail] = useState();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [shopSetting, setShopSetting] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const navigate = useNavigate();
  const logisticInfo = orderDetail?.logistic || orderDetail?.logistic_id;
  const logisticStatus =
    logisticInfo?.status_text ||
    (logisticInfo?.status_code
      ? `Mã ${logisticInfo.status_code}`
      : "Chưa có trạng thái");
  const formatLogisticDate = (value) => {
    if (!value) return "Chưa có thời gian dự kiến";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Chưa có thời gian dự kiến";
    return formatDate(date);
  };
  const logisticShipFee =
    logisticInfo?.total_carrier_fee ??
    logisticInfo?.ship_fee_only ??
    orderDetail?.order_checkout?.feeShip ??
    0;
  const formatCurrency = (value) =>
    (Number(value) || 0).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });

  const buildPickAddress = () => {
    const parts = [
      logisticInfo?.pick_address,
      logisticInfo?.pick_ward,
      logisticInfo?.pick_district,
      logisticInfo?.pick_province,
    ]
      .filter((p) => p && p.trim().length > 0)
      .join(", ");
    if (parts) return parts;
    if (orderDetail?.order_shipping?.pick_address)
      return orderDetail.order_shipping.pick_address;
    return shopSetting?.address || "";
  };

  const shopPickAddress = buildPickAddress();
  console.log("Order detail pick address:", shopPickAddress);

  useEffect(() => {
    if (orderDetail) {
      console.log("Order detail data:", orderDetail);
    }
  }, [orderDetail]);
  const cancellableStatuses = ["confirmed", "processing"];
  const blockedLogisticCodes = [3, 4, 5, 6, 10, 20, 45, 410];
  const isBlockedByLogistic =
    logisticInfo?.status_code != null &&
    blockedLogisticCodes.includes(Number(logisticInfo.status_code));
  const isOrderCancellable =
    cancellableStatuses.includes(orderDetail?.order_status) &&
    !isBlockedByLogistic;

  useEffect(() => {
    const fetchOrderDetail = async () => {
      const response = await getOneOrder({ orderId });
      if (response.status === 200) {
        setOrderDetail(response.metadata);
      } else {
        toast.error(response.message);
      }
    };
    fetchOrderDetail();
  }, [orderId]);

  useEffect(() => {
    const fetchShopSetting = async () => {
      try {
        const res = await getShopSetting();
        if (res.status === 200) {
          setShopSetting(res.metadata);
        }
      } catch (error) {
        console.error("Failed to fetch shop setting:", error);
      }
    };
    if (!logisticInfo?.pick_address) {
      fetchShopSetting();
    }
  }, [logisticInfo?.pick_address]);

  const handleCancelOrder = async () => {
    setIsCancelling(true);
    try {
      const response = await cancelOrder({ orderId });
      if (response.status === 200) {
        toast.success("Đã hủy đơn hàng thành công");
        navigate("/profile/order-list");
      } else {
        toast.error(response.message || "Không thể hủy đơn hàng");
      }
    } catch (error) {
      toast.error("Đã xảy ra lỗi khi hủy đơn hàng");
    } finally {
      setIsCancelling(false);
      setShowCancelModal(false);
    }
  };

  const Modal = ({ isOpen, onClose, onConfirm, orderId }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 max-w-md w-full mx-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">
            Xác nhận hủy đơn hàng
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-6">
            Bạn có chắc chắn muốn hủy đơn hàng #{orderId} không? Hành động này
            không thể hoàn tác.
          </p>
          <p className="text-sm sm:text-base text-red-600 dark:text-red-400 mb-6">
            Lưu ý: Khi xóa đơn toàn bộ voucher, điểm thích lũy bạn đã sử dụng sẽ
            không thể hoàn tác
          </p>
          <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
            <button
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onClose}
              disabled={isCancelling}
            >
              Không, giữ lại
            </button>
            <button
              className="px-4 py-2 bg-red-500 dark:bg-red-600 text-white rounded-md hover:bg-red-600 dark:hover:bg-red-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              onClick={onConfirm}
              disabled={isCancelling}
            >
              {isCancelling ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Đang hủy...
                </>
              ) : (
                "Có, hủy đơn"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 lg:p-8 min-h-screen bg-[#f3f4f6] dark:bg-gray-900">
      {/* Header và trạng thái đơn hàng */}
      <div className="bg-white dark:bg-gray-800 rounded-md p-4 sm:p-6 shadow-md mb-6">
        {/* Ngày, loại đơn hàng, số lượng sản phẩm */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="space-y-2">
            <p className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-100">
              Đơn hàng #{orderId}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Ngày đặt:{" "}
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {formatDate(orderDetail?.createdAt || 0)}
              </span>{" "}
              • {orderDetail?.order_products?.length || 0} sản phẩm
            </p>
          </div>
          <span
            className={`mt-2 md:mt-0 px-4 py-2 rounded-full text-xs sm:text-sm font-bold ${
              orderDetail?.order_status === "completed"
                ? "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400"
                : orderDetail?.order_status === "processing"
                ? "bg-yellow-100 dark:bg-yellow-900/50 text-yellow-600 dark:text-yellow-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            {orderDetail?.order_status === "completed"
              ? "Hoàn tất"
              : orderDetail?.order_status === "processing"
              ? "Đang xử lý"
              : "Đặt hàng"}
          </span>
        </div>

        {/* Trạng thái đơn hàng */}
        <div className="mt-6">
          <OrderStatus currentStatus={orderDetail?.order_status} />
        </div>
      </div>

      {/* Main content: Thông tin người nhận, danh sách sản phẩm và thanh toán */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Thông tin người nhận và danh sách sản phẩm */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-md p-4 shadow-md">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">
              Thông tin người nhận
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {orderDetail?.order_shipping?.fullName}
              </span>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {orderDetail?.order_shipping?.phone}
              </span>
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {orderDetail?.order_shipping?.fullAddress}
              </span>
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-md p-4 shadow-md">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">
              Thông tin vận chuyển
            </h3>
            <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
              <p>
                <span className="font-medium">Trạng thái:</span>{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {logisticStatus}
                </span>
              </p>
              <p>
                <span className="font-medium">Dự kiến giao:</span>{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {formatLogisticDate(logisticInfo?.estimated_deliver_time)}
                </span>
              </p>
              <p>
                <span className="font-medium">Tổng phí vận chuyển:</span>{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {formatCurrency(logisticShipFee)}
                </span>
              </p>
              <p>
                <span className="font-medium">Lần đồng bộ gần nhất:</span>{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                  {logisticInfo?.last_synced_at
                    ? formatDate(logisticInfo.last_synced_at)
                    : "—"}
                </span>
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsMapOpen(true)}
                  className="px-3 py-2 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Theo dõi trên bản đồ
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-md p-4 shadow-md">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">
              Danh sách sản phẩm
            </h3>
            {orderDetail?.order_products?.map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 sm:flex-row sm:items-center mb-4"
              >
                <img
                  src={item.thumb}
                  alt={item.name}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-md border border-gray-300 dark:border-gray-700 dark:brightness-90"
                />
                <div className="sm:ml-4">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                    {item.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Số lượng:{" "}
                    <span className="font-semibold text-gray-800 dark:text-gray-100">
                      {item.quantity}
                    </span>
                  </p>
                </div>
                <div className="sm:ml-auto text-sm font-bold text-gray-800 dark:text-gray-100">
                  {item.priceAfterDiscount.toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Thông tin thanh toán */}
        <div className="bg-white dark:bg-gray-800 rounded-md p-4 shadow-md">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">
            Thông tin thanh toán
          </h3>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
            <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                Tổng tiền
              </span>
              <span className="font-bold text-gray-800 dark:text-gray-100">
                {orderDetail?.order_checkout?.totalPrice?.toLocaleString(
                  "vi-VN",
                  {
                    style: "currency",
                    currency: "VND",
                  }
                )}
              </span>
            </li>
            <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>Giảm giá trực tiếp</span>
              <span>
                -
                {orderDetail?.order_checkout?.productDiscount?.toLocaleString(
                  "vi-VN",
                  {
                    style: "currency",
                    currency: "VND",
                  }
                )}
              </span>
            </li>
            <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>Giảm giá voucher</span>
              <span>
                -
                {orderDetail?.order_checkout?.voucherDiscount?.toLocaleString(
                  "vi-VN",
                  {
                    style: "currency",
                    currency: "VND",
                  }
                )}
              </span>
            </li>
            <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>Phí vận chuyển</span>
              <span>{formatCurrency(logisticShipFee)}</span>
            </li>
            <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-base">
              <span>Điểm tích lũy</span>
              <span className="flex items-center font-semibold text-yellow-500 dark:text-yellow-400">
                <BsCoin color="#e5a624" dark:color="#facc15" className="mr-2" />
                +
                {orderDetail?.order_checkout?.accLoyalPoint?.toLocaleString(
                  "vi-VN"
                )}
              </span>
            </li>
          </ul>
          <hr className="my-4 border-gray-200 dark:border-gray-700" />
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between font-bold text-gray-800 dark:text-gray-100">
            <span className="text-lg">Thành tiền</span>
            <span className="text-lg text-red-500 dark:text-red-400">
              {orderDetail?.order_checkout?.totalCheckOut?.toLocaleString(
                "vi-VN",
                {
                  style: "currency",
                  currency: "VND",
                }
              )}
            </span>
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-2">
              Phương thức thanh toán
            </p>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                {orderDetail?.order_payment.payment_method}
              </span>
              <span className="text-sm font-bold text-green-600 dark:text-green-400">
                {orderDetail?.order_payment.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Nút "Hủy đơn" */}
      {isOrderCancellable && (
        <div className="mt-6 flex justify-end">
          <button
            className="bg-red-500 dark:bg-red-600 text-white text-sm px-6 py-2 rounded-md hover:bg-red-600 dark:hover-bg-red-700 shadow disabled:opacity-60 disabled:cursor-not-allowed w-full sm:w-auto"
            onClick={() => setShowCancelModal(true)}
            disabled={!isOrderCancellable}
          >
            Hủy đơn
          </button>
        </div>
      )}

      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelOrder}
        orderId={orderId}
      />
      <LogisticMapModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        startAddress={shopPickAddress}
        destinationAddress={orderDetail?.order_shipping?.fullAddress}
        trackingNumber={
          orderDetail?.order_trackingNumber || logisticInfo?.label_id
        }
      />
    </div>
  );
};

export default OrderDetails;
