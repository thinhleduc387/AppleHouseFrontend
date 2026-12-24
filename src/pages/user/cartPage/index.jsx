import React, { useEffect, useMemo, useRef, useState } from "react";
import { getCartItemList, getShowCartForLocal } from "../../../config/api";
import { useSelector } from "react-redux";
import CartEmpty from "../../../component/Cart/CartEmpty";
import CartItem from "../../../component/Cart/CartItem";
import CheckOut from "../../../component/Cart/CheckOut";
import CheckoutInfo from "../../../component/Cart/CheckoutInfo";
import { IoIosArrowBack } from "react-icons/io";
import PaymentMethod from "../../../component/Cart/PaymentMethod";
import { RiDeleteBin6Line } from "react-icons/ri";
import CartItemCheckout from "../../../component/Cart/CartItemCheckout";
import CartBookerInformation from "../../../component/Cart/CartBookerInformation";
import { useTranslation } from "react-i18next";
import { formatVND } from "../../../utils";
import { FaChevronRight } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";

const CartPage = () => {
  const { t } = useTranslation("cart");
  const userId = useSelector((state) => state.account?.user?._id);
  const isAuthenticated = useSelector(
    (state) => state.account?.isAuthenticated
  );

  const user = useSelector((state) => state.account?.user);

  const [cartItems, setCartItems] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCheckout, setIsCheckout] = useState(false);
  const localCartItems = useSelector((state) => state.cart?.localCartItems);
  const [cartItemSelected, setCartItemsSelected] = useState([]);
  const [isVoucherOpen, setIsVoucherOpen] = useState(false);
  const [useLoyalPoints, setUseLoyalPoints] = useState(false);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  console.log("🚀 ~ CartPage ~ cartItemSelected:", cartItemSelected);
  const accLoyalPoint =
    useSelector((state) => state.account?.user?.loyalPoint) || 0;
  const bottomBarRef = useRef(null);
  const [bottomBarOffset, setBottomBarOffset] = useState(0);

  const selectedTotal = useMemo(
    () =>
      cartItemSelected.reduce((sum, item) => {
        const price = item?.priceAfterDiscount ?? item?.price ?? 0;
        const quantity = item?.quantity ?? 0;
        return sum + price * quantity;
      }, 0),
    [cartItemSelected]
  );

  useEffect(() => {
    if (isCheckout !== false) {
      return;
    }
    const getShowCart = async () => {
      try {
        setLoading(true);
        const response = userId
          ? await getCartItemList(userId)
          : await getShowCartForLocal({ carts: localCartItems });

        if (response.status === 200) {
          setCartItems(response.metadata);
        } else {
          throw new Error("Failed to fetch cart items");
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };

    getShowCart();
  }, [userId, localCartItems, isCheckout]);

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return undefined;

    const updateOffset = () => {
      const footerRect = footer.getBoundingClientRect();
      const overlap = Math.max(0, window.innerHeight - footerRect.top);
      const nextOffset = Math.min(overlap, footerRect.height);
      setBottomBarOffset((prev) => (prev === nextOffset ? prev : nextOffset));
    };

    updateOffset();
    window.addEventListener("scroll", updateOffset, { passive: true });
    window.addEventListener("resize", updateOffset);

    return () => {
      window.removeEventListener("scroll", updateOffset);
      window.removeEventListener("resize", updateOffset);
    };
  }, []);

  const handleCheckout = () => {
    setIsCheckout(false);
  };

  const handleCheckAll = () => {
    if (isSummaryLoading) return;
    setIsSelectAll((prev) => !prev);
  };

  return (
    <div
      className={`pt-4 sm:pt-6 bg-[#f3f4f6] dark:bg-gray-900 ${
        !isCheckout ? "pb-40 sm:pb-6" : "pb-6"
      }`}
    >
      {isSummaryLoading && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 text-gray-700 dark:text-gray-200">
            <span className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Đang cập nhật giỏ hàng...</span>
          </div>
        </div>
      )}
      {loading ? (
        <div className="flex items-center justify-center h-[50vh]">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 dark:border-blue-400 border-solid"></div>
        </div>
      ) : cartItems.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:col-span-2">
            <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-md font-bold overflow-y-auto">
              {!isCheckout ? (
                <>
                  <div className="flex items-center gap-3 text-sm sm:text-base">
                    <input
                      type="checkbox"
                      checked={isSelectAll}
                      onChange={() => handleCheckAll()}
                      disabled={isSummaryLoading}
                      className={`w-4 h-4 ${
                        isSummaryLoading ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                    />
                    {t("selectAll")} ({selectedProducts.length}/
                    {cartItems.length})
                  </div>
                  <button className="text-gray-600 hover:text-red-600 self-end sm:self-auto">
                    <RiDeleteBin6Line className="w-6 h-6" />
                  </button>
                </>
              ) : (
                <a
                  onClick={() => {
                    setIsCheckout(false);
                  }}
                  className="text-blue-500 dark:text-blue-400 flex flex-row items-center cursor-pointer hover:text-blue-600 dark:hover:text-blue-300"
                >
                  <IoIosArrowBack className="text-blue-500 dark:text-blue-400" />
                  <span>{t("backToCart")}</span>
                </a>
              )}
            </div>

            <div className="p-3 sm:p-4 mt-3 flex flex-col gap-4 bg-white rounded-md overflow-hidden">
              <div className="space-y-4 ">
                {!isCheckout &&
                  cartItems.map((cartItem) => (
                    <CartItem
                      isSelectAll={isSelectAll}
                      key={cartItem.skuId}
                      cartItem={cartItem}
                      setSelectedProducts={setSelectedProducts}
                      setCartItems={setCartItems}
                      isCheckout={isCheckout}
                      setCartItemsSelected={setCartItemsSelected}
                      isSummaryLoading={isSummaryLoading}
                    />
                  ))}
                {isCheckout &&
                  cartItemSelected.map((cartItem) => (
                    <CartItemCheckout
                      key={cartItem.skuId}
                      cartItem={cartItem}
                    />
                  ))}
              </div>
            </div>
            {isCheckout && (
              <>
                <CartBookerInformation />

                <div className="mt-4">
                  <CheckoutInfo onSubmit={handleCheckout} />
                </div>

                <div className="mt-4 ">
                  <PaymentMethod />
                </div>
              </>
            )}
          </div>

          {cartItems.length > 0 && (
            <div
              className={
                isCheckout || isVoucherOpen ? "block" : "hidden lg:block"
              }
            >
              <CheckOut
                products_order={cartItemSelected}
                userId={userId}
                onCheckout={() => setIsCheckout(true)}
                onContinueShopping={() => setIsCheckout(false)}
                isCheckout={isCheckout}
                useLoyalPoints={useLoyalPoints}
                setUseLoyalPoints={setUseLoyalPoints}
                isVoucherOpen={isVoucherOpen}
                setIsVoucherOpen={setIsVoucherOpen}
                setIsSummaryLoading={setIsSummaryLoading}
              />
            </div>
          )}
        </div>
      ) : (
        <CartEmpty />
      )}

      {!isCheckout && cartItems.length > 0 && (
        <div
          ref={bottomBarRef}
          className="fixed left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-3 lg:hidden"
          style={{ bottom: `${bottomBarOffset}px` }}
        >
          <div className="space-y-3">
            {cartItemSelected.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setIsVoucherOpen(true)}
                  disabled={isSummaryLoading}
                  className={`w-full flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 ${
                    isSummaryLoading ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px]">
                      {isSummaryLoading ? (
                        <span className="inline-block h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        "%"
                      )}
                    </span>
                    {t("selectOrEnterOffer")}
                  </span>
                  <FaChevronRight className="text-gray-400" />
                </button>

                <div className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                    <BsCoin size={16} color="#E5A624" />
                    <span>
                      {t("usePoints", {
                        points: accLoyalPoint,
                        amount: formatVND(accLoyalPoint),
                      })}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUseLoyalPoints(!useLoyalPoints)}
                    disabled={isSummaryLoading}
                    className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${
                      useLoyalPoints
                        ? "bg-blue-600"
                        : "bg-gray-300 dark:bg-gray-600"
                    } ${isSummaryLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                    aria-pressed={useLoyalPoints}
                  >
                    {isSummaryLoading ? (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      </span>
                    ) : (
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
                          useLoyalPoints ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    )}
                  </button>
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-100">
                <input
                  type="checkbox"
                  checked={isSelectAll}
                  onChange={handleCheckAll}
                  disabled={isSummaryLoading}
                  className={`w-4 h-4 ${
                    isSummaryLoading ? "cursor-not-allowed" : "cursor-pointer"
                  }`}
                />
                {t("selectAll")}
              </label>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {t("totalPrice")}
                  </div>
                  <div className="text-red-500 dark:text-red-400 font-bold text-base">
                    {formatVND(selectedTotal)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCheckout(true)}
                  disabled={cartItemSelected.length === 0}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold text-white ${
                    cartItemSelected.length === 0
                      ? "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
                      : "bg-red-500 hover:bg-red-600 dark:bg-red-500 dark:hover:bg-red-600"
                  }`}
                >
                  {t("checkoutWithCount", { count: cartItemSelected.length })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="py-5"></div>
    </div>
  );
};

export default CartPage;
