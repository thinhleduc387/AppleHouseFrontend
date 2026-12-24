import { useEffect, useState } from "react";
import { IoCloseOutline } from "react-icons/io5";
import { FaAngleRight, FaAngleLeft } from "react-icons/fa";
import { IoCartOutline } from "react-icons/io5";
import "../../../../style/sideBar.css";
import { getAllCategory } from "../../../../config/api";
import ProfileNavBar from "../../../ProfileNav";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ThemeToggle from "../../../themeToggle";
import LanguageSwitcher from "../../../LanguageSwitcher";
import { useTranslation } from "react-i18next";
import { FaTruck } from "react-icons/fa";
import Search from "../../../SearchBox";
import ImageSearchTrigger from "../../../ImageSearchTrigger";

const getQuickActions = (cartCount, t, isAuthenticated) => {
  const actions = [
    {
      label: t("quickCart", "Cart"),
      icon: <IoCartOutline />,
      to: "/cart",
      badge: cartCount > 0 ? cartCount : null,
    },
  ];

  if (!isAuthenticated) {
    actions.push({
      label: t("quickOrders", "Track order"),
      icon: <FaTruck />,
      to: "/order-guest",
    });
  }

  return actions;
};

const SideBar = ({ isOpen, setIsOpen }) => {
  const { t } = useTranslation("common");
  const [selectedItem, setSelectedItem] = useState(null);
  const [categoryList, setCategoryList] = useState([]);
  const userName = useSelector((state) => state.account.user.name);
  const userAvatar = useSelector((state) => state.account.user.avatar);
  const isAuthenticated = useSelector((state) => state.account.isAuthenticated);
  const cart_products = useSelector((state) => state.cart.cart_products);
  const localCartItems = useSelector((state) => state.cart.localCartItems);
  const cartCount = isAuthenticated ? cart_products.length : localCartItems.length;
  const handleItemClick = (category) => {
    setSelectedItem(category); // Set the entire category object
  };

  useEffect(() => {
    getCategory();
  }, []);

  const getCategory = async () => {
    try {
      const response = await getAllCategory();
      if (response.status === 200 && response.metadata) {
        const categories = response.metadata.map((category) => ({
          id: category._id,
          name: category.category_name,
          link: `/${category.category_slug}`,
          subItems: category.children || [],
        }));
        setCategoryList(categories);
      }
    } catch (error) {
      console.error("Lỗi khi lấy danh mục:", error);
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`overlay ${isOpen ? "overlay-visible" : "overlay-hidden"}`}
        onClick={() => {
          setIsOpen(false);
          setSelectedItem(null);
        }}
      />

      {/* Main Sidebar */}
      <div
        className={`sidebar w-[300px] dark:bg-gray-900 dark:text-gray-100 ${
          isOpen ? "sidebar-open" : "sidebar-close"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-full flex-col overflow-hidden">
          <div className="p-6 space-y-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
                  {t("welcomeBack", "Welcome back")}
                </p>
                <ProfileNavBar userAvatar={userAvatar} userName={userName} />
              </div>
              <IoCloseOutline
                onClick={() => {
                  setIsOpen(false);
                  setSelectedItem(null);
                }}
                className="text-2xl cursor-pointer"
              />
            </div>
          <div className="flex items-center gap-2">
            <Search className="flex-1" />
            <ImageSearchTrigger />
          </div>
            <div className="grid grid-cols-3 gap-2">
              {[...getQuickActions(cartCount, t, isAuthenticated)].map(({ label, icon, to, badge }) => (
                <Link
                  key={label}
                  to={to}
                  className="relative flex flex-col items-center justify-center gap-1 rounded-xl border border-gray-200 px-2 py-3 text-xs font-semibold hover:border-blue-500 hover:text-blue-500 dark:border-gray-800 dark:hover:border-blue-400"
                >
                  <span className="text-lg">{icon}</span>
                  <span className="text-[0.65rem] leading-tight">{label}</span>
                  {badge ? (
                    <span className="absolute -top-1 right-2 text-[0.55rem] bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                      {badge}
                    </span>
                  ) : null}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-gray-500 dark:text-gray-400">
                {t("categoriesTitle", "Shop by category")}
              </h3>
            </div>
            <div className="space-y-2">
              {categoryList.length === 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t("noCategories", "Categories will appear soon.")}
                </p>
              )}
              {categoryList.map((category) => (
                <div
                  key={category.id}
                  onClick={() => handleItemClick(category)}
                  className="flex items-center justify-between rounded-xl border border-transparent px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-500 hover:bg-blue-50 dark:text-gray-200 dark:hover:border-blue-400 dark:hover:bg-gray-800"
                >
                  <span>{category.name}</span>
                  <FaAngleRight className="text-gray-500" />
                </div>
              ))}
            </div>
          </div>
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              {t("settings")}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {t("theme")}
              </span>
              <ThemeToggle />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {t("language")}
              </span>
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </div>

      {/* Subcategory Sidebar */}
      <div
        className={`sidebar w-[300px] dark:bg-gray-900 dark:text-gray-100 ${
          selectedItem ? "sidebar-open" : "sidebar-close"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sidebar-header">
          <FaAngleLeft
            onClick={() => setSelectedItem(null)}
            className="close-icon"
          />
        </div>
        {selectedItem && (
          <div className="p-8">
            <Link to={selectedItem.link} className="sidebar-title">
              {selectedItem.name}
            </Link>
            <div className="flex flex-col gap-4 mt-5">
              {selectedItem.subItems.length > 0 ? (
                selectedItem.subItems.map((subItem, subIndex) => (
                  <a
                    key={subItem._id}
                    href={`/${subItem.category_slug}`} // Adjust based on your API response
                    className="text-gray-700 dark:text-gray-100 hover:text-blue-500 dark:hover:text-blue-300 transition-colors duration-300"
                  >
                    {subItem.category_name}
                  </a>
                ))
              ) : (
                <p className="text-gray-500 dark:text-gray-300 text-sm">
                  {t("noSubCategory")}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default SideBar;
