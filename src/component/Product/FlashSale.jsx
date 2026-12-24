import { useRef, useEffect, useState } from "react";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import "../../style/snow.css";
import FlashSaleItem from "./FlashSaleItem";
import { getFlashSaleActive } from "../../config/api";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const REFETCH_INTERVAL_MS = 10000;

const FlashSale = ({
  interactive = true,
  showPlaceholderWhenEmpty = false,
  styleConfig = {},
  config = {},
}) => {
  const { t } = useTranslation("flashSaleUser");
  const scrollRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(0);
  const [totalProductsToShow, setTotalProductsToShow] = useState(4);
  const [timeLeft, setTimeLeft] = useState(3600);
  const [products, setProducts] = useState([]);
  const [isUpcoming, setIsUpcoming] = useState();
  const [flashSaleName, setFlashSaleName] = useState(t("defaultTitle"));
  const currentIndexRef = useRef(0);
  const {
    headerGradientFrom = "#f97316",
    headerGradientTo = "#ef4444",
    headerTextColor = "#ffffff",
    accentColor = "#ef4444",
  } = styleConfig || {};
  const icon = config?.icon || "🧧";
  const fallingIcon = config?.fallingIcon || icon;
  const backgroundImage = config?.backgroundImage;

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

        setFlashSaleName(prom_name || t("defaultTitle"));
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

  // An expired sale keeps answering with 0 seconds remaining, so refetching the
  // moment the clock hits 0 sets it straight back to 0 and the component polls
  // as fast as the network allows. Space the retries out instead.
  const lastRefetchRef = useRef(0);
  useEffect(() => {
    if (timeLeft !== 0) return undefined;
    const wait = Math.max(0, REFETCH_INTERVAL_MS - (Date.now() - lastRefetchRef.current));
    const timer = setTimeout(() => {
      lastRefetchRef.current = Date.now();
      handleGetFlashSale();
      setTimeLeft(1);
    }, wait);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  useEffect(() => {
    setFlashSaleName((prev) =>
      !prev || prev === t("defaultTitle") ? t("defaultTitle") : prev
    );
  }, [t]);

  const formatTime = (time) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const computeCardWidth = () => {
    if (!scrollRef.current) return 0;
    const firstCard = scrollRef.current.firstChild;
    if (firstCard && firstCard instanceof HTMLElement) {
      return firstCard.offsetWidth + 16;
    }
    if (scrollRef.current.clientWidth) {
      return scrollRef.current.clientWidth / totalProductsToShow;
    }
    return 0;
  };

  const updateCardWidth = () => {
    const width = computeCardWidth();
    if (width) setCardWidth(width);
  };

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
      updateCardWidth();
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    updateCardWidth();
  }, [products.length, totalProductsToShow]);

  useEffect(() => {
    if (!scrollRef.current || !products.length || !cardWidth) return;
    const container = scrollRef.current;
    const maxIndex = Math.max(0, products.length - totalProductsToShow);
    if (maxIndex === 0) return;
    const interval = setInterval(() => {
      const remaining =
        products.length - (currentIndexRef.current + totalProductsToShow);
      if (remaining <= 0) {
        currentIndexRef.current = 0;
        container.scrollTo({ left: 0, behavior: "smooth" });
        return;
      }
      const step = Math.min(totalProductsToShow, remaining);
      const targetIndex = currentIndexRef.current + step;
      currentIndexRef.current = targetIndex;
      container.scrollTo({
        left: targetIndex * cardWidth,
        behavior: "smooth",
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [products.length, totalProductsToShow, cardWidth]);

  useEffect(() => {
    currentIndexRef.current = 0;
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0 });
    }
  }, [products.length, totalProductsToShow, cardWidth]);

  const scrollLeft = () => {
    if (!interactive || !scrollRef.current) return;
    const stepWidth = cardWidth || computeCardWidth();
    if (!stepWidth) return;
    const prevIndex = Math.max(
      0,
      currentIndexRef.current - totalProductsToShow
    );
    currentIndexRef.current = prevIndex;
    scrollRef.current.scrollTo({
      left: prevIndex * stepWidth,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    if (!interactive || !scrollRef.current) return;
    const stepWidth = cardWidth || computeCardWidth();
    if (!stepWidth) return;
    const remaining =
      products.length - (currentIndexRef.current + totalProductsToShow);
    if (remaining <= 0) return;
    const step = Math.min(totalProductsToShow, remaining);
    const nextIndex = currentIndexRef.current + step;
    currentIndexRef.current = nextIndex;
    scrollRef.current.scrollTo({
      left: nextIndex * stepWidth,
      behavior: "smooth",
    });
  };

  if (!products.length) {
    if (showPlaceholderWhenEmpty) {
      return (
        <div className="p-4 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-600 dark:text-gray-200">
          {t("placeholderTitle")} {t("placeholderDescription")}
        </div>
      );
    }
    return null;
  }

  return (
    <div className="relative px-4 sm:px-6 mt-10 md:mt-12 mb-12 md:mb-16 text-gray-900 dark:text-gray-100">
      <div
        className="relative p-4 sm:p-6 max-w-screen-xl mx-auto rounded-xl overflow-hidden shadow-lg"
        style={{
          backgroundColor: "transparent",
          backgroundImage: backgroundImage
            ? `url(${backgroundImage})`
            : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="initial-snow">
          {Array.from({ length: 50 }).map((_, index) => (
            <div key={index} className="snow">
              {fallingIcon}
            </div>
          ))}
        </div>

        <div
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 rounded-lg mb-6 shadow-lg"
          style={{
            background: `linear-gradient(90deg, ${headerGradientFrom}, ${headerGradientTo})`,
            color: headerTextColor,
          }}
        >
          <div className="flex items-center justify-center sm:justify-start gap-3 min-w-0 text-center sm:text-left sm:flex-1">
            <span className="text-2xl sm:text-3xl leading-none shrink-0">
              {icon}
            </span>
            <h2
              className="text-lg sm:text-2xl font-bold leading-snug break-words"
              style={{ color: headerTextColor }}
            >
              {flashSaleName}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto justify-center sm:justify-end">
            {isUpcoming ? (
              <>
                <span className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider">
                  {t("startsIn")}
                </span>
                <div className="flex gap-1">
                  <div className="flex flex-col items-center justify-center w-9 h-9 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/80 text-red-500 dark:text-red-400 rounded-md text-sm sm:text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[0]}
                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-300">
                      {t("hours")}
                    </span>
                  </div>
                  <span className="text-base sm:text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-9 h-9 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/80 text-red-500 dark:text-red-400 rounded-md text-sm sm:text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[1]}
                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-300">
                      {t("minutes")}
                    </span>
                  </div>
                  <span className="text-base sm:text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-9 h-9 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/80 text-red-500 dark:text-red-400 rounded-md text-sm sm:text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[2]}
                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-300">
                      {t("seconds")}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <span className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider">
                  {t("endsIn")}
                </span>
                <div className="flex gap-1">
                  <div className="flex flex-col items-center justify-center w-9 h-9 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/80 text-red-500 dark:text-red-400 rounded-md text-sm sm:text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[0]}
                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-300">
                      {t("hours")}
                    </span>
                  </div>
                  <span className="text-base sm:text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-9 h-9 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/80 text-red-500 dark:text-red-400 rounded-md text-sm sm:text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[1]}
                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-300">
                      {t("minutes")}
                    </span>
                  </div>
                  <span className="text-base sm:text-xl font-extrabold">:</span>
                  <div className="flex flex-col items-center justify-center w-9 h-9 sm:w-12 sm:h-12 bg-white/95 dark:bg-gray-900/80 text-red-500 dark:text-red-400 rounded-md text-sm sm:text-lg font-bold shadow-inner">
                    {formatTime(timeLeft).split(":")[2]}
                    <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-300">
                      {t("seconds")}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <button
          onClick={scrollLeft}
          className="absolute left-2 top-1/2 transform -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-black/40 hover:bg-black/60 text-white text-2xl z-10 rounded-full shadow-md transition pointer-events-auto"
        >
          <FaChevronLeft />
        </button>

        <div className="px-4">
          <div
            className="flash-sale-track flex space-x-4 overflow-x-auto scroll-smooth"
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
                      accentColor={accentColor}
                    />
                  </Link>
                ) : (
                  <div className="select-none">
                    <FlashSaleItem
                      product={product}
                      isForShow={true}
                      isUpcoming={isUpcoming}
                      accentColor={accentColor}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={scrollRight}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-black/40 hover:bg-black/60 text-white text-2xl z-10 rounded-full shadow-md transition pointer-events-auto"
        >
          <FaChevronRight />
        </button>
      </div>
    </div>
  );
};

export default FlashSale;
