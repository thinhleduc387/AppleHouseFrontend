import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../../component/Profile/SideBar";

const ProfilePage = () => {
  return (
    <div className="bg-[#f3f4f6] dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="block md:hidden mt-4 sm:mt-6">
          <Sidebar />
        </div>

        <div className="flex overflow-hidden mt-4 sm:mt-6 gap-4">
          <div className="hidden md:block w-64 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 h-fit z-1 sticky top-0 shadow-md dark:shadow-gray-700">
            <Sidebar />
          </div>

          <div className="flex-1 flex flex-col overflow-y-auto">
            <main className="px-0 md:px-6 2xl:px-10 h-full bg-[#f3f4f6] dark:bg-gray-900 transition-colors duration-300">
              <Outlet />
            </main>
          </div>
        </div>
        <div className="py-8 sm:py-10"></div>
      </div>
    </div>
  );
};

export default React.memo(ProfilePage);
