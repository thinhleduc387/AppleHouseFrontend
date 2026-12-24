import i18n from "i18next";
import {
  initReactI18next
} from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import enHeader from "./locales/en/user/header.json";
import viHeader from "./locales/vi/user/header.json";
import enProfileAdmin from "./locales/en/admin/profileAdmin.json";
import viProfileAdmin from "./locales/vi/admin/profileAdmin.json";
import enDashBoard from "./locales/en/admin/dashBoard.json";
import viDashBoard from "./locales/vi/admin/dashBoard.json";
import enTopProduct from "./locales/en/admin/topProduct.json";
import viTopProduct from "./locales/vi/admin/topProduct.json";
import enStock from "./locales/en/admin/stock.json";
import viStock from "./locales/vi/admin/stock.json";
import enCategory from "./locales/en/admin/category.json";
import viCategory from "./locales/vi/admin/category.json";
import enOrder from "./locales/en/admin/order.json";
import viOrder from "./locales/vi/admin/order.json";
import enComment from "./locales/en/admin/comment.json";
import viComment from "./locales/vi/admin/comment.json";
import enUserManagement from "./locales/en/admin/userManagement.json";
import viUserManagement from "./locales/vi/admin/userManagement.json";
import enVoucher from "./locales/en/admin/voucher.json";
import viVoucher from "./locales/vi/admin/voucher.json";
import enFlashSale from "./locales/en/admin/flashsale.json";
import viFlashSale from "./locales/vi/admin/flashsale.json";
import enFooter from "./locales/en/user/footer.json";
import viFooter from "./locales/vi/user/footer.json";
import enDetailProduct from "./locales/en/user/detailProduct.json";
import viDetailProduct from "./locales/vi/user/detailProduct.json";
import enCart from "./locales/en/user/cart.json";
import viCart from "./locales/vi/user/cart.json";
import enHomePage from "./locales/en/user/homepage.json";
import viHomePage from "./locales/vi/user/homepage.json";
import enPromotion from "./locales/en/user/promotion.json";
import viPromotion from "./locales/vi/user/promotion.json";
import enAuth from "./locales/en/user/auth.json";
import viAuth from "./locales/vi/user/auth.json";
import enOrderGuest from "./locales/en/user/orderGuest.json";
import viOrderGuest from "./locales/vi/user/orderGuest.json";
import enOrderFailed from "./locales/en/user/orderFailed.json";
import viOrderFailed from "./locales/vi/user/orderFailed.json";
import enOrderSuccess from "./locales/en/user/orderSuccess.json";
import viOrderSuccess from "./locales/vi/user/orderSuccess.json";
import enProduct from "./locales/en/user/product.json";
import viProduct from "./locales/vi/user/product.json";
import enProfile from "./locales/en/user/profile.json";
import viProfile from "./locales/vi/user/profile.json";
import enOrderUser from "./locales/en/user/order.json";
import viOrderUser from "./locales/vi/user/order.json";
import enNotification from "./locales/en/user/notification.json";
import viNotification from "./locales/vi/user/notification.json";
import enChangePass from "./locales/en/user/changePass.json";
import viChangePass from "./locales/vi/user/changePass.json";
import enAddress from "./locales/en/user/address.json";
import viAddress from "./locales/vi/user/address.json";
import enVoucherUser from "./locales/en/user/voucher.json";
import viVoucherUser from "./locales/vi/user/voucher.json";
import enSearchPage from "./locales/en/user/searchPage.json";
import viSearchPage from "./locales/vi/user/searchPage.json";
import enChatBot from "./locales/en/user/chatBot.json"; // Thêm chatBot
import viChatBot from "./locales/vi/user/chatBot.json"; // Thêm chatBot
import enCommon from "./locales/en/user/common.json";
import viCommon from "./locales/vi/user/common.json";
import enAdminNav from "./locales/en/admin/nav.json";
import viAdminNav from "./locales/vi/admin/nav.json";
import enAdminPageBuilder from "./locales/en/admin/pageBuilder.json";
import viAdminPageBuilder from "./locales/vi/admin/pageBuilder.json";
import enFlashSaleUser from "./locales/en/user/flashSale.json";
import viFlashSaleUser from "./locales/vi/user/flashSale.json";
import enAddProduct from "./locales/en/admin/addProduct.json";
import viAddProduct from "./locales/vi/admin/addProduct.json";
import enReview from "./locales/en/admin/review.json";
import viReview from "./locales/vi/admin/review.json";
import enChatAdmin from "./locales/en/admin/chat.json";
import viChatAdmin from "./locales/vi/admin/chat.json";
import enLevel from "./locales/en/admin/level.json";
import viLevel from "./locales/vi/admin/level.json";
import enRole from "./locales/en/admin/rolePermission.json";
import viRole from "./locales/vi/admin/rolePermission.json";
import enContentAdmin from "./locales/en/admin/content.json";
import viContentAdmin from "./locales/vi/admin/content.json";
import enEvent from "./locales/en/admin/event.json";
import viEvent from "./locales/vi/admin/event.json";
const resources = {
  en: {
    header: enHeader,
    profileAdmin: enProfileAdmin,
    dashBoard: enDashBoard,
    topProduct: enTopProduct,
    stock: enStock,
    category: enCategory,
    order: enOrder,
    comment: enComment,
    userManagement: enUserManagement,
    voucher: enVoucher,
    flashsale: enFlashSale,
    footer: enFooter,
    detailProduct: enDetailProduct,
    cart: enCart,
    homePage: enHomePage,
    promotion: enPromotion,
    auth: enAuth,
    orderGuest: enOrderGuest,
    orderFailed: enOrderFailed,
    orderSuccess: enOrderSuccess,
    product: enProduct,
    profile: enProfile,
    orderUser: enOrderUser,
    notification: enNotification,
    changePass: enChangePass,
    address: enAddress,
    voucherUser: enVoucherUser,
    searchPage: enSearchPage,
    chatBot: enChatBot, // Thêm namespace
    common: enCommon,
    adminNav: enAdminNav,
    pageBuilderAdmin: enAdminPageBuilder,
    flashSaleUser: enFlashSaleUser,
    addProduct: enAddProduct,
    review: enReview,
    chat: enChatAdmin,
    level: enLevel,
    rolePermission: enRole,
    contentAdmin: enContentAdmin,
    event: enEvent,
  },
  vi: {
    header: viHeader,
    event: viEvent,
    profileAdmin: viProfileAdmin,
    dashBoard: viDashBoard,
    topProduct: viTopProduct,
    stock: viStock,
    category: viCategory,
    order: viOrder,
    comment: viComment,
    userManagement: viUserManagement,
    voucher: viVoucher,
    flashsale: viFlashSale,
    footer: viFooter,
    detailProduct: viDetailProduct,
    cart: viCart,
    homePage: viHomePage,
    promotion: viPromotion,
    auth: viAuth,
    orderGuest: viOrderGuest,
    orderFailed: viOrderFailed,
    orderSuccess: viOrderSuccess,
    product: viProduct,
    profile: viProfile,
    orderUser: viOrderUser,
    notification: viNotification,
    changePass: viChangePass,
    address: viAddress,
    voucherUser: viVoucherUser,
    searchPage: viSearchPage,
    chatBot: viChatBot, // Thêm namespace
    common: viCommon,
    adminNav: viAdminNav,
    pageBuilderAdmin: viAdminPageBuilder,
    flashSaleUser: viFlashSaleUser,
    addProduct: viAddProduct,
    review: viReview,
    chat: viChatAdmin,
    level: viLevel,
    rolePermission: viRole,
    contentAdmin: viContentAdmin,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    ns: [
      "header",
      "profileAdmin",
      "dashBoard",
      "topProduct",
      "stock",
      "category",
      "order",
      "comment",
      "userManagement",
      "voucher",
      "flashsale",
      "footer",
      "detailProduct",
      "cart",
      "homePage",
      "promotion",
      "auth",
      "orderGuest",
      "orderFailed",
      "orderSuccess",
      "product",
      "profile",
      "orderUser",
      "notification",
      "changePass",
      "address",
      "voucherUser",
      "searchPage",
      "chatBot", // Thêm namespace
      "common",
      "adminNav",
      "pageBuilderAdmin",
      "flashSaleUser",
      "addProduct",
      "review",
      "chat",
      "level",
      "rolePermission",
      "contentAdmin",
      "event",
    ],
    defaultNS: "topProduct",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;