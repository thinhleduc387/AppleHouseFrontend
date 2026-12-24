import React, { useEffect, useState, useCallback, useRef } from "react";
import { formatVND } from "../../utils";
import { createOrder, getCheckout, getShippingFee } from "../../config/api";
import { BsCoin } from "react-icons/bs";
import { FaChevronRight } from "react-icons/fa";
import VoucherSideBar from "./VoucherSidebar";
import { useDispatch, useSelector } from "react-redux";
import { loadStripe } from "@stripe/stripe-js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { setHiddenChatBot } from "../../redux/slices/chatBotSlice";
import { setCheckoutValue } from "../../redux/slices/checkoutSlice";
import { useTranslation } from "react-i18next";
import { setHiddenChatUser } from "../../redux/slices/chatUserSlice";

const stripePromise = loadStripe(
  "pk_test_51QIm5tAz954xg8ieJMNAloyxbeBbsLt9YaVak4sFrSh93vs4vTJfNlWbbA0wcOWXZSK2vVvw2bqewWpPbiC8WSaK00xz976rWR"
);

const CheckOut = ({
  products_order,
  userId,
  onCheckout,
  onContinueShopping,
  isCheckout,
  useLoyalPoints: useLoyalPointsProp,
  setUseLoyalPoints: setUseLoyalPointsProp,
  isVoucherOpen: isVoucherOpenProp,
  setIsVoucherOpen: setIsVoucherOpenProp,
  setIsSummaryLoading: setIsSummaryLoadingProp,
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation("cart");
  const navigate = useNavigate();
  const { checkoutValue, guestInformation } = useSelector(
    (state) => state.checkout
  );
  const checkoutValueRef = useRef(checkoutValue);
  const accLoyalPointDisplay =
    checkoutValue?.accLoyalPoint != null ? checkoutValue.accLoyalPoint : 0;
  console.log("🚀 ~ CheckOut ~ checkoutValue:", checkoutValue);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [isShippingFeeLoading, setIsShippingFeeLoading] = useState(false);
  const accLoyalPoint = useSelector((state) => state.account?.user?.loyalPoint);
  const [internalUseLoyalPoints, setInternalUseLoyalPoints] = useState(false);
  const useLoyalPoints =
    typeof useLoyalPointsProp === "boolean"
      ? useLoyalPointsProp
      : internalUseLoyalPoints;
  const selectedVoucher = useSelector(
    (state) => state.checkout.selectedVoucher
  );
  const selectedVoucherDetails = useSelector(
    (state) => state.checkout.selectedVoucherDetails
  );
  const [internalVoucherOpen, setInternalVoucherOpen] = useState(false);
  const isSidebarOpen =
    typeof isVoucherOpenProp === "boolean"
      ? isVoucherOpenProp
      : internalVoucherOpen;
  const setSidebarOpen = setIsVoucherOpenProp || setInternalVoucherOpen;
  const cartId = useSelector((state) => state.cart._id);
  const { orderMethodPayment, orderAddress, orderNote } = useSelector(
    (state) => state.checkout
  );
  const [metadata, setMetadata] = useState(null);
  const data = {
    cartId,
    userId,
    products_order,
    shop_discount: selectedVoucher,
    user_address: orderAddress,
    payment_method: orderMethodPayment,
    isUseLoyalPoint: useLoyalPoints,
    orderNote,
  };

  const toggleOpenSideBar = (value) => {
    setSidebarOpen(value);
  };

  const updateSummaryLoading = useCallback(
    (value) => {
      setIsSummaryLoading(value);
      if (typeof setIsSummaryLoadingProp === "function") {
        setIsSummaryLoadingProp(value);
      }
    },
    [setIsSummaryLoadingProp]
  );

  const updateUseLoyalPoints = (nextValue) => {
    if (typeof setUseLoyalPointsProp === "function") {
      setUseLoyalPointsProp(nextValue);
      return;
    }
    setInternalUseLoyalPoints(nextValue);
  };

  useEffect(() => {
    checkoutValueRef.current = checkoutValue;
  }, [checkoutValue]);

  useEffect(() => {
    dispatch(setHiddenChatBot(isSidebarOpen));
    dispatch(setHiddenChatUser(isSidebarOpen));
  }, [dispatch, isSidebarOpen]);

  useEffect(() => {
    const handleCheckOut = async () => {
      updateSummaryLoading(true);
      try {
        const response = await getCheckout({
          products_order,
          userId,
          shop_discount: selectedVoucher,
          isUseLoyalPoint: useLoyalPoints,
        });
        if (response.status === 200) {
          const prev = checkoutValueRef.current || {};
          const next = response.metadata.checkOut_order;
          const feeShip = prev.feeShip || next.feeShip || 0;
          const totalCheckOut =
            (next.totalPrice || 0) -
            (next.productDiscount || 0) -
            (next.voucherDiscount || 0) -
            (next.usedLoyalPoint || 0) +
            feeShip;
          setMetadata(response?.metadata?.metadata);
          dispatch(
            setCheckoutValue({
              ...next,
              feeShip,
              totalCheckOut,
            })
          );
        }
      } catch (error) {
        console.error("Failed to fetch checkout data:", error.message);
      } finally {
        updateSummaryLoading(false);
      }
    };

    handleCheckOut();
  }, [
    products_order,
    userId,
    selectedVoucher,
    useLoyalPoints,
    updateSummaryLoading,
  ]);

  const fetchShippingFee = useCallback(
    async (baseCheckout) => {
      const cityOrProvince = orderAddress?.city || orderAddress?.province;
      if (
        !orderAddress ||
        !cityOrProvince ||
        !orderAddress.district ||
        !orderAddress.ward
      ) {
        setIsShippingFeeLoading(false);
        updateSummaryLoading(false);
        return 0;
      }

      const checkoutBase = baseCheckout || checkoutValueRef.current || {};

      try {
        updateSummaryLoading(true);
        setIsShippingFeeLoading(true);
        const feeRes = await getShippingFee({
          shipping: orderAddress,
          items: products_order,
          value:
            checkoutBase.totalCheckOut ||
            checkoutBase.totalPrice ||
            checkoutBase.totalAmount ||
            0,
        });
        const meta = feeRes?.metadata || {};
        const feeValue =
          meta?.fee?.fee ??
          meta?.fee ??
          meta?.ship_fee_only ??
          meta?.main_fee ??
          0;
        const feeShip = Number(feeValue) || 0;

        const baseTotal =
          (checkoutBase.totalPrice || 0) -
          (checkoutBase.productDiscount || 0) -
          (checkoutBase.voucherDiscount || 0) -
          (checkoutBase.usedLoyalPoint || 0);

        dispatch(
          setCheckoutValue({
            ...checkoutBase,
            feeShip,
            totalCheckOut: baseTotal + feeShip,
          })
        );

        return feeShip;
      } catch (err) {
        console.error("Failed to get shipping fee", err?.message || err);
        toast.warn("Không lấy được phí vận chuyển, tạm tính 0đ");
        return 0;
      } finally {
        setIsShippingFeeLoading(false);
        updateSummaryLoading(false);
      }
    },
    [orderAddress, products_order, dispatch, updateSummaryLoading]
  );

  useEffect(() => {
    if (isCheckout) {
      fetchShippingFee(checkoutValueRef.current);
    }
  }, [isCheckout, fetchShippingFee]);

  const handleCheckout = async () => {
    if (isProcessing) return;

    console.log("🚀 ~ handleCheckout ~ orderAddress:", orderAddress);
    if (!orderAddress) {
      toast.error("Vui lòng chọn địa chỉ giao hàng");
      return;
    }
    const resolvedGuestInformation = !userId
      ? {
          name: guestInformation?.name?.trim() || "",
          phone: guestInformation?.phone?.trim() || "",
          email: guestInformation?.email?.trim() || "",
        }
      : guestInformation;

    if (!userId) {
      if (
        !resolvedGuestInformation?.name ||
        !resolvedGuestInformation?.phone ||
        !resolvedGuestInformation?.email
      ) {
        toast.error(t("guestInfoRequired"));
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(resolvedGuestInformation.email)) {
        toast.error(t("invalidEmail"));
        return;
      }
    }

    try {
      setIsProcessing(true);
      const feeShip =
        (checkoutValue?.feeShip ?? 0) || (await fetchShippingFee());

      const response = await createOrder({
        guestInformation: resolvedGuestInformation,
        cartId,
        userId,
        products_order,
        shop_discount: selectedVoucher,
        user_payment: null,
        user_address: orderAddress,
        payment_method: orderMethodPayment,
        isUseLoyalPoint: useLoyalPoints,
        orderNote,
        shipping_fee: feeShip,
      });

      const { sessionId, order } = response.metadata;

      if (!sessionId && order) {
        // xóa hàng ở local storage
        if (!userId) {
          let cart = JSON.parse(localStorage.getItem("cart"));
          const purchasedSkuIds = order.order_products.map(
            (item) => item.skuId
          );
          const updatedCart = cart.filter(
            (item) => !purchasedSkuIds.includes(item.skuId)
          );
          localStorage.setItem("cart", JSON.stringify(updatedCart));
        }

        navigate(`/order/order-success/${order?.order_trackingNumber}`);
        return;
      }

      // Lưu trackingNumber vào localStorage để check sau
      if (order?.order_trackingNumber) {
        localStorage.setItem('pending_order_tracking', order.order_trackingNumber);
      }

      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({
        sessionId: sessionId,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || error?.message || t("paymentError");
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const renderLevelBenefit = (metadata) => {
    if (!metadata || !metadata.points_multiplier) return null;
    return `Đã áp dụng tích điểm x${metadata.points_multiplier} cho hạng của bạn`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-md p-4 sm:p-5 shadow-md w-full lg:sticky lg:top-[calc(var(--header-height,90px)+16px)]">
      {products_order.length > 0 && (
        <div
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-gray-100 px-4 py-3 rounded-md cursor-pointer"
          onClick={() => toggleOpenSideBar(true)}
        >
          <span className="text-gray-800 dark:text-gray-100 text-sm font-medium flex items-center gap-2">
            <span className="bg-red-500 dark:bg-red-600 text-white px-2 py-1 rounded-full text-xs">
              %
            </span>
            {t("selectOrEnterOffer")}
          </span>
          <FaChevronRight className="text-gray-500 dark:text-gray-400" />
        </div>
      )}

      {selectedVoucherDetails.length > 0 && (
        <div className="mt-3 rounded-md border border-red-100 bg-red-50/60 px-4 py-3">
          <h3 className="text-xs font-semibold text-red-700 mb-2">
            {t("appliedVouchers")}
          </h3>
          <div className="flex flex-wrap gap-2">
            {selectedVoucherDetails.map((voucher) => (
              <span
                key={voucher?._id || voucher?.discount_code}
                className="inline-flex items-center gap-1 rounded-full bg-white text-red-600 text-xs font-semibold px-3 py-1 border border-red-100"
              >
                {voucher?.discount_name ||
                  voucher?.discount_code ||
                  t("voucherDiscount")}
                {voucher?.discount_code && (
                  <span className="text-[10px] text-red-500/70">
                    ({voucher.discount_code})
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {products_order.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-6 border border-gray-200 dark:border-gray-700 rounded-md px-4 py-3">
          <div className="flex items-center gap-3">
            <BsCoin size={24} color="#E5A624" />
            <span className="text-gray-600 dark:text-gray-300 text-sm font-medium">
              Sủ dụng {accLoyalPoint} điểm ~( {formatVND(accLoyalPoint)} )
            </span>
          </div>
          <div
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
              useLoyalPoints
                ? "bg-blue-600 dark:bg-blue-500"
                : "bg-gray-300 dark:bg-gray-600"
            } ${
              isSummaryLoading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
            }`}
            onClick={() =>
              !isSummaryLoading && updateUseLoyalPoints(!useLoyalPoints)
            }
          >
            {isSummaryLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white dark:bg-gray-900 rounded-full shadow-md transform transition-transform duration-300 ${
                  useLoyalPoints ? "translate-x-6" : "translate-x-0"
                }`}
              />
            )}
          </div>
        </div>
      )}

      {isSummaryLoading && (
        <div className="mt-4 flex items-center justify-end gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span className="h-4 w-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
          <span>Đang cập nhật...</span>
        </div>
      )}

      <ul className="text-gray-800 dark:text-gray-100 mt-6 space-y-4">
        <li className="flex justify-between text-sm sm:text-base">
          {t("totalPrice")}
          <span className="font-bold">
            {formatVND(checkoutValue.totalPrice)}
          </span>
        </li>
        <hr className="border-gray-200 dark:border-gray-700" />
        <li className="flex justify-between text-sm sm:text-base">
          {t("productDiscount")}
          <span className="font-bold">
            {formatVND(checkoutValue.productDiscount)}
          </span>
        </li>
        <hr className="border-gray-200 dark:border-gray-700" />
        <li className="flex justify-between text-sm sm:text-base">
          {t("voucherDiscount")}
          <span className="font-bold">
            {formatVND(checkoutValue.voucherDiscount)}
          </span>
        </li>
        <hr className="border-gray-200 dark:border-gray-700" />
        <li className="flex justify-between text-sm sm:text-base">
          {t("shippingFee")}
          <span className="font-bold">
            {isShippingFeeLoading ? (
              <span className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="h-3 w-3 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                <span>Đang tính...</span>
              </span>
            ) : (
              formatVND(checkoutValue.feeShip)
            )}
          </span>
        </li>
        <hr className="border-gray-200 dark:border-gray-700" />
        <li className="flex justify-between text-sm sm:text-base">
          {t("loyaltyPoints")}
          <span className="font-bold flex items-center">
            <BsCoin color="#e5a624" className="mr-2" />+
            <span className="ml-1">
              {accLoyalPointDisplay.toLocaleString("vi-VN")}
            </span>
          </span>
        </li>
        <hr className="border-gray-200 dark:border-gray-700" />
        <li className="flex justify-between text-sm sm:text-base">
          {t("amountToPay")}
          <span className="text-red-500 dark:text-red-400 font-bold">
            {formatVND(checkoutValue.totalCheckOut)}
          </span>
        </li>
      </ul>
      {metadata && (
        <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-4 font-medium text-right">
          **{renderLevelBenefit(metadata)}
        </p>
      )}
      <div className="mt-8 space-y-2">
        {isCheckout ? (
          <button
            type="button"
            onClick={handleCheckout}
            disabled={isProcessing || products_order.length === 0}
            className={`text-sm px-4 py-2.5 w-full font-semibold tracking-wide rounded-md ${
              isProcessing || products_order.length === 0
                ? "bg-gray-400 dark:bg-gray-600 text-white cursor-not-allowed"
                : "bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
            }`}
          >
            {isProcessing ? t("processing") : t("placeOrder")}
          </button>
        ) : (
          <button
            type="button"
            onClick={onCheckout}
            disabled={products_order.length === 0}
            className={`text-sm px-4 py-2.5 w-full font-semibold tracking-wide rounded-md ${
              products_order.length === 0
                ? "bg-gray-400 dark:bg-gray-600 text-white cursor-not-allowed"
                : "bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white"
            }`}
          >
            {t("confirmOrder")}
          </button>
        )}
        <button
          type="button"
          onClick={onContinueShopping}
          className="text-sm px-4 py-2.5 w-full font-semibold tracking-wide bg-transparent text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {t("continueShopping")}
        </button>
      </div>

      <VoucherSideBar
        isOpen={isSidebarOpen}
        setIsOpen={toggleOpenSideBar}
        products_order={products_order}
        isUseLoyalPoint={useLoyalPoints}
      />
    </div>
  );
};

export default CheckOut;
