import { useState, useEffect, memo, useRef } from "react";
import { useLocation } from "react-router-dom";
import FilterSidebar from "../../../component/Product/FilterSidebar";
import ProductItem from "../../../component/Product/ProductItem";
import { getShopSetting, searchProduct } from "../../../config/api";
import SortButton from "../../../component/Product/SortButton";
import { SortOptions } from "../../../component/Product/SortButton/sortOption";
import Pagination from "../../../component/Pagiantion";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { FaFilter } from "react-icons/fa";

const ITEMS_PER_PAGE = 9;
const DEFAULT_MAX_PRICE = 50000000;

const SearchPage = () => {
  const { t } = useTranslation("searchPage");
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  const searchTerm = queryParams.get("s");
  const [numberResult, setNumberResult] = useState(0);
  const [priceMaxLimit, setPriceMaxLimit] = useState(DEFAULT_MAX_PRICE);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(minPrice);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(maxPrice);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [productList, setProductList] = useState([]);
  const [selectedOption, setSelectedOption] = useState(SortOptions.newest);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pendingPageResetRef = useRef(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filtersReady, setFiltersReady] = useState(false);

  const handleGetListSearchProduct = async () => {
    setLoading(true);
    try {
      const response = await searchProduct({
        textSearch: searchTerm,
        minPrice: debouncedMinPrice,
        maxPrice: debouncedMaxPrice,
        sortBy: selectedOption,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });

      if (response && response.status === 200) {
        setNumberResult(response.metadata.pagination.totalResult);
        setTotalPages(response.metadata.pagination.totalPages);

        const products = response.metadata.products.map((product) => ({
          id: product._id,
          name: product?.product_name,
          imageSrc: product?.product_thumb,
          productPrice: product?.product_price,
          link: `/products/${product?.product_slug}`,
          rating: product?.product_ratingAverage,
          tags: product?.product_tags,
        }));

        setProductList(products);
      } else {
        setProductList([]);
      }
    } catch (error) {
      setProductList([]);
      if (
        error.response?.status === 401 &&
        error.response?.data?.message?.includes("Unauthorized")
      ) {
        toast.error(t("sessionExpired"));
      } else {
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchShopSettings = async () => {
      try {
        const response = await getShopSetting();
        let nextMaxLimit = DEFAULT_MAX_PRICE;
        if (response?.status === 200) {
          const settingMax = response?.metadata?.productFilterMaxPrice;
          if (typeof settingMax === "number" && settingMax > 0) {
            nextMaxLimit = settingMax;
          }
        }
        if (!isMounted) return;
        setPriceMaxLimit(nextMaxLimit);
        setMinPrice((prev) => Math.min(prev, nextMaxLimit));
        setMaxPrice((prev) =>
          prev === nextMaxLimit ? prev : nextMaxLimit
        );
        setDebouncedMinPrice((prev) => Math.min(prev, nextMaxLimit));
        setDebouncedMaxPrice((prev) =>
          prev === nextMaxLimit ? prev : nextMaxLimit
        );
      } catch (error) {
        console.error("Failed to fetch shop setting:", error);
      } finally {
        if (isMounted) setFiltersReady(true);
      }
    };
    fetchShopSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedMinPrice(minPrice);
      setDebouncedMaxPrice(maxPrice);
    }, 400);

    return () => clearTimeout(handler);
  }, [minPrice, maxPrice]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSortDropdown = () => {
    setIsSortDropdownOpen((prev) => !prev);
  };

  useEffect(() => {
    if (currentPage !== 1) {
      pendingPageResetRef.current = true;
      setCurrentPage(1);
    }
  }, [searchTerm, selectedOption, debouncedMinPrice, debouncedMaxPrice]);

  useEffect(() => {
    if (!filtersReady) return;
    if (pendingPageResetRef.current && currentPage !== 1) {
      return;
    }
    if (pendingPageResetRef.current && currentPage === 1) {
      pendingPageResetRef.current = false;
    }
    handleGetListSearchProduct();
  }, [
    filtersReady,
    searchTerm,
    currentPage,
    debouncedMinPrice,
    debouncedMaxPrice,
    selectedOption,
  ]);

  useEffect(() => {
    if (!isFilterOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFilterOpen]);

  return (
    <section className="bg-[#f3f4f6] dark:bg-gray-900 antialiased min-h-[90vh] transition-colors duration-300">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              onClick={() => setIsFilterOpen(false)}
              aria-label="Close filters overlay"
            />
            <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] bg-white dark:bg-gray-900 shadow-2xl rounded-t-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {t("filterTitle")}
                </h3>
                <button
                  type="button"
                  className="h-8 w-8 flex items-center justify-center rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => setIsFilterOpen(false)}
                  aria-label="Close filters"
                >
                  X
                </button>
              </div>
              <div className="max-h-[calc(85vh-52px)] overflow-y-auto">
                <FilterSidebar
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  maxPriceLimit={priceMaxLimit}
                  setMinPrice={setMinPrice}
                  setMaxPrice={setMaxPrice}
                  isMobile
                  showTitle={false}
                  className="rounded-none shadow-none"
                />
              </div>
            </div>
          </div>
        )}
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
          <FilterSidebar
            minPrice={minPrice}
            maxPrice={maxPrice}
            maxPriceLimit={priceMaxLimit}
            setMinPrice={setMinPrice}
            setMaxPrice={setMaxPrice}
          />
          <div className="flex-1">
            <div className="flex flex-col gap-3 mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t("foundResults", { count: numberResult, term: searchTerm })}
              </h3>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  className="lg:hidden inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setIsFilterOpen(true)}
                >
                  <FaFilter className="h-4 w-4" />
                  {t("filterButton")}
                </button>
                <div className="w-full sm:w-auto sm:ml-auto">
                  <SortButton
                    isSortDropdownOpen={isSortDropdownOpen}
                    toggleSortDropdown={toggleSortDropdown}
                    selectedOption={selectedOption}
                    setSelectedOption={setSelectedOption}
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 dark:border-blue-400"></div>
              </div>
            ) : productList.length === 0 ? (
              <div className="text-center text-lg text-gray-600 dark:text-gray-300">
                {t("noProductsFound")}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                  {productList.map((product) => (
                    <ProductItem
                      key={product.id}
                      product={product}
                      isEdit={false}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </div>
      <div className="pb-10"></div>
    </section>
  );
};

export default memo(SearchPage);
