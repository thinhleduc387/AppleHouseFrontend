import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  checkoutReviewAdmin,
  createOrderByAdminPos,
  getAllProduct,
  getProduct,
  getUserByContact,
  getShopSetting,
} from "../../../config/api";
import Loading from "../../../component/Loading";
import { toast } from "react-toastify";
import { formatVND } from "../../../utils/format";
import { useTranslation } from "react-i18next";
import { FiSearch, FiPlus, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const ITEMS_PER_PAGE = 8;

const PosOrderPage = () => {
  const { t } = useTranslation("order");
  const navigate = useNavigate();
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactResult, setContactResult] = useState(null);
  const [isFindingCustomer, setIsFindingCustomer] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  console.log("🚀 ~ PosOrderPage ~ productSearch:", productSearch);
  const [productResults, setProductResults] = useState([]);
  console.log("🚀 ~ PosOrderPage ~ productResults:", productResults);
  const [productSkuMap, setProductSkuMap] = useState({});
  const [productSkuLoading, setProductSkuLoading] = useState({});
  const [selectedSkuBySpu, setSelectedSkuBySpu] = useState({});
  const [selectedItems, setSelectedItems] = useState([]);
  console.log("🚀 ~ PosOrderPage ~ selectedItems:", selectedItems);
  const [isProductLoading, setIsProductLoading] = useState(false);
  const [checkoutPreview, setCheckoutPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [orderNote, setOrderNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shopSetting, setShopSetting] = useState(null);
  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const transferAmount = checkoutPreview?.checkOut_order?.totalCheckOut || 0;
  const paymentSetting = shopSetting?.extra?.payment || {};
  const bankId = paymentSetting.bankId || import.meta.env.VITE_BANK_ID;
  const bankAccount =
    paymentSetting.bankAccount || import.meta.env.VITE_BANK_ACCOUNT;
  const bankName =
    paymentSetting.bankAccountName || import.meta.env.VITE_BANK_NAME;
  const bankTemplate =
    paymentSetting.bankTemplate ||
    import.meta.env.VITE_BANK_TEMPLATE ||
    "compact2";
  const bankAddInfoPrefix =
    paymentSetting.bankAddInfoPrefix ||
    import.meta.env.VITE_BANK_ADD_INFO ||
    "POS";
  const paymentDate = new Date().toLocaleDateString("vi-VN");
  const customerNameForNote = (
    contactName ||
    contactResult?.user?.usr_name ||
    ""
  ).trim();
  const noteIdentity =
    customerNameForNote || contactPhone || contactEmail || "";
  const addInfoBase = [bankAddInfoPrefix, noteIdentity, paymentDate]
    .filter(Boolean)
    .join(" ");
  const hasBankConfig = Boolean(bankId && bankAccount);
  const qrParams = new URLSearchParams();
  if (transferAmount > 0) {
    qrParams.set("amount", String(Math.round(transferAmount)));
  }
  if (addInfoBase) {
    qrParams.set("addInfo", addInfoBase);
  }
  if (bankName) {
    qrParams.set("accountName", bankName);
  }
  const qrUrl =
    hasBankConfig && transferAmount > 0
      ? `https://img.vietqr.io/image/${bankId}-${bankAccount}-${bankTemplate}.png?${qrParams.toString()}`
      : null;

  const userId = contactResult?.user?._id || null;
  const getSkuDisplayPrice = (sku, fallbackPrice = 0) => {
    const rawPrice = sku?.sku_price;
    if (rawPrice && typeof rawPrice === "object") {
      const resolved =
        rawPrice.priceAfterDiscount ?? rawPrice.originalPrice ?? fallbackPrice;
      return Number(resolved || 0);
    }
    return Number(rawPrice ?? fallbackPrice ?? 0);
  };

  const productItemsPayload = useMemo(
    () =>
      selectedItems.map((item) => ({
        skuId: item.skuId,
        spuId: item.spuId,
        quantity: item.quantity,
        priceAfterDiscount: item.priceAfterDiscount,
        originalPrice: item.originalPrice,
        discount: item.discountValue,
        promotionId: item.promotionId || null,
      })),
    [selectedItems]
  );

  const handleFindCustomer = async () => {
    const normalizedEmail = contactEmail.trim();
    const normalizedPhone = contactPhone.trim();
    setContactResult(null);
    setContactName("");
    if (!normalizedEmail && !normalizedPhone) {
      toast.error(t("posSearchHint", "Vui lòng nhập email hoặc số điện thoại"));
      return;
    }
    if (normalizedEmail && !isValidEmail(normalizedEmail)) {
      toast.error(t("posInvalidEmail", "Email không hợp lệ"));
      return;
    }
    setIsFindingCustomer(true);
    try {
      const response = await getUserByContact({
        email: normalizedEmail || undefined,
        phone: normalizedPhone || undefined,
      });
      if (response?.metadata?.user) {
        setContactResult(response.metadata);
        setContactName(response.metadata.user?.usr_name || "");
        toast.success(t("posCustomerFound", "Đã tìm thấy khách hàng"));
      } else {
        setContactResult(null);
        toast.info(
          t(
            "posNewCustomerNote",
            "Không tìm thấy, sẽ tạo tài khoản mới khi đặt hàng"
          )
        );
      }
    } catch (error) {
      console.error("Find customer error:", error);
      toast.error(error?.response?.data?.message || t("statusUpdateError"));
    } finally {
      setIsFindingCustomer(false);
    }
  };

  const handleSearchProducts = async () => {
    setIsProductLoading(true);
    try {
      const response = await getAllProduct({
        search: productSearch,
        page: 1,
        limit: ITEMS_PER_PAGE,
      });
      setProductResults(response?.metadata?.products || []);
    } catch (error) {
      console.error("Search products error:", error);
      toast.error(t("posProductSearchError", "Không tìm được sản phẩm"));
    } finally {
      setIsProductLoading(false);
    }
  };

  const loadSkuList = async (spuId) => {
    if (productSkuMap[spuId] || productSkuLoading[spuId]) return;
    setProductSkuLoading((prev) => ({ ...prev, [spuId]: true }));
    try {
      const response = await getProduct(spuId);
      const skuList = response?.metadata?.sku_list || [];
      setProductSkuMap((prev) => ({ ...prev, [spuId]: skuList }));
    } catch (error) {
      console.error("Load sku error:", error);
      toast.error(t("posSkuError", "Không tải được SKU"));
    } finally {
      setProductSkuLoading((prev) => ({ ...prev, [spuId]: false }));
    }
  };

  const handleAddItem = (product, skuId) => {
    const skuList = productSkuMap[product._id] || [];
    const sku = skuList.find((item) => item._id === skuId);
    if (!sku) {
      toast.error(t("posSkuMissing", "Vui lòng chọn SKU"));
      return;
    }
    const priceInfo =
      sku?.sku_price && typeof sku.sku_price === "object"
        ? sku.sku_price
        : {
            originalPrice: sku?.sku_price || product.product_price || 0,
            discountValue: 0,
            priceAfterDiscount: sku?.sku_price || product.product_price || 0,
          };
    setSelectedItems((prev) => {
      const existing = prev.find((item) => item.skuId === sku._id);
      if (existing) {
        return prev.map((item) =>
          item.skuId === sku._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          spuId: product._id,
          skuId: sku._id,
          skuName: sku.sku_name,
          name: product.product_name,
          originalPrice: priceInfo.originalPrice,
          priceAfterDiscount: priceInfo.priceAfterDiscount,
          discountValue: priceInfo.discountValue || 0,
          promotionId: priceInfo.promotionId,
          quantity: 1,
        },
      ];
    });
  };

  const handleQuantityChange = (skuId, value) => {
    const quantity = Math.max(1, Number(value) || 1);
    setSelectedItems((prev) =>
      prev.map((item) => (item.skuId === skuId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveItem = (skuId) => {
    setSelectedItems((prev) => prev.filter((item) => item.skuId !== skuId));
  };

  const refreshPreview = useCallback(async () => {
    if (!productItemsPayload.length) {
      setCheckoutPreview(null);
      return;
    }
    setPreviewLoading(true);
    try {
      const response = await checkoutReviewAdmin({
        userId,
        products_order: productItemsPayload,
        shop_discount: [],
        isUseLoyalPoint: false,
        shipping_fee: 0,
      });
      setCheckoutPreview(response?.metadata || null);
    } catch (error) {
      console.error("Preview error:", error);
      setCheckoutPreview(null);
    } finally {
      setPreviewLoading(false);
    }
  }, [productItemsPayload, userId]);

  useEffect(() => {
    refreshPreview();
  }, [refreshPreview]);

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
    fetchShopSetting();
  }, []);

  const handleSubmitOrder = async () => {
    const normalizedEmail = contactEmail.trim();
    const normalizedPhone = contactPhone.trim();
    const normalizedName = contactName.trim();
    if (!normalizedEmail) {
      toast.error(t("posRequireEmail", "Email là bắt buộc"));
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      toast.error(t("posInvalidEmail", "Email không hợp lệ"));
      return;
    }
    if (!productItemsPayload.length) {
      toast.error(t("posEmptyCart", "Chưa có sản phẩm"));
      return;
    }
    setIsSubmitting(true);
    try {
      const resolvedNote =
        paymentMethod === "BANK_TRANSFER"
          ? `Thanh toán chuyển khoản${orderNote ? ` - ${orderNote}` : ""}`
          : orderNote;

      const response = await createOrderByAdminPos({
        customer: {
          email: normalizedEmail,
          phone: normalizedPhone || null,
          name: normalizedName || null,
        },
        products_order: productItemsPayload,
        shop_discount: [],
        orderNote: resolvedNote,
        shipping_fee: 0,
        user_address: {},
      });

      const order = response?.metadata?.order;
      toast.success(t("posOrderSuccess", "Tạo đơn thành công"));
      if (order?._id) {
        navigate(`/admin/orders/detail/${order._id}`);
      }
      setSelectedItems([]);
      setCheckoutPreview(null);
    } catch (error) {
      console.error("Create order error:", error);
      toast.error(
        error?.response?.data?.message ||
          t("statusUpdateError", "Không thể tạo đơn")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 sm:px-8 py-6 rounded-2xl shadow-lg mb-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                {t("posCreateTitle", "Lên đơn tại quầy")}
              </h1>
              <p className="text-blue-100 text-sm">
                {t(
                  "posCreateSubtitle",
                  "Tạo đơn nhanh cho khách mua trực tiếp"
                )}
              </p>
            </div>
            <div className="text-xs text-blue-100/90 bg-white/10 px-3 py-1 rounded-full">
              {t("posPaymentCod", "Tiền mặt")} •{" "}
              {t("posPaymentTransfer", "Chuyển khoản")}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="theme-card border theme-border rounded-2xl p-6 shadow-sm bg-white/90 dark:bg-gray-900/80 backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                  {t("customer", "Khách hàng")}
                </h2>
                {contactResult?.metrics?.current_level && (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full">
                    {t("memberLevel", "Hạng thành viên")}:{" "}
                    {contactResult.metrics.current_level.display_name ||
                      contactResult.metrics.current_level.name}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    {t("customerEmail", "Email")}
                  </label>
                  <input
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full mt-1 rounded-lg border theme-border px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    placeholder="email@example.com"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    {t("phone", "Số điện thoại")}
                  </label>
                  <input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full mt-1 rounded-lg border theme-border px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    placeholder="0123 456 789"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    {t("customerName", "Họ tên")}
                  </label>
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full mt-1 rounded-lg border theme-border px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    placeholder={t("customerName", "Họ tên")}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <button
                  onClick={handleFindCustomer}
                  disabled={isFindingCustomer}
                  className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-colors disabled:opacity-60"
                >
                  <FiSearch />
                  {t("posFindCustomer", "Tìm khách hàng")}
                </button>
              </div>
            </div>

            <div className="theme-card border theme-border rounded-2xl p-6 shadow-sm bg-white/90 dark:bg-gray-900/80 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
                {t("productList", "Danh sách sản phẩm")}
              </h2>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4 rounded-2xl border theme-border bg-slate-50/70 dark:bg-gray-900/60 p-3">
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="flex-1 min-w-[240px] rounded-xl border theme-border px-4 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  placeholder={t("posProductSearch", "Tìm sản phẩm")}
                />
                <button
                  onClick={handleSearchProducts}
                  className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-xl hover:bg-gray-800 transition-colors"
                >
                  <FiSearch />
                  {t("search", "Tìm")}
                </button>
              </div>
              {isProductLoading ? (
                <div className="py-10 flex justify-center">
                  <Loading />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {productResults.map((product) => {
                    const skuList = productSkuMap[product._id] || [];
                    const isSkuLoading = productSkuLoading[product._id];
                    const selectedSkuId = selectedSkuBySpu[product._id] || "";
                    return (
                      <div
                        key={product._id}
                        className="border theme-border rounded-xl p-4 bg-white dark:bg-gray-900 shadow-sm"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1 min-w-0">
                              <div className="font-semibold text-gray-800 dark:text-gray-100 break-words whitespace-normal leading-snug">
                                {product.product_name}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              onClick={() => loadSkuList(product._id)}
                              className="text-sm px-3 py-2 rounded-lg border theme-border bg-white/80 dark:bg-gray-900/60 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                            >
                              {isSkuLoading
                                ? t("loading", "Đang tải...")
                                : t("posLoadSku", "Tải SKU")}
                            </button>
                            <select
                              className="w-full sm:w-auto min-w-[200px] rounded-lg border theme-border px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                              value={selectedSkuId}
                              disabled={!skuList.length}
                              onChange={(e) =>
                                setSelectedSkuBySpu((prev) => ({
                                  ...prev,
                                  [product._id]: e.target.value,
                                }))
                              }
                            >
                              <option value="" disabled>
                                {t("posSelectSku", "Chọn SKU")}
                              </option>
                              {skuList.map((sku) => (
                                <option key={sku._id} value={sku._id}>
                                  {sku.sku_name || sku._id} -{" "}
                                  {formatVND(
                                    getSkuDisplayPrice(
                                      sku,
                                      product?.product_price
                                    )
                                  )}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() =>
                                handleAddItem(product, selectedSkuId)
                              }
                              disabled={!skuList.length || !selectedSkuId}
                              className="inline-flex items-center gap-2 bg-emerald-500 text-white px-3 py-2 rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-60"
                            >
                              <FiPlus />
                              {t("posAddProduct", "Thêm")}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {!productResults.length && (
                    <div className="text-sm text-gray-500">
                      {t("posNoProducts", "Chưa có sản phẩm phù hợp")}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:sticky lg:top-6 h-fit">
            <div className="theme-card border theme-border rounded-2xl p-6 shadow-sm bg-white/90 dark:bg-gray-900/80 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
                {t("posCart", "Giỏ POS")}
              </h2>
              {selectedItems.length === 0 ? (
                <div className="text-sm text-gray-500">
                  {t("posEmptyCart", "Chưa có sản phẩm")}
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {selectedItems.map((item) => (
                    <div
                      key={item.skuId}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <div className="font-semibold text-gray-800 dark:text-gray-100">
                          {item.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.skuName || item.skuId}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleQuantityChange(item.skuId, e.target.value)
                          }
                          className="w-20 rounded-lg border theme-border px-2 py-1 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                        />
                        <div className="text-right">
                          <div className="text-sm font-semibold text-red-500 dark:text-red-400">
                            {formatVND(item.priceAfterDiscount)}
                          </div>
                          {item.discountValue > 0 && (
                            <div className="text-xs text-gray-500 line-through">
                              {formatVND(item.originalPrice)}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item.skuId)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="theme-card border theme-border rounded-2xl p-6 shadow-sm bg-white/90 dark:bg-gray-900/80 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
                {t("paymentInfo", "Thông tin thanh toán")}
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    {t("posPaymentMethod", "Phương thức thanh toán")}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full mt-1 rounded-lg border theme-border px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  >
                    <option value="COD">
                      {t("posPaymentCod", "Tiền mặt")}
                    </option>
                    <option value="BANK_TRANSFER">
                      {t("posPaymentTransfer", "Chuyển khoản")}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-600 dark:text-gray-300">
                    {t("orderNote", "Ghi chú")}
                  </label>
                  <textarea
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    className="w-full mt-1 rounded-lg border theme-border px-3 py-2 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    rows={3}
                  />
                </div>
                {paymentMethod === "BANK_TRANSFER" && (
                  <div className="rounded-xl border theme-border bg-blue-50/70 dark:bg-blue-950/40 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                        {t("posTransferQrTitle", "QR chuyển khoản")}
                      </h3>
                      <span className="text-xs text-gray-500 dark:text-gray-300">
                        {formatVND(transferAmount)}
                      </span>
                    </div>
                    {qrUrl ? (
                      <div className="flex flex-col items-center gap-3">
                        <img
                          src={qrUrl}
                          alt={t("posTransferQrAlt", "QR chuyển khoản")}
                          className="w-48 h-48 rounded-lg border border-white/60 shadow-sm bg-white"
                          loading="lazy"
                        />
                        <div className="w-full text-xs text-gray-600 dark:text-gray-200 space-y-1">
                          <div className="flex justify-between">
                            <span>{t("posBankName", "Ngân hàng")}</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-100">
                              {bankId}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>{t("posBankAccount", "Số tài khoản")}</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-100">
                              {bankAccount}
                            </span>
                          </div>
                          {bankName && (
                            <div className="flex justify-between">
                              <span>
                                {t("posBankAccountName", "Chủ tài khoản")}
                              </span>
                              <span className="font-semibold text-gray-800 dark:text-gray-100">
                                {bankName}
                              </span>
                            </div>
                          )}
                          {addInfoBase && (
                            <div className="flex justify-between">
                              <span>{t("posTransferNote", "Nội dung")}</span>
                              <span className="font-semibold text-gray-800 dark:text-gray-100">
                                {addInfoBase}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-amber-600 dark:text-amber-300">
                        {hasBankConfig
                          ? t(
                              "posTransferQrNoAmount",
                              "Chưa có số tiền để tạo QR"
                            )
                          : t(
                              "posTransferQrMissing",
                              "Chưa cấu hình thông tin chuyển khoản"
                            )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="theme-card border theme-border rounded-2xl p-6 shadow-sm bg-white/90 dark:bg-gray-900/80 backdrop-blur">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
                {t("total", "Tổng tiền")}
              </h2>
              {previewLoading ? (
                <div className="flex justify-center py-8">
                  <Loading />
                </div>
              ) : checkoutPreview?.checkOut_order ? (
                <div className="space-y-3 text-sm text-gray-700 dark:text-gray-200">
                  <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/40 p-4 space-y-2">
                    <div className="flex justify-between">
                      <span>{t("total", "Tổng tiền")}</span>
                      <span>
                        {formatVND(checkoutPreview.checkOut_order.totalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("directDiscount", "Giảm giá trực tiếp")}</span>
                      <span>
                        -
                        {formatVND(
                          checkoutPreview.checkOut_order.productDiscount
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t("voucherDiscount", "Giảm giá voucher")}</span>
                      <span>
                        -
                        {formatVND(
                          checkoutPreview.checkOut_order.voucherDiscount
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between font-semibold text-base">
                    <span>{t("grandTotal", "Thành tiền")}</span>
                    <span className="text-blue-700 dark:text-blue-300">
                      {formatVND(checkoutPreview.checkOut_order.totalCheckOut)}
                    </span>
                  </div>
                  {checkoutPreview?.metadata?.points_multiplier && (
                    <div className="text-xs text-emerald-600">
                      {t("posPointMultiplier", {
                        value: checkoutPreview.metadata.points_multiplier,
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-gray-500">
                  {t("posEmptyCart", "Chưa có sản phẩm")}
                </div>
              )}
              <button
                onClick={handleSubmitOrder}
                disabled={isSubmitting || !selectedItems.length}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                {t("posPlaceOrder", "Đặt hàng")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PosOrderPage;
