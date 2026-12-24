import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Plus, Check, Info, AlertTriangle } from "lucide-react";
import {
  getListVoucherAvailable,
  getCheckout,
  getListVoucherPrivate,
} from "../../config/api";
import VoucherDetailsModal from "./VoucherDetailsModal";
import { useDispatch, useSelector } from "react-redux";
import { formatVND } from "../../utils";
import {
  setSelectedVoucher,
  setSelectedVoucherDetails,
} from "../../redux/slices/checkoutSlice";
import { useNavigate } from "react-router-dom";

const VoucherSideBar = ({
  isOpen,
  setIsOpen,
  products_order,
  isUseLoyalPoint,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [vouchers, setVouchers] = useState([]);
  const [unAvailableVoucher, setUnAvailableVoucher] = useState([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedVoucherDetail, setSelectedVoucherDetail] = useState(null);
  const userId = useSelector((state) => state.account?.user?._id);
  const [previewCheckout, setPreviewCheckout] = useState({});
  const [codeSearch, setCodeSearch] = useState();
  const [privateVouchers, setPrivateVouchers] = useState([]);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [portalRoot, setPortalRoot] = useState(null);
  const selectedVoucher = useSelector(
    (state) => state.checkout.selectedVoucher
  );
  const selectedVoucherDetails = useSelector(
    (state) => state.checkout.selectedVoucherDetails
  );

  const isAuthenticated = useSelector(
    (state) => state.account?.isAuthenticated
  );

  const handleCheckOut = async (products_order, userId, shop_discount) => {
    if (!products_order.length) {
      setPreviewCheckout({});
      setIsPreviewLoading(false);
      return;
    }
    setIsPreviewLoading(true);
    try {
      const response = await getCheckout({
        products_order,
        userId,
        shop_discount,
        isUseLoyalPoint,
      });
      if (response.status === 200) {
        setPreviewCheckout(response.metadata.checkOut_order);
      }
    } catch (error) {
      console.error("Failed to fetch checkout data:", error.message);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isOpen]);

  useEffect(() => {
    const getListVoucherAvailableFunc = async (userId, products) => {
      const response = await getListVoucherAvailable({ userId, products });
      setVouchers(response.metadata.availableDiscounts);
      setUnAvailableVoucher(response.metadata.unAvailableDiscounts);
    };
    getListVoucherAvailableFunc(userId, products_order);
    handleCheckOut(products_order, userId, selectedVoucher);
  }, [products_order, userId]);

  useEffect(() => {
    handleCheckOut(products_order, userId, selectedVoucher);
  }, [selectedVoucher]);

  const handleOfferToggle = (voucher) => {
    const voucherId = voucher?._id;
    if (!voucherId) return;

    if (selectedVoucher.includes(voucherId)) {
      dispatch(
        setSelectedVoucher(selectedVoucher.filter((id) => id !== voucherId))
      );
      dispatch(
        setSelectedVoucherDetails(
          selectedVoucherDetails.filter((item) => item?._id !== voucherId)
        )
      );
    } else {
      dispatch(setSelectedVoucher([...selectedVoucher, voucherId]));
      if (!selectedVoucherDetails.some((item) => item?._id === voucherId)) {
        dispatch(setSelectedVoucherDetails([...selectedVoucherDetails, voucher]));
      }
    }
  };

  const handleViewDetails = (e, voucher) => {
    e.stopPropagation();
    setSelectedVoucherDetail(voucher);
    setDetailsOpen(true);
  };

  const closeDetails = () => {
    setDetailsOpen(false);
    setSelectedVoucherDetail(null);
  };

  const handleClose = () => {
    if (selectedVoucher.length > 0 || selectedVoucherDetails.length > 0) {
      dispatch(setSelectedVoucher([])); // Reset selected vouchers
      dispatch(setSelectedVoucherDetails([]));
    }
    setIsOpen(false);
  };

  const handleSubmit = () => {
    setIsOpen(false);
  };

  const handleFindVoucher = async () => {
    const response = await getListVoucherPrivate({ code: codeSearch });
    setPrivateVouchers(response.metadata);
  };

  const VoucherItem = ({ voucher, isAvailable = true }) => (
    <div
      onClick={() => isAvailable && handleOfferToggle(voucher)}
      className={`group flex items-start gap-3 p-4 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md ${
        isAvailable
          ? selectedVoucher.includes(voucher._id)
            ? "bg-red-50 dark:bg-red-900/50 border-2 border-red-500 dark:border-red-400"
            : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
          : "bg-gray-100 dark:bg-gray-700 opacity-75"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isAvailable
            ? selectedVoucher.includes(voucher._id)
              ? "bg-red-500 dark:bg-red-400"
              : "bg-red-50 dark:bg-red-900/50"
            : "bg-gray-300 dark:bg-gray-600"
        }`}
      >
        {isAvailable ? (
          <span
            className={`font-medium ${
              selectedVoucher.includes(voucher._id)
                ? "text-white"
                : "text-red-500 dark:text-red-400"
            }`}
          >
            %
          </span>
        ) : (
          <AlertTriangle className="w-4 h-4 text-gray-500 dark:text-gray-400" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-5">
            {voucher.discount_name}
          </p>
          <button
            onClick={(e) => handleViewDetails(e, voucher)}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors"
          >
            <Info className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        {voucher.discount_description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-5">
            {voucher.discount_description}
          </p>
        )}
        {!isAvailable && (
          <p className="text-sm text-red-500 dark:text-red-400 mt-1 leading-5">
            Không đủ điều kiện áp dụng
          </p>
        )}
      </div>
      {isAvailable && (
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
            selectedVoucher.includes(voucher._id)
              ? "bg-red-500 dark:bg-red-400"
              : "border-2 border-gray-300 dark:border-gray-700 group-hover:border-gray-400 dark:group-hover:border-gray-600"
          }`}
        >
          {selectedVoucher.includes(voucher._id) ? (
            <Check className="w-4 h-4 text-white" />
          ) : (
            <Plus className="w-4 h-4 text-gray-400 dark:text-gray-500" />
          )}
        </div>
      )}
    </div>
  );

  if (!isOpen || !portalRoot) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[300] overflow-hidden">
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-sm transition-opacity duration-300"
        onClick={handleClose}
      />

      <div className="absolute right-0 top-0 h-full w-full sm:w-[480px] bg-white dark:bg-gray-800 shadow-2xl flex flex-col z-[310]">
            {/* Header - Always visible */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                Khuyến mãi và ưu đãi
              </h2>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Search Section - Scrolls with content but sticks at top */}
            <div className="flex-1 overflow-y-auto">
              {isAuthenticated && (
                <div className="sticky top-0 z-10 bg-white p-4">
                  <div className="bg-gray-50 rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={codeSearch}
                        onChange={(e) => setCodeSearch(e.target.value)}
                        placeholder="Nhập mã giảm giá của bạn tại đây nhé"
                        className="w-full bg-transparent text-sm placeholder:text-gray-500 focus:outline-none"
                      />
                      <button
                        onClick={handleFindVoucher}
                        className="px-4 py-2 text-xs font-medium text-white bg-red-500 rounded-r-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
                      >
                        Tìm kiếm
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Scrollable Content */}
              <div className="px-4 pb-4">
                {privateVouchers.length > 0 && (
                  <>
                    <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 mb-4">
                      Tìm kiếm
                    </h3>
                    <div className="space-y-3 mb-6">
                      {privateVouchers.map((voucher) => (
                        <VoucherItem
                          key={voucher._id}
                          voucher={voucher}
                          isAvailable={
                            !unAvailableVoucher.some(
                              (uv) => uv._id === voucher._id
                            )
                          }
                        />
                      ))}
                    </div>
                  </>
                )}

                {isAuthenticated && (
                  <h3 className="text-base font-semibold mb-4">
                    Voucher khả dụng
                  </h3>
                )}
                {vouchers.length > 0 ? (
                  <div className="space-y-3 mb-6">
                    {vouchers.map((voucher) => (
                      <VoucherItem
                        key={voucher._id}
                        voucher={voucher}
                        isAvailable={
                          !unAvailableVoucher.some(
                            (uv) => uv._id === voucher._id
                          )
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    {isAuthenticated ? (
                      <>
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <AlertTriangle className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-600 font-medium text-center">
                          Hiện tại chưa có voucher nào
                        </p>
                        <p className="text-sm text-gray-500 mt-1 text-center">
                          Vui lòng quay lại sau để nhận thêm ưu đãi
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                          <svg
                            className="w-8 h-8 text-red-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        </div>
                        <p className="text-gray-600 font-medium text-center">
                          Đăng nhập để xem voucher
                        </p>
                        <p className="text-sm text-gray-500 mt-1 text-center">
                          Nhận ngay ưu đãi hấp dẫn cho đơn hàng của bạn
                        </p>
                        <button
                          onClick={() => navigate("/login")}
                          className="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors duration-200 shadow-sm hover:shadow-md"
                        >
                          Đăng nhập ngay
                        </button>
                      </>
                    )}
                  </div>
                )}

                {unAvailableVoucher.length > 0 && (
                  <>
                    <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100 mb-4 mt-8">
                      Voucher không khả dụng
                    </h3>
                    <div className="space-y-3">
                      {unAvailableVoucher.map((voucher) => (
                        <VoucherItem
                          key={voucher._id}
                          voucher={voucher}
                          isAvailable={false}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Footer - Always visible */}
            <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-lg">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Đã chọn {selectedVoucher.length} khuyến mãi và ưu đãi
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-2xl font-bold text-red-500 dark:text-red-400">
                    {isPreviewLoading ? (
                      <span className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <span className="h-4 w-4 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin" />
                        <span>Đang cập nhật...</span>
                      </span>
                    ) : (
                      formatVND(previewCheckout.totalCheckOut)
                    )}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {isPreviewLoading
                      ? "Đang tính khuyến mãi..."
                      : `Tiết kiệm ${formatVND(previewCheckout.voucherDiscount)}`}
                  </p>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={isPreviewLoading}
                  className={`bg-red-500 dark:bg-red-600 text-white px-8 py-3 rounded-lg font-medium transition-colors shadow-sm ${
                    isPreviewLoading
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:bg-red-600 dark:hover:bg-red-700 hover:shadow-md"
                  }`}
                >
                  {isPreviewLoading ? "Đang cập nhật..." : "Xác nhận"}
                </button>
              </div>
            </div>
          </div>

          <VoucherDetailsModal
            isOpen={detailsOpen}
            onClose={closeDetails}
            voucher={selectedVoucherDetail}
          />
    </div>,
    portalRoot
  );
};

export default VoucherSideBar;
