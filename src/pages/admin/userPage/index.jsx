import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import UserTable from "../../../component/admin/user/UserTable";
import {
  getListRole,
  getAllUsers,
  lockUser,
  changeRole,
  getLevelByUser,
} from "../../../config/api";
import Loading from "../../../component/Loading";
import CustomSelect from "../../../component/CustomSelect";
import RoleUpdateModal from "../../../component/admin/user/RoleUpdateModal";
import {
  AiOutlineDown,
  AiOutlineEdit,
  AiOutlineLock,
  AiOutlineUnlock,
  AiOutlineReload,
  AiOutlineBarChart,
} from "react-icons/ai";
import Pagination from "../../../component/Pagiantion";
import { useTranslation } from "react-i18next";
import UserMetricsModal from "../../../component/admin/user/UserMetricsModal";

const ITEMS_PER_PAGE = 10;

const UserPage = () => {
  const { t } = useTranslation("userManagement");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [filters, setFilters] = useState({ name: "", role: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [activeCollapse, setActiveCollapse] = useState(null);
  const [modalUser, setModalUser] = useState(null);
  const [metricsUser, setMetricsUser] = useState(null);
  const [metricsData, setMetricsData] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [metricsError, setMetricsError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchRoles();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters.name, filters.role]);

  useEffect(() => {
    fetchUsers();
  }, [filters, currentPage]);

  const fetchRoles = async () => {
    try {
      const response = await getListRole();
      if (response && response.metadata) {
        setRoles(response.metadata);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await getAllUsers({
        ...filters,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });

      if (response && response.metadata) {
        setUsers(response.metadata.users);
        setTotalPages(response.metadata.pagination.totalPages);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleLockUser = async (userId, status) => {
    try {
      setIsLoading(true);
      const response = await lockUser(userId, status);
      if (response && response.status === 200) {
        toast.success(
          status === "active"
            ? t("unlockSuccess", "User unlocked successfully!")
            : t("lockSuccess", "User locked successfully!")
        );
        await fetchUsers();
      } else {
        toast.error(
          t("updateStatusError", "Failed to update user status. Please try again.")
        );
      }
    } catch (error) {
      toast.error(
        t("updateStatusError", "Failed to update user status. Please try again.")
      );
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateRole = async (userId, roleId) => {
    try {
      setIsLoading(true);
      const response = await changeRole(userId, roleId);
      if (response && response.status === 200) {
        toast.success(t("updateRoleSuccess", "Role updated successfully!"));
        await fetchUsers();
        setModalUser(null);
      } else {
        toast.error(t("updateRoleError", "Failed to update role. Please try again."));
      }
    } catch (error) {
      toast.error(t("updateRoleError", "Failed to update role. Please try again."));
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenMetrics = async (user) => {
    if (!user?._id) return;
    setMetricsUser(user);
    setMetricsData(null);
    setMetricsError("");
    setMetricsLoading(true);
    try {
      const response = await getLevelByUser(user._id);
      const metrics = Array.isArray(response?.metadata)
        ? response.metadata[0]
        : null;
      setMetricsData(metrics || null);
    } catch (error) {
      const message = t(
        "metricsLoadError",
        "Failed to load user metrics. Please try again."
      );
      setMetricsError(message);
      toast.error(message);
    } finally {
      setMetricsLoading(false);
    }
  };

  const handleCloseMetrics = () => {
    setMetricsUser(null);
    setMetricsData(null);
    setMetricsError("");
    setMetricsLoading(false);
  };

  const toggleCollapse = (userId) => {
    setActiveCollapse((prev) => (prev === userId ? null : userId));
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    setFilters({ name: "", role: "" });
    fetchUsers();
    toast.success(t("refreshSuccess", "Data refreshed successfully!"));
  };

  return (
    <div className="p-3 sm:p-4 md:p-6 min-h-screen theme-surface transition-colors duration-200">
      <div className="relative bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 rounded-xl md:rounded-2xl shadow-2xl items-center mb-6 md:mb-8 overflow-hidden">
        <div className="absolute inset-0 bg-white opacity-5 backdrop-blur-sm"></div>
        <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-1 md:mb-2 tracking-tight">
              {t("User Management")}
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm font-medium">
              {t("subtitle")}
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="group flex items-center gap-2 sm:gap-3 bg-white text-blue-700 px-4 sm:px-5 md:px-6 py-2.5 sm:py-3 md:py-3.5 rounded-lg sm:rounded-xl hover:bg-blue-50 shadow-xl transition-all duration-300 font-bold hover:shadow-2xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          >
            <AiOutlineReload
              className={`text-xl sm:text-2xl transition-transform duration-500 ${
                isLoading ? "animate-spin" : "group-hover:rotate-180"
              }`}
            />
            <span className="hidden sm:inline">{t("Refresh")}</span>
          </button>
        </div>
      </div>

      <div className="theme-card p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl shadow-xl mb-6 md:mb-8 border theme-border">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
          <div className="flex-1">
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
              {t("Search Users")}
            </label>
            <input
              type="text"
              name="name"
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              placeholder={t("Search by name")}
              className="w-full px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 md:py-3.5 border-2 border-blue-200 dark:border-gray-700 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900 transition-all duration-200 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 text-sm sm:text-base bg-white dark:bg-gray-900"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
              {t("Filter by Role")}
            </label>
            <CustomSelect
              options={[
                { value: "", label: t("All roles") },
                ...roles.map((role) => ({
                  value: role._id,
                  label: role.rol_name,
                })),
              ]}
              value={filters.role}
              onChange={(role) => setFilters({ ...filters, role })}
              placeholder={t("Select Role")}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center min-h-[300px]">
          <Loading />
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <UserTable
              users={users}
              selectedUsers={selectedUsers}
              setSelectedUsers={setSelectedUsers}
              handleToggleLockUser={handleToggleLockUser}
              refreshUsers={fetchUsers}
              onViewMetrics={handleOpenMetrics}
            />
          </div>

          <div className="md:hidden">
            {users.map((user) => (
              <div
                key={user._id}
                className="theme-card shadow-lg sm:shadow-xl rounded-xl sm:rounded-2xl mb-3 sm:mb-4 md:mb-5 border-l-4 border-blue-500 hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
              >
                <div className="p-3 sm:p-4 md:p-5 flex justify-between items-start sm:items-center gap-2">
                  <div className="flex items-start sm:items-center gap-2 sm:gap-3 md:gap-4 flex-1 min-w-0">
                    <div className="relative flex-shrink-0">
                      <img
                        src={
                          user.usr_avatar || "https://via.placeholder.com/50"
                        }
                        alt={user.usr_name}
                        className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 rounded-full object-cover ring-2 sm:ring-4 ring-blue-100 shadow-md sm:shadow-lg"
                      />
                      <div
                        className={`absolute -bottom-0.5 sm:-bottom-1 -right-0.5 sm:-right-1 h-3 w-3 sm:h-4 sm:w-4 rounded-full border-2 border-white ${
                          user.usr_status === "active"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      ></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-base md:text-lg truncate">
                        {user.usr_name}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 truncate">
                        {user.usr_email}
                      </p>
                      <span
                        className={`inline-block mt-0.5 sm:mt-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold ${
                          user.usr_status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.usr_status === "active"
                          ? t("Active")
                          : t("Blocked")}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 md:gap-3 flex-shrink-0">
                    {user.usr_status === "active" ? (
                      <button
                        className="p-1.5 sm:p-2 md:p-2.5 text-green-600 hover:bg-green-50 rounded-lg transition-all hover:scale-110"
                        onClick={() => handleToggleLockUser(user._id, "block")}
                      >
                        <AiOutlineUnlock className="text-lg sm:text-xl md:text-2xl" />
                      </button>
                    ) : (
                      <button
                        className="p-1.5 sm:p-2 md:p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-all hover:scale-110"
                        onClick={() => handleToggleLockUser(user._id, "active")}
                      >
                        <AiOutlineLock className="text-lg sm:text-xl md:text-2xl" />
                      </button>
                    )}
                    <button
                      className="p-1.5 sm:p-2 md:p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all hover:scale-110"
                      onClick={() => setModalUser(user)}
                    >
                      <AiOutlineEdit className="text-lg sm:text-xl md:text-2xl" />
                    </button>
                    <button
                      className="p-1.5 sm:p-2 md:p-2.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all hover:scale-110"
                      onClick={() => handleOpenMetrics(user)}
                      title={t("viewMetrics")}
                    >
                      <AiOutlineBarChart className="text-lg sm:text-xl md:text-2xl" />
                    </button>
                    <button
                      className="p-1.5 sm:p-2 md:p-2.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
                      onClick={() => toggleCollapse(user._id)}
                    >
                      <AiOutlineDown
                        className={`text-lg sm:text-xl md:text-2xl transform transition-transform duration-300 ${
                          activeCollapse === user._id ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
                {activeCollapse === user._id && (
                  <div className="px-3 sm:px-4 md:px-5 pb-3 sm:pb-4 md:pb-5 pt-2 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 border-t border-blue-100 dark:border-gray-800">
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-start">
                        <strong className="text-blue-700 dark:text-blue-300 font-semibold text-xs sm:text-sm min-w-[60px] sm:min-w-[80px]">
                          {t("Email")}:
                        </strong>
                        <span className="text-gray-700 dark:text-gray-200 ml-2 text-xs sm:text-sm break-all">
                          {user.usr_email}
                        </span>
                      </div>
                      <div className="flex items-start">
                        <strong className="text-blue-700 dark:text-blue-300 font-semibold text-xs sm:text-sm min-w-[60px] sm:min-w-[80px]">
                          {t("Role")}:
                        </strong>
                        <span className="ml-2 inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-100 font-medium text-xs sm:text-sm">
                          {user.usr_role.rol_name}
                        </span>
                      </div>
                      <div className="flex items-start">
                        <strong className="text-blue-700 dark:text-blue-300 font-semibold text-xs sm:text-sm min-w-[60px] sm:min-w-[80px]">
                          {t("Status")}:
                        </strong>
                        <span
                          className={`ml-2 inline-flex items-center px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg font-medium text-xs sm:text-sm ${
                            user.usr_status === "active"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-100"
                              : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-100"
                          }`}
                        >
                          {user.usr_status === "active"
                            ? t("Active")
                            : t("Blocked")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
          {modalUser && (
            <RoleUpdateModal
              user={modalUser}
              onClose={() => setModalUser(null)}
              onSave={handleUpdateRole}
            />
          )}
          {metricsUser && (
            <UserMetricsModal
              user={metricsUser}
              metrics={metricsData}
              loading={metricsLoading}
              error={metricsError}
              onClose={handleCloseMetrics}
            />
          )}
        </>
      )}
    </div>
  );
};

export default UserPage;
