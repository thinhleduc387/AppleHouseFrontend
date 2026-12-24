import {
  FaTachometerAlt,
  FaBoxOpen,
  FaShoppingCart,
  FaCommentAlt,
  FaUsers,
  FaImage,
  FaTags,
  FaBolt,
  FaGift,
  FaCog,
  FaHome,
  FaUser,
  FaHackerrank,
  FaFileAlt,
  FaCashRegister,
} from "react-icons/fa";
import { FaMessage } from "react-icons/fa6";

export const ROUTERS = {
  USER: {
    HOME: "",
    LOGIN: "/login",
    FORGOT_PASSWORD: "/forgot-password",
    RESET_PASSWORD: "/reset-password",
    PRODUCTS: "/products",
    PRODUCT_DETAIL: (productId = ":productId") => `/products/${productId}`,
    CART: "/cart",
    PROFILE: "/profile",
    ORDER_LIST: "/profile/order-list",
    NOTIFICATIONS: "/profile/notifications",
    SEARCH_BY_IMAGE: "/tim-kiem-bang-anh",
    ORDER_DETAIL: (orderId = ":orderId") =>
      `/profile/order-list/detail/${orderId}`,

    CHANGE_PASS: "/profile/change-password",
    ADDRESS: "/profile/address",
    VOUCHER: "/profile/voucher",
    GENERAL_TERMS: "/dieu-kien-giao-dich-chung",
    PURCHASE_GUIDE: "/huong-dan-mua-hang",
    PERSONAL_DATA_POLICY: "/chinh-sach-xu-ly-du-lieu-ca-nhan",
    COMMENT_RULES: "/quy-dinh-dang-binh-luan",
  },
  ADMIN: [
    {
      name: "Thống kê doanh số",
      labelKey: "dashboard",
      icon: <FaTachometerAlt />,
      path: "/admin/dashboard",
      permission: {
        resourceId: "dashboard",
        action: "read:any",
      },
    },
    {
      name: "Sản phẩm",
      labelKey: "product",
      icon: <FaBoxOpen />,
      permission: {
        resourceId: "product",
        action: "read:any",
      },
      links: [
        {
          name: "Nổi bật",
          labelKey: "featured",
          path: "/admin/top-products",
          permission: {
            resourceId: "product",
            action: "read:any",
          },
        },
        {
          name: "Kho hàng",
          labelKey: "stock",
          path: "/admin/stock",
          permission: {
            resourceId: "product",
            action: "read:any",
          },
        },
        {
          name: "Danh mục",
          labelKey: "category",
          path: "/admin/category",
          permission: {
            resourceId: "category",
            action: "read:any",
          },
        },
      ],
    },
    {
      name: "Đơn hàng",
      labelKey: "orders",
      icon: <FaShoppingCart />,
      path: "/admin/orders",
      permission: {
        resourceId: "order",
        action: "read:any",
      },
    },
    {
      name: "Lên đơn tại quầy",
      labelKey: "posOrder",
      icon: <FaCashRegister />,
      path: "/admin/orders/pos",
      permission: {
        resourceId: "order",
        action: "update:any",
      },
    },
    {
      name: "Đánh giá",
      labelKey: "reviews",
      icon: <FaCommentAlt />,
      path: "/admin/review",
      permission: {
        resourceId: "comment",
        action: "read:any",
      },
    },
    {
      name: "Người dùng",
      labelKey: "users",
      icon: <FaUsers />,
      path: "/admin/users",
      permission: {
        resourceId: "user",
        action: "read:any",
      },
    },
    {
      name: "Chat",
      labelKey: "chat",
      icon: <FaMessage />,
      path: "/admin/chat",
      permission: {
        resourceId: "chat",
        action: "read:any",
      },
    },
    {
      name: "Page Builder",
      labelKey: "pageBuilder",
      icon: <FaImage />,
      path: "/admin/page-builder/home",
      permission: {
        resourceId: "page-builder",
        action: "read:any",
      },
    },
    {
      name: "Voucher",
      labelKey: "voucher",
      icon: <FaTags />,
      path: "/admin/voucher",
      permission: {
        resourceId: "discount",
        action: "read:any",
      },
    },
    {
      name: "Flash Sale",
      labelKey: "flashSale",
      icon: <FaBolt />,
      path: "/admin/flash-sale",
      permission: {
        resourceId: "promotion",
        action: "read:any",
      },
    },
    {
      name: "Sự kiện ưu đãi",
      labelKey: "promotionEvent",
      icon: <FaGift />,
      path: "/admin/event",
      permission: {
        resourceId: "promotion",
        action: "read:any",
      },
    },
    {
      name: "Hạng thành viên",
      labelKey: "memberLevel",
      icon: <FaHackerrank />,
      path: "/admin/level-user",
      permission: {
        resourceId: "member-level",
        action: "read:any",
      },
    },
    {
      name: "Phân quyền",
      labelKey: "permission",
      icon: <FaUser />,
      path: "/admin/role-permission",
      permission: {
        resourceId: "rbac",
        action: "read:any",
      },
    },
    {
      name: "Trang nội dung",
      labelKey: "content",
      icon: <FaFileAlt />,
      links: [
        {
          name: "Điều kiện giao dịch chung",
          labelKey: "content.generalTerms",
          path: "/admin/content/general-terms",
          permission: {
            resourceId: "content",
            action: "read:any",
          },
        },
        {
          name: "Hướng dẫn mua hàng",
          labelKey: "content.purchaseGuide",
          path: "/admin/content/purchase-guide",
          permission: {
            resourceId: "content",
            action: "read:any",
          },
        },
        {
          name: "Chính sách xử lý dữ liệu cá nhân",
          labelKey: "content.personalData",
          path: "/admin/content/personal-data-policy",
          permission: {
            resourceId: "content",
            action: "read:any",
          },
        },
        {
          name: "Quy định đăng bình luận",
          labelKey: "content.commentRules",
          path: "/admin/content/comment-rules",
          permission: {
            resourceId: "content",
            action: "read:any",
          },
        },
      ],
    },
    {
      name: "Cài đặt cửa hàng",
      labelKey: "shopSettings",
      icon: <FaHome />,
      path: "/admin/shop-settings",
      permission: {
        resourceId: "shop-settings",
        action: "read:any",
      },
    },
    {
      name: "Hồ sơ",
      labelKey: "profile",
      icon: <FaCog />,
      path: "/admin/profile",
    },
  ],
};

export default ROUTERS;
