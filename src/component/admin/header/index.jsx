import { memo, useState } from "react";
import { IoIosMenu } from "react-icons/io";
import { PiBellSimpleRinging } from "react-icons/pi";
import { FaHome } from "react-icons/fa"; // Import icon Home
import NotificationMenu from "../../Notification/notificationMenu";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom"; // Import useNavigate for navigation
import LanguageSwitcher from "../../LanguageSwitcher";
import ThemeToggle from "../../themeToggle";

const Header = ({ setIsSidebarOpen }) => {
  const mockNotifications = [
    { message: "Your order has been shipped.", time: "2 minutes ago" },
    { message: "New message from customer support.", time: "1 hour ago" },
    { message: "Product back in stock: iPhone 13", time: "3 hours ago" },
    { message: "Flash Sale starting soon!", time: "1 day ago" },
  ];

  const [notifyIsOpen, setNotifyIsOpen] = useState(false);
  const userAvatar = useSelector((state) => state.account.user.avatar);
  const userName = useSelector((state) => state.account.user.name);
  const roleName = useSelector((state) => state.rbac.userRole?.name);
  const navigate = useNavigate(); // For navigation
  const resolvedAvatar = userAvatar || "https://i.sstatic.net/l60Hf.png";

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
  };

  const dialogVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 20 },
    },
    exit: { y: 50, opacity: 0, transition: { duration: 0.2 } },
  };

  return (
    <div className="w-full top-0 left-0 z-[40]">
      {/* Header Container */}
      <div className="lg:px-10 px-6 py-3 flex flex-wrap items-center justify-between gap-4 bg-white/90 dark:bg-gray-900/90 dark:text-gray-100 shadow-sm dark:shadow-gray-800 relative transition-colors duration-300 backdrop-blur border-b theme-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen((prevState) => !prevState)}
            className="p-2 rounded-xl border theme-border bg-white/80 dark:bg-gray-800/70 shadow-sm hover:shadow-md transition"
            aria-label="Toggle sidebar"
          >
            <IoIosMenu className="text-3xl text-mainColor dark:text-white" />
          </button>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1 rounded-full border theme-border bg-slate-50/80 dark:bg-gray-800/70 px-1 py-1 shadow-sm">
            <ThemeToggle />
            <span className="w-px h-6 bg-gray-200 dark:bg-gray-700" />
            <LanguageSwitcher />
          </div>

          <Link
            to="/admin/profile"
            className="group flex items-center gap-3 rounded-full border theme-border bg-white/90 dark:bg-gray-900/70 px-2 py-1.5 shadow-sm hover:shadow-md transition"
          >
            <span className="relative">
              <img
                className="h-9 w-9 rounded-full object-cover border theme-border ring-2 ring-white dark:ring-gray-900"
                src={resolvedAvatar}
                alt="User Avatar"
              />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-gray-900" />
            </span>
            <span className="hidden sm:flex flex-col leading-tight">
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {userName || "Admin"}
              </span>
              {roleName && (
                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                  {roleName}
                </span>
              )}
            </span>
          </Link>

          <button
            onClick={() => navigate("/")}
            className="p-2 rounded-xl border theme-border bg-white/80 dark:bg-gray-800/70 text-gray-700 dark:text-gray-100 shadow-sm hover:shadow-md transition"
            aria-label="Go to home"
          >
            <FaHome className="text-xl" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default memo(Header);
