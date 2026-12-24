import { memo, useState } from "react";
import Header from "../../component/theme/header";
import Footer from "../../component/theme/footer";
import { Outlet } from "react-router-dom";
import ChatBot from "../../component/Chat/ChatBot";
import ChatUser from "../../component/ChatUser/ChatUser";
import useMediaQuery from "../../utils/useMediaQuery";
import { useSelector } from "react-redux";

const MasterLayout = () => {
  const [isChatMenuOpen, setIsChatMenuOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 1023px)");
  const isAuthenticated = useSelector((state) => state.account.isAuthenticated);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
      <div className="w-full fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 shadow-md">
        <Header />
      </div>

      {/* Main */}
      <main
        className="flex-grow w-full bg-[#f3f4f6] dark:bg-gray-900"
        style={{ paddingTop: "var(--header-height, 90px)" }}
      >
        <Outlet />
      </main>

      {/* CHAT FLOATING – RENDER 1 LẦN DUY NHẤT */}
      <div
        className={`fixed z-[200] ${
          isMobile ? "bottom-4 left-0" : "bottom-4 right-4"
        }`}
      >
        {isMobile ? (
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Toggle chat"
              onClick={() => setIsChatMenuOpen((prev) => !prev)}
              className="h-10 w-4 rounded-r-md bg-white/90 dark:bg-gray-800 shadow-md"
            >
              &gt;
            </button>

            <div
              className={`ml-2 flex flex-col gap-2 transition-opacity ${
                isChatMenuOpen
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              {isAuthenticated && <ChatUser />}
              <ChatBot />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 items-end">
            {isAuthenticated && <ChatUser />}
            <ChatBot />
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default memo(MasterLayout);
