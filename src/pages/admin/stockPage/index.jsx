import React, { useEffect, useState } from "react";
import { BiPlus } from "react-icons/bi";
import { AiOutlineEdit, AiOutlineDelete, AiOutlineDown } from "react-icons/ai";
import {
  FiPackage,
  FiEye,
  FiEyeOff,
  FiTrash2,
  FiRefreshCw,
  FiFilter,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import {
  getAllProduct,
  getPublishedProduct,
  getDraftProduct,
  publishProcduct,
  unPublishProcduct,
  deleteProduct,
} from "../../../config/api";
import ProductFilter from "../../../component/admin/stockProduct/ProductFilter";
import ProductTable from "../../../component/admin/stockProduct/ProductTable";
import { formatVND } from "../../../utils/format";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { formatDate } from "../../../utils";
import Pagination from "../../../component/Pagiantion";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

const ITEMS_PER_PAGE = 8;

const StockPage = () => {
  const { t } = useTranslation("stock");
  const currentUserRole = useSelector((state) => state.account?.user?.usr_role);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [filters, setFilters] = useState({
    stockStatus: "",
    categoryId: "",
    search: "",
  });
  const [selectedCategoryName, setSelectedCategoryName] = useState(
    t("allCategories")
  );
  const [activeTab, setActiveTab] = useState("all");
  const [activeCollapse, setActiveCollapse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUnpublishing, setIsUnpublishing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [allCount, setAllCount] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [draftCount, setDraftCount] = useState(0);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteProductIds, setDeleteProductIds] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    if (
      selectedCategoryName === "Tất cả danh mục" ||
      selectedCategoryName === "All categories"
    ) {
      setSelectedCategoryName(t("allCategories"));
    }
  }, [t]);

  useEffect(() => {
    const handle = setTimeout(() => {
      const nextSearch = searchInput.trim();
      if (filters.search === nextSearch) {
        return;
      }
      setFilters((prev) => ({
        ...prev,
        search: nextSearch,
      }));
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(handle);
  }, [searchInput, filters.search]);

  useEffect(() => {
    fetchTabDataAndCounts();
  }, [activeTab, currentPage, filters.stockStatus, filters.categoryId, filters.search]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
  };

  const fetchTabCounts = async () => {
    try {
      const allResponse = await getAllProduct({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        ...filters,
      });
      setAllCount(allResponse?.metadata?.pagination?.totalResult || 0);

      const publishedResponse = await getPublishedProduct({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        ...filters,
      });
      setPublishedCount(
        publishedResponse?.metadata?.pagination?.totalResult || 0
      );

      const draftResponse = await getDraftProduct({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        ...filters,
      });
      setDraftCount(draftResponse?.metadata?.pagination?.totalResult || 0);
    } catch (error) {}
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fetchTabData = async () => {
    try {
      let response;
      if (activeTab === "all")
        response = await getAllProduct({
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          ...filters,
        });
      if (activeTab === "published")
        response = await getPublishedProduct({
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          ...filters,
        });
      if (activeTab === "draft")
        response = await getDraftProduct({
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          ...filters,
        });

      if (response && response.metadata) {
        setProducts(response.metadata.products);
        setFilteredProducts(response.metadata.products);
        setTotalPages(response.metadata.pagination.totalPages);
      }
    } catch (error) {}
  };

  const fetchTabDataAndCounts = async () => {
    setIsLoading(true);

    try {
      await Promise.all([fetchTabCounts(), fetchTabData()]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublishSelected = async () => {
    if (selectedProducts.length === 0) {
      toast.error(t("selectPublishPrompt"));
      return;
    }

    // Kiểm tra trạng thái của sản phẩm trước khi publish
    const productsToPublish = products.filter(
      (product) =>
        selectedProducts.includes(product._id) && !product.isPublished
    );

    if (productsToPublish.length === 0) {
      toast.error(t("allPublished"));
      return;
    }

    try {
      setIsPublishing(true);
      await Promise.all(
        productsToPublish.map(
          async (product) => await publishProcduct(product._id)
        )
      );
      toast.success(
        t("publishSuccess", { count: productsToPublish.length })
      );
      await fetchTabDataAndCounts();
      setSelectedProducts([]);
    } catch (error) {
      toast.error(t("publishError"));
    } finally {
      setIsPublishing(false);
    }
  };

  const handleUnpublishSelected = async () => {
    if (selectedProducts.length === 0) {
      toast.error(t("selectUnpublishPrompt"));
      return;
    }

    // Kiểm tra trạng thái của sản phẩm trước khi unpublish
    const productsToUnpublish = products.filter(
      (product) => selectedProducts.includes(product._id) && product.isPublished
    );

    if (productsToUnpublish.length === 0) {
      toast.error(t("allUnpublished"));
      return;
    }

    try {
      setIsUnpublishing(true);
      await Promise.all(
        productsToUnpublish.map(
          async (product) => await unPublishProcduct(product._id)
        )
      );
      toast.success(
        t("unpublishSuccess", { count: productsToUnpublish.length })
      );
      await fetchTabDataAndCounts();
      setSelectedProducts([]);
    } catch (error) {
      toast.error(t("unpublishError"));
    } finally {
      setIsUnpublishing(false);
    }
  };

  // Show confirmation modal for deletion
  const handleDeleteSelected = () => {
    if (selectedProducts.length === 0) {
      toast.error(t("selectDeletePrompt"));
      return;
    }

    setDeleteProductIds(selectedProducts);
    setIsDeleteModalOpen(true);
  };

  // Confirm delete action
  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      await Promise.all(deleteProductIds.map((id) => deleteProduct(id)));
      toast.success(t("deleteSuccess", { count: deleteProductIds.length }));
      await fetchTabDataAndCounts();
      setSelectedProducts([]);
    } catch (error) {
      toast.error(t("deleteError"));
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchTabDataAndCounts();
    setIsRefreshing(false);
    toast.success(t("refreshSuccess"));
  };

  const handleSelectProduct = (productId) => {
    let updatedSelection = [...selectedProducts];
    if (selectedProducts.includes(productId)) {
      updatedSelection = updatedSelection.filter((id) => id !== productId);
    } else {
      updatedSelection.push(productId);
    }
    setSelectedProducts(updatedSelection);
  };

  const handleSelectAll = () => {
    const isAllSelected = paginatedProducts().every((product) =>
      selectedProducts.includes(product._id)
    );
    let updatedSelection = [...selectedProducts];
    if (isAllSelected) {
      updatedSelection = updatedSelection.filter(
        (id) => !paginatedProducts().some((product) => product._id === id)
      );
    } else {
      paginatedProducts().forEach((product) => {
        if (!updatedSelection.includes(product._id)) {
          updatedSelection.push(product._id);
        }
      });
    }
    setSelectedProducts(updatedSelection);
  };

  const paginatedProducts = () => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  };

  const toggleCollapse = (id) => {
    setActiveCollapse((prev) => (prev === id ? null : id));
  };

  const navigate = useNavigate();

  const handleEditProduct = (id) => {
    navigate(`/admin/products/edit/${id}`);
  };
  const DeleteModal = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 flex justify-center items-center z-50 animate-fadeIn">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 sm:p-8 w-full max-w-md mx-4 shadow-2xl animate-scaleIn border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
              <FiAlertCircle className="text-red-600 dark:text-red-400 text-3xl" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                {t("deleteConfirmTitle")}
              </h3>
              <p className="text-gray-500 dark:text-gray-300 text-sm">
                {t("deleteConfirmSubtitle")}
              </p>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-200 mb-6 leading-relaxed">
            {t("deleteConfirmMessage", { count: deleteProductIds.length })}
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="px-6 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50"
            >
              {t("cancel")}
            </button>
            <button
              onClick={() => onConfirm()}
              disabled={isDeleting}
              className="px-6 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center gap-2"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  {t("deleting")}
                </>
              ) : (
                <>
                  <FiTrash2 />
                  {t("deleteNow")}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };
  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 sm:px-8 py-5 sm:py-6 rounded-2xl shadow-xl mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <FiPackage className="text-white text-2xl sm:text-3xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {t("Product Management")}
              </h1>
              <p className="text-blue-100 text-sm mt-1">{t("subtitle")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1.5 bg-blue-500/30 text-white text-xs sm:text-sm rounded-full font-medium backdrop-blur-sm border border-white/20">
              {currentUserRole === "ADMIN" ? t("roleAdmin") : t("roleManager")}
            </span>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition-all duration-200 backdrop-blur-sm border border-white/20 disabled:opacity-50"
            >
              <FiRefreshCw
                className={`text-lg ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? t("refreshing") : t("refresh")}
            </button>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap gap-3 mt-6">
          <Link
            to="/admin/category-create"
            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200 text-sm sm:text-base font-medium"
          >
            <BiPlus className="text-xl" /> {t("Create Category")}
          </Link>

          <Link
            to="/admin/products/add"
            className="flex items-center gap-2 bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-300 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-200 text-sm sm:text-base font-medium"
          >
            <BiPlus className="text-xl" /> {t("Add Product")}
          </Link>
        </div>
      </div>

      <>
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-6 bg-white dark:bg-gray-900 p-2 rounded-xl shadow-md border border-blue-100 dark:border-gray-700">
            {[
              {
                label: t("All"),
                value: "all",
                count: allCount,
                icon: FiPackage,
                color: "blue",
              },
              {
                label: t("Published"),
                value: "published",
                count: publishedCount,
                icon: FiCheckCircle,
                color: "green",
              },
              {
                label: t("Draft"),
                value: "draft",
                count: draftCount,
                icon: FiEyeOff,
                color: "gray",
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  onClick={() => {
                    setActiveTab(tab.value);
                    setCurrentPage(1);
                  }}
                  className={`flex items-center gap-2 font-semibold px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg`
                      : "text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  <Icon className="text-base sm:text-lg" />
                  {tab.label}
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs sm:text-sm font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filters & Actions */}
          <div className="mb-6 bg-white dark:bg-gray-900 p-4 sm:p-6 rounded-2xl shadow-lg border border-blue-100 dark:border-gray-700">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                  <FiFilter className="text-blue-600 text-xl" />
                  <span className="font-semibold">{t("filterLabel")}</span>
                </div>
                <ProductFilter
                  filters={filters}
                  setFilters={setFilters}
                  selectedCategoryName={selectedCategoryName}
                  setSelectedCategoryName={setSelectedCategoryName}
                />
                <div className="w-full sm:w-64">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(event) => handleSearchChange(event.target.value)}
                    placeholder="Tìm sản phẩm..."
                    className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleUnpublishSelected}
                  disabled={selectedProducts.length === 0 || isUnpublishing}
                  className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 sm:px-5 py-2 rounded-xl hover:from-orange-600 hover:to-orange-700 shadow-md hover:shadow-lg transition-all duration-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUnpublishing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      {t("unpublishProcessing")}
                    </>
                  ) : (
                    <>
                      <FiEyeOff className="text-lg" />
                      {t("Unpublish")}{" "}
                      {selectedProducts.length > 0 &&
                        `(${selectedProducts.length})`}
                    </>
                  )}
                </button>
                <button
                  onClick={handlePublishSelected}
                  disabled={selectedProducts.length === 0 || isPublishing}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 sm:px-5 py-2 rounded-xl hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg transition-all duration-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPublishing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      {t("publishProcessing")}
                    </>
                  ) : (
                    <>
                      <FiEye className="text-lg" />
                      {t("Publish")}{" "}
                      {selectedProducts.length > 0 &&
                        `(${selectedProducts.length})`}
                    </>
                  )}
                </button>
                <button
                  onClick={handleDeleteSelected}
                  disabled={selectedProducts.length === 0}
                  className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 sm:px-5 py-2 rounded-xl hover:from-red-600 hover:to-red-700 shadow-md hover:shadow-lg transition-all duration-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiTrash2 className="text-lg" />
                  {t("Delete")}{" "}
                  {selectedProducts.length > 0 &&
                    `(${selectedProducts.length})`}
                </button>
              </div>
            </div>

            {/* Selection Info */}
            {selectedProducts.length > 0 && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-800 rounded-lg flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-200">
                  <FiCheckCircle className="text-lg" />
                  <span className="font-medium">
                    {t("selectedCount", { count: selectedProducts.length })}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedProducts([])}
                  className="text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 font-medium text-sm"
                >
                  {t("clearSelection")}
                </button>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-col justify-center items-center min-h-[400px] gap-4 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-blue-100 dark:border-gray-700">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
              <p className="text-gray-600 dark:text-gray-300 font-medium">
                {t("loadingProducts")}
              </p>
            </div>
          ) : (
            <>
              {/* Product Table */}
              <div className="hidden md:block bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-blue-100 dark:border-gray-700 overflow-hidden">
                <ProductTable
                  products={products}
                  selectedProducts={selectedProducts}
                  setSelectedProducts={setSelectedProducts}
                  handleEditProduct={handleEditProduct}
                  fetchTabCounts={fetchTabCounts}
                  fetchTabData={fetchTabData}
                  t={t}
                />
              </div>

              {/* Collapse View for Small Screens */}
              <div className="md:hidden space-y-4">
                <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 shadow-lg mb-4 rounded-xl border border-blue-100 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={paginatedProducts().every((product) =>
                        selectedProducts.includes(product._id)
                      )}
                      onChange={handleSelectAll}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <label className="font-semibold text-gray-700 dark:text-gray-200">
                      {t("statusAll")}
                    </label>
                  </div>
                  {selectedProducts.length > 0 && (
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 rounded-full text-sm font-bold">
                      {selectedProducts.length}
                    </span>
                  )}
                </div>
                {paginatedProducts().map((product) => (
                  <div
                    key={product._id}
                    className="bg-white dark:bg-gray-900 shadow-lg rounded-2xl p-5 border border-blue-100 dark:border-gray-700 hover:shadow-xl transition-all duration-200"
                  >
                    <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedProducts.includes(product._id)}
                          onChange={() => handleSelectProduct(product._id)}
                          className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <img
                          src={
                            product.product_thumb ||
                            "https://via.placeholder.com/50"
                          }
                          className="h-16 w-16 rounded-xl object-cover border-2 border-blue-100 dark:border-blue-900/40"
                          alt={product.product_name}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-800 dark:text-gray-100 mb-1 line-clamp-2">
                            {product.product_name}
                          </p>
                          <p className="text-lg font-bold text-blue-600 dark:text-blue-300">
                            {formatVND(product.product_price)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEditProduct(product._id)}
                          className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                        >
                          <AiOutlineEdit className="text-xl" />
                        </button>
                        <button
                          onClick={() => toggleCollapse(product._id)}
                          className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                        >
                          <AiOutlineDown
                            className={`text-xl ${
                              activeCollapse === product._id ? "rotate-180" : ""
                            } transition-transform`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Collapse content */}
                    {activeCollapse === product._id && (
                      <div className="mt-4 bg-gradient-to-br from-blue-50 to-blue-100/30 dark:from-gray-900 dark:to-gray-800/60 p-4 rounded-xl border border-blue-200 dark:border-blue-800 space-y-3 animate-slideInFromBottom">
                        <div className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-200 font-medium">
                            {t("Stock")}:
                          </span>
                          <span className="font-bold text-gray-800 dark:text-gray-100">
                            {product.product_quantity}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-200 font-medium">
                            {t("Price")}:
                          </span>
                          <span className="font-bold text-blue-600 dark:text-blue-300">
                            {formatVND(product.product_price)}
                          </span>
                        </div>
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-200 font-medium">
                            {t("Category")}:
                          </span>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {product.product_category.map((c, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 rounded-full text-sm font-medium"
                              >
                                {c.category_name}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-200 font-medium">
                            {t("Tags")}:
                          </span>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {product.product_tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded text-xs"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-200 font-medium">
                            {t("Review")}:
                          </span>
                          <span className="font-bold text-yellow-600">
                            {product.product_ratingAverage} ★
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-white dark:bg-gray-800 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-200 font-medium">
                            {t("Date")}:
                          </span>
                          <span className="text-gray-700 dark:text-gray-200">
                            {formatDate(product.createdAt)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {products.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  isDeleteModalOpen={isDeleteModalOpen}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </>

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default StockPage;
