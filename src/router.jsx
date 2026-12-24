import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAccount } from "./redux/slices/accountSlice";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// Layouts
import MasterLayout from "./layout/userLayout";
import AdminLayout from "./layout/adminLayout";

// Pages
import HomePage from "./pages/user/homePage";
import { LoginPage } from "./modules/auth";
import ForgotPasswordPage from "./pages/user/forgotPasswordPage";
import ResetPasswordPage from "./pages/user/resetPasswordPage";
import ProductPage from "./pages/user/productPage";
import DetailProduct from "./pages/user/detailProduct";
import CartPage from "./pages/user/cartPage";
import ProfilePage from "./pages/user/profilePage";
import RequireAuth from "./component/Auth/RequireAuth";

// Admin Pages (commented out, can be added later)
import DashBoard from "./pages/admin/dashBoard";

import OrderHistory from "./component/Profile/OrderList"; // Thêm trang OrderHistory
import { ROUTERS } from "./utils/router";
import Info from "./component/Profile/Info";
import Address from "./component/Profile/Address";
import SearchPage from "./pages/user/searchPage";
import AddProductPage from "./pages/admin/addProductPage";
import StockPage from "./pages/admin/stockPage";
import FlashSalePage from "./pages/admin/flashSalePage";
import FlashSaleCreate from "./pages/admin/flashSaleCreate";
import EventPage from "./pages/admin/eventPage";
import EventCreate from "./pages/admin/eventCreate";
import VoucherPage from "./pages/admin/voucherPage";
import VoucherCreate from "./pages/admin/voucherCreate";
import OrderPage from "./pages/admin/orderPage";
import PosOrderPage from "./pages/admin/posOrderPage";
import DetailsReviewPage from "./pages/admin/detailsReviewPage";
import OrderDetails from "./component/Profile/OrderDetails";
import OrderSuccess from "./pages/user/order/OrderSuccess";
import OrderFailed from "./pages/user/order/OrderFailed";
import OrderDetailPage from "./pages/admin/orderDetailPage";
import PromotionPage from "./pages/user/eventPage";
import AccessDenied from "./pages/Other/AccessDenyPage";
import SearchByImagePage from "./pages/user/searchByImagePage";
import NotFound from "./pages/Other/NotFound";
import RolePermission from "./pages/admin/rolePermission";
import CustomerPage from "./pages/admin/userPage";
import UserPage from "./pages/admin/userPage";
import CategoryCreate from "./pages/admin/categoryCreate";
import CategoryPage from "./pages/admin/categoryPage";
import AdminProfilePage from "./pages/admin/adminProfilePage";
import TopProductPage from "./pages/admin/topProductPage";
import ChangePass from "./component/Profile/ChangePass";
import StatictisPage from "./pages/admin/StatisticPromotions";
import ReviewPage from "./pages/admin/reviewPage";
import StorageVoucher from "./component/Profile/StorageVoucher";
import { setTheme } from "./redux/slices/themeSlice";
import OrderGuest from "./pages/user/orderGuest";
import OrderGuestDetails from "./pages/user/oderGuestDetails";
import NotificationStorage from "./component/Profile/Notifications";
import ChatPage from "./pages/admin/chatPage";
import LevelUserPage from "./pages/admin/LevelUserPage";
import PageBuilder from "./pages/admin/pageBuilder";
import ShopSettingPage from "./pages/admin/shopSettingPage";
import AdminContentEditor from "./pages/admin/contentManager";
import AdminLanding from "./pages/admin/adminLanding";
import {
  CommentRulesPage,
  GeneralTermsPage,
  PersonalDataPolicyPage,
  PurchaseGuidePage,
} from "./pages/user/contentPage";
import { registerUser } from "./socket";

// Scroll page to top on every route change (handles footer links too)
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return null;
};

const RouterCustom = () => {
  const dispatch = useDispatch();
  const account = useSelector((state) => state.account);
  const { theme } = useSelector((state) => state.theme);
  const user_id = localStorage.getItem("user_id");
  const access_token = localStorage.getItem("access_token");
  useEffect(() => {
    // Áp dụng theme từ localStorage khi tải ứng dụng
    const savedTheme = localStorage.getItem("theme") || "light";
    dispatch(setTheme(savedTheme));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchAccount());
    if (user_id && access_token) registerUser(user_id, access_token);
  }, [dispatch, user_id, access_token]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* User Routes */}
        <Route path="/" element={<MasterLayout />}>
          <Route path={ROUTERS.USER.HOME} element={<HomePage />} />
          <Route path={ROUTERS.USER.LOGIN} element={<LoginPage />} />
          <Route
            path={ROUTERS.USER.FORGOT_PASSWORD}
            element={<ForgotPasswordPage />}
          />
          <Route
            path={ROUTERS.USER.RESET_PASSWORD}
            element={<ResetPasswordPage />}
          />
          <Route
            path={ROUTERS.USER.HOME + "/:categorySlug"}
            element={<ProductPage />}
          />
          <Route
            path={ROUTERS.USER.HOME + "/tim-kiem"}
            element={<SearchPage />}
          />
          <Route
            path={ROUTERS.USER.SEARCH_BY_IMAGE}
            element={<SearchByImagePage />}
          />
          <Route
            path={ROUTERS.USER.GENERAL_TERMS}
            element={<GeneralTermsPage />}
          />
          <Route
            path={ROUTERS.USER.PURCHASE_GUIDE}
            element={<PurchaseGuidePage />}
          />
          <Route
            path={ROUTERS.USER.PERSONAL_DATA_POLICY}
            element={<PersonalDataPolicyPage />}
          />
          <Route
            path={ROUTERS.USER.COMMENT_RULES}
            element={<CommentRulesPage />}
          />
          <Route path={ROUTERS.USER.CART} element={<CartPage />} />
          <Route
            path="/profile/order-list/:orderId"
            element={<OrderDetails />}
          />

          {/* Profile Routes */}
          <Route
            path={ROUTERS.USER.PROFILE}
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          >
            <Route index element={<Info />} />
            <Route path="" element={<Info />} />
            <Route path={ROUTERS.USER.ORDER_LIST} element={<OrderHistory />} />
            <Route
              path={ROUTERS.USER.NOTIFICATIONS}
              element={<NotificationStorage />}
            />
            <Route path={ROUTERS.USER.CHANGE_PASS} element={<ChangePass />} />
            <Route path={ROUTERS.USER.ADDRESS} element={<Address />} />
            <Route path={ROUTERS.USER.VOUCHER} element={<StorageVoucher />} />
          </Route>

          <Route
            path={ROUTERS.USER.PRODUCT_DETAIL(":productId")}
            element={<DetailProduct />}
          />
          <Route path={"/promotion/:id"} element={<PromotionPage />} />
          <Route path="/order-guest" element={<OrderGuest />} />
          <Route
            path="/order-guest/tracking/:trackingNumber"
            element={<OrderGuestDetails />}
          />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<AdminLanding />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
          <Route path="/admin/dashboard" element={<DashBoard />} />
          <Route path="/admin/products/add" element={<AddProductPage />} />
          <Route path="/admin/products/edit/:id" element={<AddProductPage />} />
          <Route path="/admin/category" element={<CategoryPage />} />
          <Route path="/admin/category-create" element={<CategoryCreate />} />
          <Route path="/admin/category-edit/:id" element={<CategoryCreate />} />
          <Route path="/admin/top-products" element={<TopProductPage />} />
          <Route path="/admin/flash-sale" element={<FlashSalePage />} />
          <Route
            path="/admin/flash-sale/create"
            element={<FlashSaleCreate />}
          />
          <Route
            path="/admin/flash-sale/edit/:id"
            element={<FlashSaleCreate />}
          />
          <Route path="/admin/event" element={<EventPage />} />
          <Route path="/admin/event/create" element={<EventCreate />} />
          <Route
            path="/admin/event/statistic/:id"
            element={<StatictisPage />}
          />
          <Route path="/admin/event/edit/:id" element={<EventCreate />} />
          <Route path="/admin/voucher" element={<VoucherPage />} />
          <Route
            path="/admin/voucher/create/:type"
            element={<VoucherCreate />}
          />
          <Route path="/admin/voucher/edit/:id" element={<VoucherCreate />} />
          <Route path="/admin/orders" element={<OrderPage />} />
          <Route path="/admin/orders/pos" element={<PosOrderPage />} />
          <Route
            path="/admin/orders/detail/:orderId"
            element={<OrderDetailPage />}
          />
          <Route path="/admin/stock" element={<StockPage />} />
          <Route path="/admin/review" element={<ReviewPage />} />
          <Route path="/admin/review-details" element={<DetailsReviewPage />} />
          <Route path="/admin/role-permission" element={<RolePermission />} />
          <Route path="/admin/users" element={<UserPage />} />
          <Route path="/admin/chat" element={<ChatPage />} />
          <Route path="/admin/level-user" element={<LevelUserPage />} />
          <Route
            path="/admin/content/:pageKey"
            element={<AdminContentEditor />}
          />
          <Route path="/admin/shop-settings" element={<ShopSettingPage />} />
          <Route path="/admin/page-builder/home" element={<PageBuilder />} />
        </Route>

        <Route
          path="/order/order-success/:trackingNumber"
          element={<OrderSuccess />}
        />
        <Route path="/order/order-failed" element={<OrderFailed />} />

        <Route path="/access-denied" element={<AccessDenied />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={1000}
        hideProgressBar={false}
        newestOnTop={false}
        closeButton={true}
        pauseOnHover={true}
        draggable={true}
        rtl={false}
      />
    </>
  );
};

export default RouterCustom;
