import React, { useEffect, useRef, useState } from "react";
import CategorySelectForFilter from "./CategorySelectForFilter";
import { useTranslation } from "react-i18next";
import useMediaQuery from "../../../utils/useMediaQuery";
import { MdArrowDropDown } from "react-icons/md";

const ProductFilter = ({
  filters,
  setFilters,
  selectedCategoryName,
  setSelectedCategoryName,
}) => {
  const { t } = useTranslation("stock");
  const isMobile = useMediaQuery("(max-width: 1023px)");
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const statusRef = useRef(null);

  const statusOptions = [
    { value: "", label: t("statusAll") },
    { value: "IN_STOCK", label: t("statusInStock") },
    { value: "LOW_INVENTORY", label: t("statusLowInventory") },
    { value: "OUT_OF_STOCK", label: t("statusOutOfStock") },
  ];

  useEffect(() => {
    if (!isStatusOpen) return;
    const handleClickOutside = (event) => {
      if (statusRef.current && !statusRef.current.contains(event.target)) {
        setIsStatusOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [isStatusOpen]);

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-2">
      <div className="relative" ref={statusRef}>
        {isMobile ? (
          <>
            <button
              type="button"
              onClick={() => setIsStatusOpen((prev) => !prev)}
              className="flex items-center text-sm text-gray-700 dark:text-gray-200 font-medium px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md hover:border-gray-400 dark:hover:border-gray-600 w-full transition-colors"
            >
              {statusOptions.find((opt) => opt.value === filters.stockStatus)
                ?.label || t("statusAll")}
              <MdArrowDropDown className="text-2xl ml-auto" />
            </button>
            {isStatusOpen && (
              <div className="absolute z-50 mt-1 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg overflow-hidden">
                {statusOptions.map((option) => (
                  <button
                    key={option.value || "all"}
                    type="button"
                    onClick={() => {
                      setFilters((prev) => ({
                        ...prev,
                        stockStatus: option.value,
                      }));
                      setIsStatusOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 ${
                      filters.stockStatus === option.value
                        ? "text-blue-600 dark:text-blue-300 font-semibold"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <select
            value={filters.stockStatus}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, stockStatus: e.target.value }))
            }
            className="flex items-center text-sm text-gray-700 dark:text-gray-200 font-medium px-4 py-2 h-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md hover:border-gray-400 dark:hover:border-gray-600 w-full transition-colors"
          >
            {statusOptions.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="relative">
        <CategorySelectForFilter
          filters={filters}
          setFilters={setFilters}
          selectedCategoryName={selectedCategoryName}
          setSelectedCategoryName={setSelectedCategoryName}
          isMobile={isMobile}
        />
      </div>
    </div>
  );
};

export default ProductFilter;
