import { useRef, useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import ProductItem from "../Product/ProductItem";
import { getRecommendCBF, getRecommendNCF } from "../../config/api";

const RecommendSection = ({ title = "Gợi ý hôm nay", productId }) => {
  const scrollRef = useRef(null);
  const [totalProductsToShow, setTotalProductsToShow] = useState(4);
  const [listProduct, setListProduct] = useState([]);
  const [isLeftVisible, setIsLeftVisible] = useState(false);
  const [isRightVisible, setIsRightVisible] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    const handleGetLsitProduct = async () => {
      let response;
      if (productId) {
        response = await getRecommendCBF({ productId });
      } else {
        response = await getRecommendNCF();
      }

      if (response.status === 200) {
        const productsMap = response.metadata.map((product) => {
          return {
            id: product._id,
            imageSrc: product.product_thumb,
            link: `/products/${product?.product_slug}`,
            name: product.product_name,
            productPrice: {
              originalPrice: product.product_price.originalPrice,
              priceAfterDiscount: product.product_price.priceAfterDiscount,
              discount: product.product_price.discount,
            },
            rating: product?.product_ratingAverage,
            tags: product?.product_tags,
          };
        });
        setListProduct(productsMap);
      }
    };
    handleGetLsitProduct();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setTotalProductsToShow(1);
      } else if (window.innerWidth < 800) {
        setTotalProductsToShow(2);
      } else if (window.innerWidth < 1180) {
        setTotalProductsToShow(3);
      } else {
        setTotalProductsToShow(4);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setIsLeftVisible(scrollLeft > 10);
      setIsRightVisible(scrollLeft < scrollWidth - clientWidth - 10);

      // Update current page based on scroll position
      const itemWidth = scrollRef.current.clientWidth;
      const page = Math.round(scrollLeft / itemWidth);
      setCurrentPage(page);
    }
  };

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll);
      handleScroll();
      return () => scrollContainer.removeEventListener("scroll", handleScroll);
    }
  }, [listProduct]);

  const scrollLeft = () => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth;
      scrollRef.current.scrollBy({
        left: -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth;
      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const totalPages = Math.ceil(listProduct.length / totalProductsToShow);

  // Không render nếu không có sản phẩm
  if (!listProduct || listProduct.length === 0) {
    return null;
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="w-1 h-8 bg-blue-600 rounded-full"></span>
            {title}
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={scrollLeft}
            className={`p-2.5 rounded-lg transition-all duration-300 ${
              isLeftVisible
                ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg transform hover:-translate-x-0.5"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
            }`}
            disabled={!isLeftVisible}
            aria-label="Previous products"
          >
            <FaChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={scrollRight}
            className={`p-2.5 rounded-lg transition-all duration-300 ${
              isRightVisible
                ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg transform hover:translate-x-0.5"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
            }`}
            disabled={!isRightVisible}
            aria-label="Next products"
          >
            <FaChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Products Slider */}
      <div className="relative group">
        <div
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
          ref={scrollRef}
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            scrollSnapType: "x mandatory",
          }}
        >
          {listProduct.map((product, index) => (
            <div
              key={product.id}
              className="flex-shrink-0 transition-all duration-300 hover:scale-[1.02]"
              style={{
                width: `calc((100% - ${
                  16 * (totalProductsToShow - 1)
                }px) / ${totalProductsToShow})`,
                minWidth: "250px",
                scrollSnapAlign: "start",
              }}
            >
              <ProductItem product={product} isForShow={true} />
            </div>
          ))}
        </div>

        {/* Gradient Overlays */}
        {isLeftVisible && (
          <div className="absolute left-0 top-0 bottom-4 w-12 bg-gradient-to-r from-white dark:from-gray-900 to-transparent pointer-events-none" />
        )}
        {isRightVisible && (
          <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-white dark:from-gray-900 to-transparent pointer-events-none" />
        )}
      </div>

      {/* Pagination Dots */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (scrollRef.current) {
                  const scrollAmount = scrollRef.current.clientWidth * index;
                  scrollRef.current.scrollTo({
                    left: scrollAmount,
                    behavior: "smooth",
                  });
                }
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentPage === index
                  ? "w-8 bg-blue-600 dark:bg-blue-500"
                  : "w-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500"
              }`}
              aria-label={`Go to page ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendSection;
