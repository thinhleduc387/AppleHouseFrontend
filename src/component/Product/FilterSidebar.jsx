import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const FilterSidebar = ({
  minPrice,
  maxPrice,
  maxPriceLimit,
  setMinPrice,
  setMaxPrice,
  isMobile = false,
  showTitle = true,
  className = "",
}) => {
  const { t } = useTranslation("product");
  const trackRef = useRef(null);

  const MIN = 0;
  const DEFAULT_MAX = 50000000;
  const MAX =
    typeof maxPriceLimit === "number" && maxPriceLimit > 0
      ? maxPriceLimit
      : DEFAULT_MAX;

  const [selectedPriceRange, setSelectedPriceRange] = useState(null);

  const getPercentageFromPosition = (positionX) => {
    if (trackRef.current) {
      const { left, width } = trackRef.current.getBoundingClientRect();
      const clampedX = Math.max(left, Math.min(positionX, left + width));
      return ((clampedX - left) / width) * (MAX - MIN) + MIN;
    }
    return MIN;
  };

  const handleThumbMove = (e, thumb) => {
    const positionX = e.type.includes("mouse")
      ? e.clientX
      : e.touches[0].clientX;
    const newValue = getPercentageFromPosition(positionX);

    if (thumb === "min") {
      if (newValue < maxPrice && newValue >= MIN) {
        setMinPrice(newValue);
      }
    } else {
      if (newValue > minPrice && newValue <= MAX) {
        setMaxPrice(newValue);
      }
    }
  };

  const handleThumbStart = (e, thumb) => {
    e.preventDefault();
    const moveEvent = e.type.includes("mouse") ? "mousemove" : "touchmove";
    const endEvent = e.type.includes("mouse") ? "mouseup" : "touchend";

    const onMove = (moveEvent) => handleThumbMove(moveEvent, thumb);
    const onEnd = () => {
      document.removeEventListener(moveEvent, onMove);
      document.removeEventListener(endEvent, onEnd);
    };

    document.addEventListener(moveEvent, onMove);
    document.addEventListener(endEvent, onEnd);
  };

  const handleOnClick1 = () => {
    setMinPrice(MIN);
    setMaxPrice(MAX);
    setSelectedPriceRange(null);
  };

  const clampPrice = (value) => Math.min(Math.max(value, MIN), MAX);

  const handleOnClick2 = (range) => {
    setSelectedPriceRange(range);
    switch (range) {
      case "20-25":
        setMinPrice(clampPrice(20000000));
        setMaxPrice(clampPrice(25000000));
        break;
      case "25-30":
        setMinPrice(clampPrice(25000000));
        setMaxPrice(clampPrice(30000000));
        break;
      case "above-30":
        setMinPrice(clampPrice(30000000));
        setMaxPrice(MAX);
        break;
      default:
        break;
    }
  };

  const baseClassName = isMobile
    ? "block w-full p-4 bg-white dark:bg-gray-800"
    : "hidden lg:block w-1/4 p-4 rounded-lg shadow-md bg-white dark:bg-gray-800 dark:shadow-gray-700 sticky top-16 h-max my-14";

  return (
    <aside className={`${baseClassName} ${className}`}>
      {showTitle && (
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          {t("filterTitle")}
        </h3>
      )}
      <div className="space-y-6">
        <div>
          <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
            {t("priceFilterLabel")}
          </h4>
          <div className="flex flex-col space-y-1 mb-4">
            <label onClick={handleOnClick1}>
              <input
                type="checkbox"
                checked={selectedPriceRange === null}
                readOnly
                className="mr-2 text-blue-500 focus:ring-blue-500 dark:text-blue-400 dark:focus:ring-blue-400"
              />
              {t("allPrices")}
            </label>
            <label onClick={() => handleOnClick2("20-25")}>
              <input
                type="checkbox"
                checked={selectedPriceRange === "20-25"}
                readOnly
                className="mr-2 text-blue-500 focus:ring-blue-500 dark:text-blue-400 dark:focus:ring-blue-400"
              />
              {t("priceRange20to25")}
            </label>
            <label onClick={() => handleOnClick2("25-30")}>
              <input
                type="checkbox"
                checked={selectedPriceRange === "25-30"}
                readOnly
                className="mr-2 text-blue-500 focus:ring-blue-500 dark:text-blue-400 dark:focus:ring-blue-400"
              />
              {t("priceRange25to30")}
            </label>
            <label onClick={() => handleOnClick2("above-30")}>
              <input
                type="checkbox"
                checked={selectedPriceRange === "above-30"}
                readOnly
                className="mr-2 text-blue-500 focus:ring-blue-500 dark:text-blue-400 dark:focus:ring-blue-400"
              />
              {t("priceRangeAbove30")}
            </label>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
            {t("customPriceRange")}
          </p>
          <div className="flex items-center space-x-2 mb-4">
            <input
              type="text"
              value={`${Math.round(minPrice).toLocaleString()}đ`}
              readOnly
              className="w-1/2 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 text-sm text-gray-700 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            />
            <span className="text-gray-700 dark:text-gray-300">~</span>
            <input
              type="text"
              value={`${Math.round(maxPrice).toLocaleString()}đ`}
              readOnly
              className="w-1/2 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 text-sm text-gray-700 dark:text-gray-100 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            />
          </div>
          <div
            ref={trackRef}
            className="relative w-full h-2 mt-6 bg-gray-300 dark:bg-gray-700 rounded"
          >
            <div
              className="absolute h-2 bg-blue-500 dark:bg-blue-400 rounded"
              style={{
                left: `${((minPrice - MIN) / (MAX - MIN)) * 100}%`,
                right: `${100 - ((maxPrice - MIN) / (MAX - MIN)) * 100}%`,
              }}
            ></div>
            <div
              className="absolute w-5 h-5 bg-white dark:bg-gray-800 border-2 border-blue-500 dark:border-blue-400 rounded-full cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${((minPrice - MIN) / (MAX - MIN)) * 100}%`,
                top: "50%",
              }}
              onMouseDown={(e) => handleThumbStart(e, "min")}
              onTouchStart={(e) => handleThumbStart(e, "min")}
            ></div>
            <div
              className="absolute w-5 h-5 bg-white dark:bg-gray-800 border-2 border-blue-500 dark:border-blue-400 rounded-full cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${((maxPrice - MIN) / (MAX - MIN)) * 100}%`,
                top: "50%",
              }}
              onMouseDown={(e) => handleThumbStart(e, "max")}
              onTouchStart={(e) => handleThumbStart(e, "max")}
            ></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default React.memo(FilterSidebar);
