import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import ProductItem from "../../../component/Product/ProductItem";
import Pagination from "../../../component/Pagiantion";
import { searchByImage, getImageLink } from "../../../config/api";

const ITEMS_PER_PAGE = 9;

const SearchByImagePage = () => {
  const location = useLocation();
  const [listProduct, setListProduct] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resultCount, setResultCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [imageRequest, setImageRequest] = useState(
    location.state?.imageSearch || null
  );
  const resolvedImageUrlRef = useRef(null);
  const searchIdRef = useRef(null);

  useEffect(() => {
    console.log("Location state:", location.state);
    if (location.state?.imageSearch) {
      resolvedImageUrlRef.current = null;
      setCurrentPage(1);
      setTotalPages(1);
      setListProduct([]);
      setResultCount(0);
      setErrorMessage("");
      searchIdRef.current = null;
      setImageRequest(location.state.imageSearch);
    }
  }, [location.state]);

  const createFormDataFromEntry = useCallback(async (entry) => {
    if (!entry) return null;

    if (entry.file) {
      const formData = new FormData();
      formData.append("file", entry.file);
      return formData;
    }

    if (entry.src?.startsWith("data:")) {
      const response = await fetch(entry.src);
      const blob = await response.blob();
      const extension = blob.type?.split("/")[1] || "png";
      const fileName = entry.label || `image-search-${Date.now()}.${extension}`;
      const formData = new FormData();
      formData.append("file", blob, fileName);
      return formData;
    }

    return null;
  }, []);

  const resolveImageUrl = useCallback(
    async (entry) => {
      if (!entry?.src) return null;

      if (entry.type !== "upload") {
        return entry.src;
      }

      const formData = await createFormDataFromEntry(entry);
      if (!formData) {
        throw new Error("Không thể chuẩn bị dữ liệu ảnh để tải lên.");
      }

      const uploadResponse = await getImageLink(formData);
      if (uploadResponse && uploadResponse.status === 200) {
        return uploadResponse.metadata?.image_url;
      }

      throw new Error(
        uploadResponse?.message || "Không thể tải ảnh lên máy chủ."
      );
    },
    [createFormDataFromEntry]
  );

  const handleSearchByImage = useCallback(
    async (entry, page) => {
      if (!entry?.src) return;
      setLoading(true);
      setErrorMessage("");
      try {
        let imageUrl = resolvedImageUrlRef.current;

        if (!imageUrl) {
          imageUrl = await resolveImageUrl(entry);
          if (!imageUrl) {
            throw new Error("Không có URL ảnh hợp lệ để tìm kiếm.");
          }
          resolvedImageUrlRef.current = imageUrl;
        }

        const response = await searchByImage({
          imageData: imageUrl,
          page,
          limit: ITEMS_PER_PAGE,
          searchId: searchIdRef.current,
        });
        console.log("Search By Image Response:", response);
        if (response && response.status === 200) {
          const products = (response.metadata?.data || []).map((product) => ({
            id: product._id,
            name: product?.product_name,
            imageSrc: product?.product_thumb,
            productPrice: product?.product_price,
            link: `/products/${product?.product_slug}`,
            rating: product?.product_ratingAverage,
            tags: product?.product_tags,
            similarScore: product?.similar_score,
          }));
          const pagination = response.metadata?.pagination || {};
          const totalResult =
            pagination.totalResult ?? response.metadata?.count ?? products.length;
          const totalPagesValue =
            pagination.totalPages ||
            Math.max(1, Math.ceil(totalResult / ITEMS_PER_PAGE));

          if (response.metadata?.searchId) {
            searchIdRef.current = response.metadata.searchId;
          }
          setListProduct(products);
          setResultCount(totalResult);
          setTotalPages(totalPagesValue);

          if (products.length === 0) {
            setErrorMessage("Không tìm thấy sản phẩm tương tự.");
          }
        } else {
          setListProduct([]);
          setResultCount(0);
          setTotalPages(1);
          throw new Error(
            response?.message || "Không thể tìm kiếm sản phẩm bằng ảnh."
          );
        }
      } catch (err) {
        const message =
          err?.response?.data?.message || err.message || "Đã xảy ra lỗi.";
        setErrorMessage(message);
        setListProduct([]);
        setResultCount(0);
        setTotalPages(1);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [resolveImageUrl]
  );

  useEffect(() => {
    if (!imageRequest) return;
    handleSearchByImage(imageRequest, currentPage);
  }, [imageRequest, currentPage, handleSearchByImage]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderEmptyState = () => (
    <div className="rounded-2xl bg-white p-6 text-center text-gray-600 shadow dark:bg-gray-800 dark:text-gray-200">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
        Chưa có ảnh để tìm kiếm
      </h2>
      <p className="mt-2 text-sm">
        Hãy sử dụng biểu tượng kính lúp hình ảnh ở thanh tìm kiếm để tải ảnh và
        khám phá sản phẩm tương tự.
      </p>
    </div>
  );

  return (
    <section className="min-h-[90vh] bg-[#f3f4f6] px-4 py-6 transition-colors duration-300 dark:bg-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-screen-xl">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Tìm kiếm bằng hình ảnh
        </h1>

        {!imageRequest ? (
          <div className="mt-6">{renderEmptyState()}</div>
        ) : (
          <>
            <div className="mt-4 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow dark:border-gray-700 dark:bg-gray-800">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  Hình ảnh đã chọn
                </p>
                <div className="mt-3 h-64 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
                  {imageRequest.src ? (
                    <img
                      src={imageRequest.src}
                      alt={imageRequest.label || "Ảnh tìm kiếm"}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                      Không có ảnh hiển thị
                    </div>
                  )}
                </div>
                {imageRequest.label && (
                  <p className="mt-2 truncate text-xs text-gray-500 dark:text-gray-400">
                    {imageRequest.label}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow dark:border-gray-700 dark:bg-gray-800">
                {loading ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
                  </div>
                ) : errorMessage ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-gray-600 dark:text-gray-300">
                    <p>{errorMessage}</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Kết quả tương tự
                    </p>
                    <p className="text-3xl font-semibold text-gray-900 dark:text-white">
                      {resultCount}
                    </p>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Danh sách các sản phẩm có thể phù hợp với hình ảnh bạn đã
                      chọn.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <div className="flex justify-center">
                  <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
                </div>
              ) : listProduct.length === 0 ? (
                <div className="rounded-2xl bg-white p-10 text-center text-gray-600 shadow dark:bg-gray-800 dark:text-gray-200">
                  {errorMessage ||
                    "Chúng tôi không tìm thấy sản phẩm phù hợp với ảnh đã cung cấp."}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {listProduct.map((product) => (
                      <ProductItem
                        key={product.id}
                        product={product}
                        isEdit={false}
                      />
                    ))}
                  </div>
                  {totalPages > 1 && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default SearchByImagePage;
