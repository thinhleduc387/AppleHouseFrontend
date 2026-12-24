import React, { useState, useEffect } from "react";
import { AiOutlineReload } from "react-icons/ai";
import { FiTrendingUp, FiPackage, FiBarChart2, FiAward } from "react-icons/fi";
import Loading from "../../../component/Loading";
import { formatVND } from "../../../utils/format";
import { getTopProduct } from "../../../config/api";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

const TopProductPage = () => {
  const { t } = useTranslation("topProduct");
  const currentUserRole = useSelector((state) => state.account?.user?.usr_role);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [categoriesWithProducts, setCategoriesWithProducts] = useState([]);

  useEffect(() => {
    handleGetTopProducts();
  }, []);

  const handleGetTopProducts = async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    
    try {
      const response = await getTopProduct();
      if (response.status === 200 && response.metadata) {
        console.log("🚀 ~ handleGetTopProducts ~ response:", response);
        setCategoriesWithProducts(response.metadata);
      } else {
        console.error("Failed to fetch top products.");
      }
    } catch (error) {
      console.error("Error fetching top products:", error);
    } finally {
      if (isRefresh) {
        setIsRefreshing(false);
      } else {
        setIsLoading(false);
      }
    }
  };

  // Tính tổng doanh thu
  const totalRevenue = categoriesWithProducts.reduce(
    (sum, cat) => sum + (cat.totalRevenue || 0),
    0
  );

  // Tính tổng sản phẩm bán ra
  const totalProductsSold = categoriesWithProducts.reduce(
    (sum, cat) =>
      sum +
      (cat.bestSold?.reduce(
        (catSum, product) => catSum + (product.product_quantitySold || 0),
        0
      ) || 0),
    0
  );

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gradient-to-br from-blue-50 to-blue-100/30 dark:from-gray-900 dark:to-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Header with Role Badge */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 sm:px-6 py-5 sm:py-6 rounded-2xl shadow-xl mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <FiTrendingUp className="text-white text-2xl sm:text-3xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {t("topProducts")}
              </h1>
              <p className="text-blue-100 text-sm mt-1">{t("subTitle")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1.5 bg-blue-500/30 text-white text-xs sm:text-sm rounded-full font-medium backdrop-blur-sm border border-white/20">
              {currentUserRole === "ADMIN" ? t("roleAdmin") : t("roleManager")}
            </span>
            <button
              onClick={() => handleGetTopProducts(true)}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition-all duration-200 backdrop-blur-sm border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <AiOutlineReload
                className={`text-xl ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? t("refreshing") : t("refresh")}
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col justify-center items-center min-h-[500px] gap-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">
            {t("loading")}
          </p>
        </div>
      ) : categoriesWithProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
          <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center">
            <FiPackage className="text-blue-400 text-5xl" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            {t("noDataTitle")}
          </h3>
          <p className="text-gray-500 dark:text-gray-300 text-center max-w-md">
            {t("noDataDesc")}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 sm:p-6 rounded-2xl shadow-lg text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <FiBarChart2 className="text-2xl" />
                </div>
                <span className="text-blue-100 text-sm font-medium">
                  {t("totalRevenue")}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-1">
                {formatVND(totalRevenue)}
              </h3>
              <p className="text-blue-100 text-sm">{t("fromAllCategories")}</p>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 p-5 sm:p-6 rounded-2xl shadow-lg text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <FiPackage className="text-2xl" />
                </div>
                <span className="text-green-100 text-sm font-medium">
                  {t("soldLabel")}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-1">
                {totalProductsSold.toLocaleString()}
              </h3>
              <p className="text-green-100 text-sm">{t("products")}</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-5 sm:p-6 rounded-2xl shadow-lg text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <FiAward className="text-2xl" />
                </div>
                <span className="text-purple-100 text-sm font-medium">
                  {t("categories")}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-1">
                {categoriesWithProducts.length}
              </h3>
              <p className="text-purple-100 text-sm">{t("active")}</p>
            </div>
          </div>

          {/* Top Sales by Categories */}
          <div className="bg-white dark:bg-gray-900 p-4 sm:p-6 lg:p-8 rounded-2xl shadow-lg border border-blue-100 dark:border-gray-700 transition-colors duration-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <FiBarChart2 className="text-white text-xl" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100">
                {t("topSalesByCategories")}
              </h2>
            </div>
            <div className="space-y-4 sm:space-y-5">
              {categoriesWithProducts.map((category, index) => {
                const percentage = totalRevenue > 0 
                  ? ((category.totalRevenue || 0) / totalRevenue) * 100 
                  : 0;
                
                return (
                  <div
                    key={index}
                    className="space-y-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-transparent dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-gray-800 transition-all duration-200"
                  >
                    {/* Category Name and Value */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </span>
                        <span className="text-gray-800 dark:text-gray-100 text-base sm:text-lg font-semibold">
                          {category.category?.category_name || t("unknownCategory")}
                        </span>
                      </div>
                      <span className="text-blue-600 dark:text-blue-300 text-base sm:text-lg font-bold">
                        {formatVND(category.totalRevenue || 0)}
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-blue-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 shadow-sm"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-center text-xs sm:text-sm">
                      <span className="text-gray-500 dark:text-gray-300">
                        {t("productsCount", { count: category.bestSold?.length || 0 })}
                      </span>
                      <span className="text-blue-600 dark:text-blue-300 font-semibold">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Best Sold Products By Category */}
          <div className="space-y-6">
            {categoriesWithProducts
              .filter((category) => category.bestSold?.length > 0)
              .map((category, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-gray-900 p-4 sm:p-6 lg:p-8 rounded-2xl shadow-lg border border-blue-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300"
                >
                  {/* Category Info */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-6 pb-6 border-b border-blue-100 dark:border-gray-700">
                    <div className="relative group">
                      <img
                        src={category.category?.category_img || ""}
                        alt={category.category?.category_name || "Category"}
                        className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-2xl object-cover shadow-lg ring-4 ring-blue-100 dark:ring-blue-900/40 group-hover:ring-blue-300 dark:group-hover:ring-blue-500 transition-all duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 to-transparent rounded-2xl"></div>
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">
                        {category.category?.category_name || t("unknownCategory")}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 rounded-full font-semibold">
                          {t("productsCount", { count: category.bestSold?.length || 0 })}
                        </span>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-200 rounded-full font-semibold">
                          {t("revenue")}: {formatVND(category.totalRevenue || 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Best Sold Products Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                        {category.bestSold.map((product, productIndex) => (
                          <div
                            key={product._id}
                            className="group bg-gradient-to-b from-white to-blue-50/30 dark:from-gray-900 dark:to-gray-800/60 p-4 sm:p-5 rounded-2xl shadow-md hover:shadow-xl border border-blue-100 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 flex flex-col transition-all duration-300 hover:-translate-y-1"
                          >
                        {/* Rank Badge */}
                        <div className="flex justify-between items-start mb-3">
                          <span className="px-2.5 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded-lg shadow-md">
                            #{productIndex + 1}
                          </span>
                          <FiTrendingUp className="text-blue-500 text-xl" />
                        </div>

                        {/* Product Image */}
                        <div className="relative mb-4 bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm">
                          <img
                            src={product.product_thumb}
                            alt={product.product_name}
                            className="w-full h-32 sm:h-36 lg:h-40 object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* Product Name */}
                        <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-3 line-clamp-2 min-h-[3rem] group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors duration-200">
                          {product.product_name}
                        </h3>

                        {/* Product Stats */}
                        <div className="mt-auto space-y-2">
                          <div className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-200 font-medium">
                              {t("available")}:
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-green-600 dark:text-green-300">
                              {product.product_quantity}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-blue-50 dark:bg-blue-900/40 rounded-lg border border-blue-200 dark:border-blue-800">
                            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-200 font-medium">
                              {t("sold")}:
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-300">
                              {product.product_quantitySold}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TopProductPage;
