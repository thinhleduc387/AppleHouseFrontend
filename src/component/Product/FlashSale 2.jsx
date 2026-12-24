import { useRef, useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "../../style/snow.css";
import FlashSaleItem from "./FlashSaleItem";
import { getFlashSaleActive } from "../../config/api";
import { Link } from "react-router-dom";

const FlashSale = ({
  interactive = true,
  showPlaceholderWhenEmpty = false,
}) => {
  const scrollRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(0);
  const [totalProductsToShow, setTotalProductsToShow] = useState(4);
  const [timeLeft, setTimeLeft] = useState(3600);
  const [products, setProducts] = useState([]);
  const [isUpcoming, setIsUpcoming] = useState();
  const [flashSaleName, setFlashSaleName] = useState("");

  const handleGetFlashSale = async () => {
    try {
      const response = await getFlashSaleActive();
      console.log("getFlashSaleActive response:", response);
      if (response?.status === 200) {
        const { startTime, endTime, appliedProduct, prom_name } =
          response.metadata || {};

        const now = new Date().getTime() + 7 * 60 * 60 * 1000;
        const startTimeMs = startTime ? new Date(startTime).getTime() : now;
        const endTimeMs = endTime ? new Date(endTime).getTime() : now;

        const timeRemaining = Math.max(0, Math.floor((endTimeMs - now) / 1000));

        setFlashSaleName(prom_name || "Flash Sale");
        setProducts(appliedProduct || []);

        if (now < startTimeMs) {
          setIsUpcoming(true);
          setTimeLeft(Math.floor((startTimeMs - now) / 1000));
        } else {
          setIsUpcoming(false);
          setTimeLeft(timeRemaining);
        }
      } else {
        console.warn(
          "getFlashSaleActive unexpected status:",
          response?.status,
          response
        );
        setProducts([]);
      }
    } catch (error) {
      console.error("getFlashSaleActive error:", error);
      setProducts([]);
    }
  };

  useEffect(() => {
    handleGetFlashSale();
    const interval = setInterval(() => {
      setTimeLeft((prevTime) => (prevTime > 0 ? prevTime - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      handleGetFlashSale();
      setTimeLeft(1);
    }
  }, [timeLeft]);

  const formatTime = (time) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    const updateCardWidth = () => {
      if (scrollRef.current) {
        const firstCard = scrollRef.current.firstChild;
        if (firstCard) {
          setCardWidth(firstCard.offsetWidth + 16);
        }
      }
    };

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
      updateCardWidth();
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const scrollLeft = () => {
    if (!interactive || !scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: -cardWidth * totalProductsToShow,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    if (!interactive || !scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: cardWidth * totalProductsToShow,
      behavior: "smooth",
    });
  };

  if (!products.length) {
    if (showPlaceholderWhenEmpty) {
      return (
        <div className="p-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-600">
          Chưa có Flash Sale đang chạy. Tạo sự kiện Flash Sale và publish để xem
          trước tại đây.
        </div>
      );
    }
    return null;
  }

  return (
    <div className="relative px-4 sm:px-6 mt-10 md:mt-12 mb-12 md:mb-16">
      <div
        className="relative p-4 sm:p-6 max-w-screen-xl mx-auto rounded-xl overflow-hidden shadow-lg"
        style={{
          backgroundImage:
            'url("https://treobangron.com.vn/wp-content/uploads/2022/09/background-tet-2023-2-2.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="initial-snow">
          {Array.from({ length: 50 }).map((_, index) => (
            <div key={index} className="snow">
              &#x1F9E7;
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between bg-gradient-to-r from-yellow-500 to-red-500 text-white px-6 py-4 rounded-lg mb-6 shadow-lg">
          <h2 className="text-2xl font-bold">{flashSaleName}</h2>
          <div className="flex items-center gap-4">
            {isUpcoming ? (
              <>
                <span className="text-sm font-semibold uppercase tracking-wider">
                  Bắt đầu sau:
                </span>
                <div className="flex gap-1">
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 text-red-500 dark:text-red-300 rounded-lg text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[0]}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-300">
                      Giờ
                    </span>
                  </div>
                  <span className="text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 text-red-500 dark:text-red-300 rounded-lg text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[1]}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-300">
                      Phút
                    </span>
                  </div>
                  <span className="text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 text-red-500 dark:text-red-300 rounded-lg text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[2]}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-300">
                      Giây
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <span className="text-sm font-semibold uppercase tracking-wider">
                  Kết thúc trong:
                </span>
                <div className="flex gap-1">
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 text-red-500 dark:text-red-300 rounded-lg text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[0]}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-300">
                      Giờ
                    </span>
                  </div>
                  <span className="text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 text-red-500 dark:text-red-300 rounded-lg text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[1]}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-300">
                      Phút
                    </span>
                  </div>
                  <span className="text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 text-red-500 dark:text-red-300 rounded-lg text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[2]}
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-300">
                      Giây
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <button
          onClick={scrollLeft}
          className="absolute left-2 top-1/2 transform -translate-y-1/2 text-white text-2xl pl-2 z-10 rounded-full shadow-md"
        >
          <FaChevronLeft />
        </button>

        <div
          className="flex space-x-4 overflow-x-auto scrollbar-hide px-4 scroll-smooth"
          ref={scrollRef}
        >
          {products.map((product, index) => (
            <div
              key={index}
              className="flex-none z-10"
              style={{
                width: `calc((100% - ${
                  16 * (totalProductsToShow - 1)
                }px) / ${totalProductsToShow})`,
              }}
            >
              {interactive ? (
                <Link to={`/products/${product._id}`}>
                  <FlashSaleItem
                    product={product}
                    isForShow={true}
                    isUpcoming={isUpcoming}
                  />
                </Link>
              ) : (
                <div className="select-none">
                  <FlashSaleItem
                    product={product}
                    isForShow={true}
                    isUpcoming={isUpcoming}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={scrollRight}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white text-2xl pr-2 rounded-full shadow-md"
        >
          <FaChevronRight />
        </button>
      </div>
    </div>
  );
};

export default FlashSale;
