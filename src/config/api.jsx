import axios, { categoryAxios } from "./axios_custom";

/* Module Auth */
export const callLogin = async (email, password) => {
  return axios.post("/auth/sign-in", { email, password });
};
export const callSignUp = async (email) => {
  return axios.post("/auth/sign-up", { email });
};
export const callForgotPassword = async (email) => {
  return axios.post("/auth/forgot-password", { email });
};
export const callResetPassword = async (token, newPassword, reNewPassword) => {
  return axios.post("/auth/reset-password", {
    token,
    newPassword,
    reNewPassword,
  });
};
export const callLogout = () => {
  return axios.post("/auth/log-out");
};

export const callLoginGG = () => {
  return axios.post("/auth/google");
};

export const callAccount = async () => {
  return axios.get("/auth/account");
};
export const changePassword = async (
  email,
  currentPassword,
  newPassword,
  reNewPassword
) => {
  return axios.patch("/user", {
    email,
    currentPassword,
    newPassword,
    reNewPassword,
  });
};

/*Category*/
const mapCategory = (category) => ({
  _id: String(category.id),
  category_name: category.name,
  category_slug: category.slug,
  category_description: "",
  category_parentId:
    category.parentId == null ? "" : String(category.parentId),
  category_img: category.imageUrl || category.thumbnailUrl || "",
  category_thumb: category.thumbnailUrl || category.imageUrl || "",
  isPublished: true,
  children: [],
});

const categoryEnvelope = (status, metadata) => ({
  message: "Success",
  status,
  metadata,
});

const toCategoryTree = (categories) => {
  if (!Array.isArray(categories)) {
    throw new Error("Java category API returned an invalid category list");
  }

  const mapped = categories.map(mapCategory);
  const byId = new Map(mapped.map((category) => [category._id, category]));
  const roots = [];

  for (const category of mapped) {
    const parent = byId.get(category.category_parentId);
    if (category.category_parentId && parent) {
      parent.children.push(category);
    } else {
      roots.push(category);
    }
  }

  return roots;
};

const createCategorySlug = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const toJavaCategory = (category) => {
  const parentId =
    category.parentId == null || category.parentId === ""
      ? null
      : Number(category.parentId);
  if (parentId !== null && !Number.isSafeInteger(parentId)) {
    throw new Error("Category parent ID must be a number");
  }

  const imageUrl = category.thumb || category.imageUrl || "";
  return {
    name: category.name || category.category_name || "",
    slug:
      category.slug ||
      category.category_slug ||
      createCategorySlug(category.name || category.category_name || ""),
    parentId,
    imageUrl,
    thumbnailUrl: category.thumbnailUrl || imageUrl,
  };
};

export const getAllCategory = async () => {
  const response = await categoryAxios.get("");
  return categoryEnvelope(response.status, toCategoryTree(response.data));
};
export const getCategoryById = async (id) => {
  const response = await categoryAxios.get(`/${encodeURIComponent(id)}`);
  return categoryEnvelope(response.status, mapCategory(response.data));
};
export const createCategory = async (newCategory) => {
  const response = await categoryAxios.post("", toJavaCategory(newCategory));
  return categoryEnvelope(response.status, mapCategory(response.data));
};
export const deleteCategory = async (id) => {
  const response = await categoryAxios.delete(`/${encodeURIComponent(id)}`);
  return categoryEnvelope(response.status, null);
};
export const updateCategory = async (id, newCategory) => {
  const response = await categoryAxios.put(
    `/${encodeURIComponent(id)}`,
    toJavaCategory(newCategory)
  );
  return categoryEnvelope(response.status, mapCategory(response.data));
};

/*Product*/
export const getHomePageProduct = async () => {
  return axios.get("/product/home-page-product");
};
export const filterProduct = async ({
  product_status,
  stock_status,
  minPrice,
  maxPrice,
  categorySlug,
  sortBy,
  limit = 10,
  page = 0,
}) => {
  return axios.get("/product/spu/filter", {
    params: {
      product_status,
      stock_status,
      minPrice,
      maxPrice,
      categorySlug,
      sortBy,
      limit,
      page,
    },
  });
};

export const getAllProductByCategory = async (categorySlug) => {
  return axios.post("/product/published/all", {
    categorySlug,
  });
};

export const getPopularProducts = async () => {
  return axios.get("/product/popular-product");
};

export const getProduct = async (spu_id) => {
  return axios.get("/product/spu", {
    params: {
      spu_id,
    },
  });
};

export const searchProduct = async ({
  textSearch,
  minPrice,
  maxPrice,
  sortBy,
  page,
  limit,
}) => {
  return axios.get("/full-text-search", {
    params: {
      textSearch,
      minPrice,
      maxPrice,
      page,
      limit,
      sortBy,
    },
  });
};

export const suggestionSearchProduct = async (textSearch) => {
  return axios.get("/full-text-search/autocomplete", {
    params: {
      textSearch,
    },
  });
};

/* Settings */
export const getShopSetting = async () => {
  return axios.get("/setting/shop");
};

export const updateShopSetting = async (payload) => {
  return axios.patch("/setting/shop", payload);
};

/* Page Layout */
export const getPageLayout = async (slug = "home") => {
  return axios.get(`/page/${slug}`);
};

export const getDraftPageLayout = async (slug = "home") => {
  return axios.get(`/page/${slug}/draft`);
};

export const saveDraftPageLayout = async ({
  slug = "home",
  layout,
  pageName,
}) => {
  return axios.put(`/page/${slug}/draft`, { layout, pageName });
};

export const publishDraftPageLayout = async (slug = "home") => {
  return axios.post(`/page/${slug}/publish`);
};

// Cart

export const addToCart = async ({ userId, skuId, quantity = 1 }) => {
  return axios.post("/cart", { userId, skuId, quantity });
};

export const addToCartFromLocal = async ({ userId, carts }) => {
  return axios.post("/cart/add-cart-from-local", { carts, userId });
};

export const deleteItemInCart = async ({ userId, skuId }) => {
  return axios.delete("/cart", {
    data: { userId, skuId }, // Đưa payload vào thuộc tính `data`
  });
};

export const getCartItemList = async (userId) => {
  return axios.get("/cart", {
    params: {
      userId,
    },
  });
};

export const updateQuantity = async ({ userId, item_products }) => {
  return axios.post("/cart/update", { userId, item_products });
};

export const getCart = async ({ userId }) => {
  return axios.post("/cart/get-cart", { userId });
};

export const getShowCartForLocal = async ({ carts }) => {
  return axios.post("/cart/cart-for-local", { carts });
};

//  Checkout
export const getCheckout = async ({
  cartId = "6757bcb643aba0bc50e3e44e",
  userId,
  shop_discount = [],
  products_order = [],
  isUseLoyalPoint,
}) => {
  return axios.post("/checkout/review", {
    cartId,
    userId,
    shop_discount,
    products_order,
    isUseLoyalPoint,
  });
};

export const getShippingFee = async ({
  shipping,
  items,
  value,
  transport = "road",
  tags,
}) => {
  // Tính trọng lượng và giá trị nếu không truyền vào
  const weightGram = Array.isArray(items)
    ? items.reduce((sum, item) => {
        const itemWeightKg = item.weight ?? 0.2; // kg
        const qty = item.quantity ?? 1;
        return sum + itemWeightKg * 1000 * qty;
      }, 0)
    : 0;

  const calcValue =
    value ??
    (Array.isArray(items)
      ? items.reduce(
          (sum, item) =>
            sum +
            Number(
              item.priceAfterDiscount || item.price || item.totalPrice || 0
            ) *
              Number(item.quantity ?? 1),
          0
        )
      : 0);

  const payload = {
    shipping,
    items,
    weight: weightGram || undefined,
    value: calcValue || undefined,
    transport,
  };

  return axios.post("/checkout/shipping-fee", payload);
};

//Image
export const getImageLink = async (formData) => {
  try {
    const response = await axios.post("upload/product/thumb", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response;
  } catch (error) {
    console.error("Lỗi khi gửi ảnh:", error);
    throw error;
  }
};

//ProductStock
export const getAllProduct = async ({
  limit,
  page,
  search,
  stockStatus = null,
  categoryId = null,
}) => {
  return axios.get("/product/spu/get-all", {
    params: {
      search,
      limit,
      page,
      stockStatus,
      categoryId,
    },
  });
};
export const getPublishedProduct = async ({
  limit,
  page,
  stockStatus = null,
  categoryId = null,
}) => {
  return axios.get("/product/spu/get-published", {
    params: {
      limit,
      page,
      stockStatus,
      categoryId,
    },
  });
};
export const getDraftProduct = async ({
  limit,
  page,
  stockStatus = null,
  categoryId = null,
}) => {
  return axios.get("/product/spu/get-draft", {
    params: {
      limit,
      page,
      stockStatus,
      categoryId,
    },
  });
};

export const publishProcduct = async (id) => {
  return axios.get(`/product/publish/${id}`);
};
export const unPublishProcduct = async (id) => {
  return axios.get(`/product/unpublish/${id}`);
};
export const deleteProduct = async (id) => {
  return axios.delete(`/product/spu/delete/${id}`);
};

//ProductAdd
export const creatNewProduct = async (productData) => {
  return axios.post("/product/spu/new", { ...productData });
};
export const editNewProduct = async (productData, id) => {
  return axios.patch(`/product/spu/update/${id}`, { ...productData });
};
//Admin
export const getAdminAllProduct = async (spuIds) => {
  return axios.post("/product/list-detail-product", { spuIds });
};

//Top Product
export const getTopProduct = async () => {
  return axios.get("/product/top-products");
};

//FlashSale
export const creatNewFlashSale = async (flashSaleData) => {
  return axios.post("/promotion", { ...flashSaleData });
};
export const EditFlashSale = async (flashSaleData, promId) => {
  return axios.patch("/promotion", { ...flashSaleData, promId });
};
export const getFlashSale = async (promId) => {
  return axios.get(`/promotion/get-one/${promId}`);
};
export const getListFlashSale = async ({
  eventType,
  status = null,
  page = 1,
  limit = 10,
  dateRange = null,
}) => {
  return axios.get("/promotion/get-list", {
    params: {
      eventType,
      status,
      page,
      limit,
      dateRange,
    },
  });
};
export const toggleFlashSale = async (promId) => {
  return axios.patch(`/promotion/toggle-disable/${promId}`);
};

export const filterProductFlashSale = async (
  startTime,
  endTime,
  categoryId,
  product_name
) => {
  return axios.post("/product/spu/filter-for-promotion", {
    startTime,
    endTime,
    categoryId,
    product_name,
  });
};

export const filterProductForVoucher = async (
  startTime,
  endTime,
  categoryId,
  product_name
) => {
  return axios.post("/product/spu/filter-for-voucher", {
    startTime,
    endTime,
    categoryId,
    product_name,
  });
};

//Voucher
export const createNewVoucher = async (voucherData) => {
  return axios.post("/discount", { ...voucherData });
};
export const editVoucher = async (voucherData, id) => {
  return axios.patch(`/discount/${id}`, { ...voucherData });
};

//Order
export const getAllOrder = async ({
  limit = 10,
  page = 1,
  order_status = null,
  search = null,
  sort = null,
}) => {
  return axios.get("/order/get-all-for-admin", {
    params: {
      limit,
      page,
      order_status,
      search,
      sort,
    },
  });
};

export const changeOrderStatus = async (orderId, status) => {
  return axios.post("/order/change-status", { orderId, status });
};

export const getGhtkLabel = async ({
  trackingNumber,
  original = "portrait",
  pageSize = "A6",
}) => {
  return axios.get(`/order/label/${trackingNumber}`, {
    params: {
      original,
      page_size: pageSize,
    },
    responseType: "blob",
  });
};

export const checkPurchase = async ({ userId, spuId }) => {
  return axios.post(`/order/check-purchase`, { userId, spuId });
};
// comment

export const getListCommentBySpuId = async ({
  productId,
  parentCommentId = null,
  limit = 10,
  page = 0,
}) => {
  return axios.get("/comment", {
    params: {
      productId,
      parentCommentId,
      limit,
      page,
    },
  });
};

export const getListCommentByAdmin = async ({
  parentCommentId = null,
  sort,
  limit = 10,
  page = 0,
}) => {
  return axios.get("/comment/reviews", {
    params: {
      parentCommentId,
      sort,
      limit,
      page,
    },
  });
};

export const createComment = async ({
  productId,
  userId,
  content,
  rating = 0,
  parentCommentId = null,
}) => {
  return axios.post("/comment", {
    productId,
    userId,
    content,
    rating,
    parentCommentId,
  });
};

export const toggleLikeComment = async (commentId) => {
  return axios.put(`/comment/${commentId}/like`);
};

export const checkExistCommentofPurchaser = async ({ userId, productId }) => {
  return axios.post(`/comment/check-has-purchased`, { userId, productId });
};

export const ratingCount = async ({ productId }) => {
  return axios.get(`/comment/rating-count/${productId}`);
};

export const totalRatingRateComment = async ({ productId }) => {
  return axios.get(`/comment/total-rating-comment/${productId}`);
};

export const getCommentWithRating = async ({ productId }) => {
  return axios.get(`/comment/with-rating/${productId}`);
};

export const getStatistisReview = async () => {
  return axios.get(`/comment/reviews/statistic`);
};
// flash sale

export const getFlashSaleActive = async () => {
  return axios.get(`/promotion/active-flash-sale`);
};

export const findOnePromotion = async (promotionId) => {
  return axios.get(`/promotion/find-one/${promotionId}`);
};

// promotion event

export const getOneNearestPromotionEvent = async () => {
  return axios.get(`/promotion/get-event`);
};

export const getPromotionById = async (id) => {
  return axios.get(`/promotion/get-event/${id}`);
};

export const geLisPromotionEvent = async () => {
  return axios.get(`/promotion/get-events`);
};

//voucher
export const getListVoucher = async ({ page, limit, isPublic }) => {
  return axios.get(`/discount/find-all`, {
    params: {
      page,
      limit,
      isPublic,
    },
  });
};

export const getListVoucherForStorageVoucher = async ({
  page,
  limit,
  isPublic,
}) => {
  return axios.get(`/discount/find-for-user`, {
    params: {
      page,
      limit,
      isPublic,
    },
  });
};

export const getListVoucherAvailable = async ({ userId, products }) => {
  return axios.post(`/discount/find-all/available`, { userId, products });
};

export const getListVoucherAvailableStoragePage = async ({ userId }) => {
  return axios.post(`/discount/find-all-ts`, { userId });
};

export const getListVoucherPrivate = async ({ code }) => {
  return axios.post(`/discount/find-all/private`, { code });
};

export const getDiscountAmmountV2 = async (discountId, products) => {
  return axios.post(`/discount/amountV2`, { discountId, products });
};

// order
export const createOrder = async ({
  cartId,
  guestInformation,
  userId,
  products_order,
  shop_discount,
  user_payment,
  user_address,
  payment_method,
  isUseLoyalPoint,
  orderNote,
  shipping_fee,
}) => {
  return axios.post(`/order`, {
    guestInformation,
    cartId,
    userId,
    products_order,
    user_payment,
    user_address,
    payment_method,
    shop_discount,
    isUseLoyalPoint,
    orderNote,
    shipping_fee,
  });
};

export const getListOrder = async ({ userId, status }) => {
  return axios.post(`/order/find-all/${userId}`, {
    params: {
      status,
    },
  });
};

export const getOneOrder = async ({ orderId }) => {
  return axios.get(`/order/${orderId}`);
};

export const getOneOrderByTrackinNumber = async ({ trackingNumber }) => {
  return axios.get(`/order/${trackingNumber}/tracking`);
};

export const cancelOrder = async ({ orderId }) => {
  return axios.delete(`/order/${orderId}`);
};
export const getOneOrderForAdmin = async ({ orderId }) => {
  return axios.get(`/order/get-one-for-admin/${orderId}`);
};
export const getCountOrderStatus = async () => {
  return axios.get("/order/count-order");
};
export const createOrderByAdminPos = async ({
  customer,
  products_order,
  shop_discount,
  orderNote,
  shipping_fee,
  user_address,
}) => {
  return axios.post(`/order/admin-pos`, {
    customer,
    products_order,
    shop_discount,
    orderNote,
    shipping_fee,
    user_address,
  });
};
export const autoCancelExpireSession = async ({ trackingNumber, userId }) => {
  return axios.post("/order/auto-cancel-expire-session", {
    trackingNumber,
    userId,
  });
};

//address
export const addNewUserAddress = async ({ id, address }) => {
  return axios.post(`/user/address`, { id, address });
};

export const getListUserAddress = async ({ id }) => {
  return axios.get(`/user/address/${id}`);
};

export const getUserDefaultAddress = async ({ id }) => {
  return axios.get(`/user/default/address/${id}`);
};
export const getUserByContact = async ({ email, phone }) => {
  return axios.get(`/user/find-by-contact`, {
    params: {
      email,
      phone,
    },
  });
};

export const updateUserAddress = async ({ addressId, updatedAddress }) => {
  return axios.put(`/user/address/${addressId}`, { ...updatedAddress });
};

export const deleteUserAddress = async (addressId) => {
  return axios.delete(`/user/address/${addressId}`);
};

export const changeDefaultAddress = async ({ addressId }) => {
  return axios.patch(`/user/update-default-address/${addressId}`);
};

export const checkoutReviewAdmin = async ({
  userId,
  products_order,
  shop_discount,
  isUseLoyalPoint,
  shipping_fee,
}) => {
  return axios.post(`/checkout/review-admin`, {
    userId,
    products_order,
    shop_discount,
    isUseLoyalPoint,
    shipping_fee,
  });
};

export const updateProfile = async ({
  usr_name,
  usr_phone,
  usr_email,
  usr_img,
  usr_sex,
  usr_date_of_birth,
}) => {
  return axios.put(`/user/profile`, {
    usr_name,
    usr_phone,
    usr_email,
    usr_img,
    usr_sex,
    usr_date_of_birth,
  });
};

// role permission
export const getAllReources = async () => {
  return axios.get(`/rbac/resources`);
};

export const getAllRole = async () => {
  return axios.get(`/rbac/list/roles-for-admin`);
};

export const createRole = async ({
  name,
  slug = null,
  description,
  grants = [],
}) => {
  return axios.post(`/rbac/role`, { name, slug, description, grants });
};

export const updateRole = async ({
  id,
  name = null,
  slug = null,
  description = null,
  grants,
}) => {
  return axios.patch(`/rbac/role`, { id, name, slug, description, grants });
};
export const changeRole = async (userId, roleId) => {
  return axios.post(`/user/change-role`, { userId, roleId });
};

//User
export const getAllUsers = async (query = {}) => {
  return axios.get(`/user/find-all`, { params: query });
};
export const getListRole = async () => {
  return axios.get("/rbac/list/roles");
};
export const lockUser = async (userId, status) => {
  return axios.post("/user/change-status", { userId, status });
};

//recommentd
export const getRecommendCBF = async ({ productId }) => {
  return axios.get(`/product/recommendations/detail-product/${productId}`);
};

export const getRecommendNCF = async () => {
  return axios.get(`/product/recommendations/ncf`);
};

export const getStatisticPromotion = async (promotionId) => {
  return axios.get(`/promotion/statictis/${promotionId}`);
};

export const getUserRole = async () => {
  return axios.get(`/user/role`);
};

export const deleteRole = async (id) => {
  return axios.delete(`rbac/role/${id}`);
};

export const getOrderStatistic = async (timeRange) => {
  return axios.get(`order/statistic/value`, {
    params: { timeRange },
  });
};

export const getUserStatistic = async () => {
  return axios.get(`/user/statistic`);
};

// chat bot api
export const getChatBotResponse = async (message) => {
  return axios.post(`/chat-bot`, { userMessage: message });
};

export const getChatBotResponseV2 = async (payload) => {
  return axios.post(`/chat-bot/v2`, payload);
};

// notification
export const getListNotification = async ({ userId, type }) => {
  return axios.post(`/notification`, { userId, type });
};

export const sendNotification = async ({
  receivedId,
  message,
  title,
  sendViaEmail,
}) => {
  return axios.post(`/notification/send`, {
    receivedId,
    message,
    title,
    sendViaEmail,
  });
};
// product view history

export const trackingSpuView = async ({ spu_id, user_id }) => {
  return axios.post(`/spu-view`, {
    spu_id,
    user_id,
  });
};

// chat admin

export const getChatRoom = async ({ customerId }) => {
  return axios.post(`/chatroom/create-or-get`, {
    customerId,
  });
};

export const getAllMessage = async ({ roomId }) => {
  return axios.post(`/chatroom/get-all-messages`, {
    roomId,
  });
};

export const getAllChatRoom = async () => {
  return axios.get(`/chatroom/get-all-chat-rooms`);
};

//Advance search
export const searchByImage = async ({
  imageData,
  page = 1,
  limit = 10,
  searchId,
}) => {
  return axios.post(`/advance-search/image`, {
    imageData,
    page,
    limit,
    searchId,
  });
};

export const searchByVoice = async (formData) => {
  return axios.post(`/advance-search/voice`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// ==================== LEVEL API ====================
export const getAllLevels = async (params = {}) => {
  return axios.get(`/levels`, { params });
};

export const getActiveLevels = async () => {
  return axios.get(`/levels/active`);
};

export const getLevelByRequirements = async (orderCount, totalSpent) => {
  return axios.get(`/levels/qualify`, {
    params: { order_count: orderCount, total_spent: totalSpent },
  });
};

export const getLevelByNumber = async (levelNumber) => {
  return axios.get(`/levels/${levelNumber}`);
};

export const getNextLevel = async (levelNumber) => {
  return axios.get(`/levels/${levelNumber}/next`);
};

export const getRemainingRequirements = async (
  levelNumber,
  orderCount,
  totalSpent
) => {
  return axios.get(`/levels/${levelNumber}/requirements`, {
    params: { order_count: orderCount, total_spent: totalSpent },
  });
};

export const createLevel = async (levelData) => {
  return axios.post(`/levels`, levelData);
};

export const updateLevel = async (levelNumber, levelData) => {
  return axios.put(`/levels/${levelNumber}`, levelData);
};

export const deleteLevel = async (levelNumber) => {
  return axios.delete(`/levels/${levelNumber}`);
};

// ==================== BENEFIT TEMPLATE API ====================
export const getAllBenefitTemplates = async (params = {}) => {
  return axios.get(`/benefit-templates`, { params });
};

export const getActiveBenefitTemplates = async () => {
  return axios.get(`/benefit-templates/active`);
};

export const getSystemBenefitTemplates = async () => {
  return axios.get(`/benefit-templates/system`);
};

export const getBenefitTemplatesByCategory = async (category) => {
  return axios.get(`/benefit-templates/category/${category}`);
};

export const getBenefitTemplateByCode = async (code) => {
  return axios.get(`/benefit-templates/${code}`);
};

export const createBenefitTemplate = async (templateData) => {
  return axios.post(`/benefit-templates`, templateData);
};

export const updateBenefitTemplate = async (code, templateData) => {
  return axios.put(`/benefit-templates/${code}`, templateData);
};

export const toggleBenefitTemplate = async (code) => {
  return axios.patch(`/benefit-templates/${code}/toggle`);
};

export const deleteBenefitTemplate = async (code) => {
  return axios.delete(`/benefit-templates/${code}`);
};

// ==================== LEVEL BENEFIT API ====================
export const getAllLevelBenefits = async (params = {}) => {
  return axios.get(`/level-benefits`, { params });
};

export const getLevelByUser = async (userId) => {
  return axios.get(`/user-metrics/user/${userId}`);
};

export const getLevelBenefitById = async (id) => {
  return axios.get(`/level-benefits/${id}`);
};

export const getBenefitsByLevel = async (levelId, params = {}) => {
  return axios.get(`/level-benefits/level/${levelId}`, { params });
};

export const getActiveBenefitsByLevel = async (levelId) => {
  return axios.get(`/level-benefits/level/${levelId}/active`);
};

export const getBenefitsWithDescription = async (levelId) => {
  return axios.get(`/level-benefits/level/${levelId}/descriptions`);
};

export const getBenefitsByTemplate = async (templateId) => {
  return axios.get(`/level-benefits/template/${templateId}`);
};

export const createLevelBenefit = async (benefitData) => {
  return axios.post(`/level-benefits`, benefitData);
};

export const bulkCreateLevelBenefits = async (levelId, benefits) => {
  return axios.post(`/level-benefits/bulk`, { level_id: levelId, benefits });
};

export const updateLevelBenefit = async (id, benefitData) => {
  return axios.put(`/level-benefits/${id}`, benefitData);
};

export const deleteLevelBenefit = async (id) => {
  return axios.delete(`/level-benefits/${id}`);
};

export const getLevelBenefitDescriptions = async (levelId) => {
  return axios.get(`/level-benefits/descriptions/${levelId}`);
};

// ==================== USER LEVEL HISTORY API ====================
export const getAllUserLevelHistories = async (params = {}) => {
  return axios.get(`/user-level-histories`, { params });
};

export const getUserLevelHistoryById = async (id) => {
  return axios.get(`/user-level-histories/${id}`);
};

export const getUserLevelHistoriesByUser = async (userId) => {
  return axios.get(`/user-level-histories/user/${userId}`);
};

export const getCurrentYearHistory = async (userId) => {
  return axios.get(`/user-level-histories/user/${userId}/current`);
};

export const getUserLevelProgress = async (userId, year = null) => {
  return axios.get(`/user-level-histories/user/${userId}/progress`, {
    params: year ? { year } : {},
  });
};

export const getUserRank = async (userId, year = null) => {
  return axios.get(`/user-level-histories/user/${userId}/rank`, {
    params: year ? { year } : {},
  });
};

export const getUserLevelHistoryByYear = async (userId, year) => {
  return axios.get(`/user-level-histories/user/${userId}/year/${year}`);
};

export const getHistoriesByYear = async (year, limit = 100) => {
  return axios.get(`/user-level-histories/year/${year}`, {
    params: { limit },
  });
};

export const getTopUsersByYear = async (year, limit = 10) => {
  return axios.get(`/user-level-histories/year/${year}/top`, {
    params: { limit },
  });
};

export const createUserLevelHistory = async (historyData) => {
  return axios.post(`/user-level-histories`, historyData);
};

export const createOrUpdateUserLevelHistory = async (
  userId,
  orderCount,
  totalSpent,
  year = null
) => {
  return axios.post(`/user-level-histories/create-or-update`, {
    user_id: userId,
    order_count: orderCount,
    total_spent: totalSpent,
    year,
  });
};

export const updateUserLevelHistory = async (id, historyData) => {
  return axios.put(`/user-level-histories/${id}`, historyData);
};

export const deleteUserLevelHistory = async (id) => {
  return axios.delete(`/user-level-histories/${id}`);
};
