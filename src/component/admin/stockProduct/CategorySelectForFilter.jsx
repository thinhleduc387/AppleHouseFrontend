import { useState, useRef, useEffect } from "react";
import { MdArrowDropDown } from "react-icons/md";
import { IoPhonePortraitOutline } from "react-icons/io5";
import { RiMacbookLine } from "react-icons/ri";
import { CgAppleWatch } from "react-icons/cg";
import { TbDeviceIpad } from "react-icons/tb";
import { RiBattery2ChargeLine } from "react-icons/ri";
import { getAllCategory } from "../../../config/api";
import { useTranslation } from "react-i18next";

const CategorySelectForFilter = ({
  filters,
  setFilters,
  selectedCategoryName,
  setSelectedCategoryName,
  isMobile = false,
}) => {
  const { t } = useTranslation("stock");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [categoryList, setCategoryList] = useState([]);
  const dropdownRef = useRef(null);
  const mobileRef = useRef(null);

  const handleMouseEnter = () => {
    setDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    setDropdownOpen(false);
  };

  const handleMouseLeaveSubmenu = () => {
    setSelectedItem(null);
  };

  const getMenuHeight = () => {
    return (categoryList.length + 1) * 40; // +1 for "All" option
  };

  const iconMapping = {
    phone: <IoPhonePortraitOutline className="mr-2" />,
    mac: <RiMacbookLine className="mr-2" />,
    watch: <CgAppleWatch className="mr-2" />,
    ipad: <TbDeviceIpad className="mr-2" />,
    accessorie: <RiBattery2ChargeLine className="mr-2" />,
  };

  const getIconForCategory = (categoryName) => {
    for (const keyword in iconMapping) {
      if (categoryName.toLowerCase().includes(keyword)) {
        return iconMapping[keyword];
      }
    }
    return <RiBattery2ChargeLine className="mr-2" />;
  };

  useEffect(() => {
    getCategory();
  }, []);

  useEffect(() => {
    if (!isMobile || !isMobileOpen) return;
    const handleClickOutside = (event) => {
      if (mobileRef.current && !mobileRef.current.contains(event.target)) {
        setIsMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [isMobile, isMobileOpen]);

  useEffect(() => {
    if (!isMobile) {
      setIsMobileOpen(false);
    }
  }, [isMobile]);

  const getCategory = async () => {
    try {
      const response = await getAllCategory();
      if (response.status === 200 && response.metadata) {
        const categories = response.metadata.map((category) => ({
          id: category._id,
          name: category.category_name,
          subItems: category.children || [],
        }));
        setCategoryList(categories);
      }
    } catch (error) {
      console.error("Lỗi khi lấy danh mục:", error);
    }
  };

  const handleCategoryClick = (item) => {
    if (item === "all") {
      setFilters((prev) => ({ ...prev, categoryId: "" }));
      setSelectedCategoryName(t("allCategories"));
    } else {
      const isSubItem = !item.id;
      const categoryName = isSubItem ? item.category_name : item.name;
      const categoryId = isSubItem ? item._id : item.id;
      setFilters((prev) => ({ ...prev, categoryId: categoryId }));
      setSelectedCategoryName(categoryName);
    }
    setDropdownOpen(false);
  };

  const categoryOptions = [
    { value: "", label: t("allCategories"), name: t("allCategories") },
    ...categoryList.flatMap((category) => {
      const options = [
        { value: category.id, label: category.name, name: category.name },
      ];
      if (Array.isArray(category.subItems)) {
        options.push(
          ...category.subItems.map((subItem) => ({
            value: subItem._id,
            label: `- ${subItem.category_name}`,
            name: subItem.category_name,
          }))
        );
      }
      return options;
    }),
  ];

  if (isMobile) {
    return (
      <div className="relative" ref={mobileRef}>
        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          className="flex items-center text-sm text-gray-700 dark:text-gray-200 font-medium px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md hover:border-gray-400 dark:hover:border-gray-600 w-full transition-colors"
        >
          {selectedCategoryName || t("allCategories")}
          <MdArrowDropDown className="text-2xl ml-auto" />
        </button>
        {isMobileOpen && (
          <div className="absolute z-50 mt-1 w-full rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg overflow-hidden max-h-72 overflow-y-auto">
            {categoryOptions.map((option) => (
              <button
                key={option.value || "all"}
                type="button"
                onClick={() => {
                  setFilters((prev) => ({
                    ...prev,
                    categoryId: option.value,
                  }));
                  setSelectedCategoryName(
                    option.value ? option.name : t("allCategories")
                  );
                  setIsMobileOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 ${
                  filters.categoryId === option.value
                    ? "text-blue-600 dark:text-blue-300 font-semibold"
                    : "text-gray-700 dark:text-gray-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        ref={dropdownRef}
      >
        <button className="flex items-center text-sm text-gray-700 dark:text-gray-200 font-medium px-4 py-2 h-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-md hover:border-gray-400 dark:hover:border-gray-600 w-full transition-colors">
          {selectedCategoryName}
          <MdArrowDropDown className="text-2xl ml-auto" />
        </button>

        {dropdownOpen && (
          <div
            className="bg-white dark:bg-gray-900 font-bold z-[45] list-none rounded-l-lg custom-shadow-left w-44 absolute right-0 mt-1 border-r-2 border-gray-300 dark:border-gray-700"
            style={{
              height: getMenuHeight(),
            }}
          >
            <ul className="py-1">
              {/* All Categories Option */}
              <li
                onMouseEnter={() => setSelectedItem(null)}
                className="relative"
              >
                <button
                  onClick={() => handleCategoryClick("all")}
                  className="text-sm hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 flex items-center w-full text-left"
                >
                  <RiBattery2ChargeLine className="mr-2" />
                  {t("allCategories")}
                </button>
              </li>

              {categoryList.map((category) => (
                <li
                  key={category.id}
                  onMouseEnter={() => setSelectedItem(category.id)}
                  className="relative"
                >
                  <button
                    onClick={() => handleCategoryClick(category)}
                    className="text-sm hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 flex items-center w-full text-left"
                  >
                    {getIconForCategory(category.name)}
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>

            {selectedItem && (
              <div
                onMouseEnter={() => setSelectedItem(selectedItem)}
                onMouseLeave={handleMouseLeaveSubmenu}
                className="bg-white dark:bg-gray-900 rounded-r-lg custom-shadow-right absolute top-0 left-full w-max border-l-2 border-gray-300 dark:border-gray-700"
                style={{
                  height: getMenuHeight(),
                  transform: selectedItem
                    ? "translateX(0)"
                    : "translateX(-20px)",
                  opacity: selectedItem ? 1 : 0,
                  transition: "transform 0.3s ease, opacity 0.3s ease",
                }}
              >
                <ul className="py-1 grid grid-cols-4 gap-2">
                  {categoryList
                    .find((category) => category.id === selectedItem)
                    ?.subItems?.map((subItem) => (
                      <li key={subItem._id}>
                        <button
                          onClick={() => handleCategoryClick(subItem)}
                          className="text-sm hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 flex items-center w-full text-left"
                        >
                          {subItem.category_name}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategorySelectForFilter;
