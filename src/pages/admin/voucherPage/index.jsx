import React, { useEffect, useState, useMemo } from "react";
import { getListVoucher } from "../../../config/api";
import { formatVND } from "../../../utils/format";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../../../component/Pagiantion";
import { useTranslation } from "react-i18next";
import {
  Ticket,
  TrendingUp,
  Users,
  Package,
  Plus,
  Edit,
  ShoppingBag,
  Percent,
  DollarSign,
  Eye,
  EyeOff,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const ITEMS_PER_PAGE = 7;

const VoucherPage = () => {
  const { t, i18n } = useTranslation("voucher");
  const [voucherList, setVoucherList] = useState([]);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeVoucherId, setActiveVoucherId] = useState(null);

  const handleEditVoucher = (voucher) => {
    navigate(`/admin/voucher/edit/${voucher._id}`, {
      state: { voucherData: voucher },
    });
  };

  useEffect(() => {
    handleGetAllVoucher();
  }, [currentPage]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGetAllVoucher = async () => {
    try {
      const response = await getListVoucher({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });
      setTotalPages(response.metadata.pagination.totalPages);
      setVoucherList(response.metadata.discounts);
    } catch (error) {
      console.error("Error fetching vouchers:", error);
    }
  };

  const toggleVoucherDetails = (voucherId) => {
    setActiveVoucherId((prev) => (prev === voucherId ? null : voucherId));
  };

  const formatDateRange = (start, end) => {
    const options = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    };
    const locale = i18n.language || "vi-VN";
    const formattedStart = new Date(start).toLocaleString(locale, options);
    const formattedEnd = new Date(end).toLocaleString(locale, options);
    return `${formattedStart} - ${formattedEnd}`;
  };

  const stats = useMemo(() => {
    const totalVouchers = voucherList.length;
    const activeVouchers = voucherList.filter(
      (v) => v.discount_isActive
    ).length;
    const totalUsed = voucherList.reduce(
      (sum, v) => sum + (v.discount_uses_count || 0),
      0
    );
    const publicVouchers = voucherList.filter(
      (v) => v.discount_isPublic
    ).length;

    return {
      totalVouchers,
      activeVouchers,
      totalUsed,
      publicVouchers,
    };
  }, [voucherList]);

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      <div className="max-w-9xl mx-auto space-y-6 px-4 sm:px-6 py-4 sm:py-6">
        <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <Ticket className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {t("pageTitle")}
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 mt-1">
                  {t("pageSubtitle")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label={t("stat.total")}
            value={stats.totalVouchers}
            icon={<Ticket className="w-6 h-6 text-blue-600" />}
            accent="bg-blue-100"
          />
          <StatCard
            label={t("stat.active")}
            value={stats.activeVouchers}
            icon={<TrendingUp className="w-6 h-6 text-green-600" />}
            accent="bg-green-100"
          />
          <StatCard
            label={t("stat.used")}
            value={stats.totalUsed}
            icon={<Users className="w-6 h-6 text-orange-600" />}
            accent="bg-orange-100"
          />
          <StatCard
            label={t("stat.public")}
            value={stats.publicVouchers}
            icon={<Eye className="w-6 h-6 text-cyan-600" />}
            accent="bg-cyan-100"
          />
        </div>

        <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Plus className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                {t("createVoucher")}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300">
                {t("createDiscountCode")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <VoucherCard
              title={t("productVoucher")}
              description={t("shopWideVoucherDescription")}
              to="/admin/voucher/create/specific"
              icon={<Package className="w-6 h-6 text-blue-600" />}
              accent="bg-blue-100"
              btnClass="from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              t={t}
            />
            <VoucherCard
              title={t("shopWideVoucher")}
              description={t("specificProductVoucherDescription")}
              to="/admin/voucher/create/all"
              icon={<ShoppingBag className="w-6 h-6 text-cyan-600" />}
              accent="bg-cyan-100"
              btnClass="from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700"
              t={t}
            />
          </div>
        </div>

        <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Ticket className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
              {t("discountCodeList")}
            </h2>
          </div>

          {voucherList.length > 0 ? (
            <>
              <div className="space-y-3 sm:hidden">
                {voucherList.map((voucher) => {
                  const isExpanded = activeVoucherId === voucher._id;
                  return (
                    <div
                      key={voucher._id}
                      className="rounded-xl border theme-border p-4 bg-white dark:bg-gray-900 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex justify-center items-center">
                            <Ticket className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                              {voucher.discount_name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-300 font-mono mt-0.5 truncate">
                              {voucher.discount_code}
                            </p>
                          </div>
                        </div>
                        <button
                          className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-200 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-all duration-200"
                          onClick={() => handleEditVoucher(voucher)}
                          title={t("edit")}
                        >
                          <Edit size={16} />
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold ${
                            voucher.discount_type === "fixed_amount"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {voucher.discount_type === "fixed_amount" ? (
                            <DollarSign size={12} />
                          ) : (
                            <Percent size={12} />
                          )}
                          {voucher.discount_type === "fixed_amount"
                            ? t("fixedDiscount")
                            : t("percentageDiscount")}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold ${
                            voucher.discount_applies_to === "specific"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          <Package size={12} />
                          {voucher.discount_applies_to === "specific"
                            ? t("specificProducts")
                            : t("allProducts")}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold ${
                            voucher.discount_isPublic
                              ? "bg-cyan-100 text-cyan-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {voucher.discount_isPublic ? (
                            <Eye size={12} />
                          ) : (
                            <EyeOff size={12} />
                          )}
                          {voucher.discount_isPublic
                            ? t("public")
                            : t("notPublic")}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleVoucherDetails(voucher._id)}
                        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-lg border theme-border px-3 py-2 text-xs font-semibold text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                        {isExpanded ? t("hideDetails") : t("showDetails")}
                      </button>
                      {isExpanded && (
                        <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-600 dark:text-gray-300">
                          <div>
                            <p className="text-gray-500 dark:text-gray-400">
                              {t("discount")}
                            </p>
                            <p className="font-semibold text-blue-600">
                              {voucher.discount_type === "percentage"
                                ? `${voucher.discount_value}%`
                                : formatVND(voucher.discount_value)}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 dark:text-gray-400">
                              {t("maxUsage")}
                            </p>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">
                              {voucher.discount_max_uses}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 dark:text-gray-400">
                              {t("used")}
                            </p>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">
                              {voucher.discount_uses_count || 0}
                            </p>
                          </div>
                          <div className="col-span-2">
                            <p className="text-gray-500 dark:text-gray-400">
                              {t("discountCodeDuration")}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                              {formatDateRange(
                                voucher.discount_start,
                                voucher.discount_end
                              )}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="hidden sm:block overflow-x-auto rounded-xl border theme-border">
                <table className="w-full border-collapse table-auto text-sm">
                  <thead className="bg-gradient-to-r from-blue-500 to-cyan-500">
                    <tr>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold sm:sticky sm:left-0 bg-blue-500 z-10 min-w-[220px] sm:min-w-[280px]">
                        <div className="flex items-center gap-2">
                          <Ticket size={18} />
                          {t("voucherName")} | {t("voucherCode")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <DollarSign size={18} />
                          {t("codeType")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[180px]">
                        <div className="flex items-center gap-2">
                          <Package size={18} />
                          {t("applicableProducts")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[120px]">
                        <div className="flex items-center gap-2">
                          <Percent size={18} />
                          {t("discountValue")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <Users size={18} />
                          {t("maxUsage")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[100px]">
                        {t("used")}
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[120px]">
                        <div className="flex items-center gap-2">
                          <Eye size={18} />
                          {t("display")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-white font-semibold min-w-[240px]">
                        <div className="flex items-center gap-2">
                          <Calendar size={18} />
                          {t("discountCodeDuration")}
                        </div>
                      </th>
                      <th className="px-4 py-3 sm:px-6 sm:py-4 text-center text-white font-semibold sm:sticky sm:right-0 bg-cyan-500 z-10 min-w-[100px]">
                        {t("actions")}
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                    {voucherList.map((voucher) => (
                      <tr
                        key={voucher._id}
                        className="hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <td className="px-4 py-3 sm:px-6 sm:py-4 sm:sticky sm:left-0 bg-white dark:bg-gray-900 z-10">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex justify-center items-center">
                              <Ticket className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {voucher.discount_name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-300 font-mono mt-0.5">
                                {voucher.discount_code}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                              voucher.discount_type === "fixed_amount"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-purple-100 text-purple-800"
                            }`}
                          >
                            {voucher.discount_type === "fixed_amount" ? (
                              <DollarSign size={14} />
                            ) : (
                              <Percent size={14} />
                            )}
                            {voucher.discount_type === "fixed_amount"
                              ? t("fixedDiscount")
                              : t("percentageDiscount")}
                          </span>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                              voucher.discount_applies_to === "specific"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            <Package size={14} />
                            {voucher.discount_applies_to === "specific"
                              ? t("specificProducts")
                              : t("allProducts")}
                          </span>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <span className="font-semibold text-blue-600">
                            {voucher.discount_type === "percentage"
                              ? `${voucher.discount_value}%`
                              : formatVND(voucher.discount_value)}
                          </span>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <span className="inline-flex items-center gap-1.5 text-gray-700 dark:text-gray-200">
                            <Users size={14} className="text-gray-500" />
                            {voucher.discount_max_uses}
                          </span>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <span className="inline-flex items-center justify-center min-w-[40px] px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm font-semibold">
                            {voucher.discount_uses_count || 0}
                          </span>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                              voucher.discount_isPublic
                                ? "bg-cyan-100 text-cyan-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {voucher.discount_isPublic ? (
                              <Eye size={14} />
                            ) : (
                              <EyeOff size={14} />
                            )}
                            {voucher.discount_isPublic
                              ? t("public")
                              : t("notPublic")}
                          </span>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4">
                          <div className="flex items-start gap-2">
                            <Calendar
                              size={14}
                              className="text-blue-600 mt-1 flex-shrink-0"
                            />
                            <span className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                              {formatDateRange(
                                voucher.discount_start,
                                voucher.discount_end
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 sm:px-6 sm:py-4 sm:sticky sm:right-0 bg-white dark:bg-gray-900 z-10">
                          <div className="flex justify-center">
                            <button
                              className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-200 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 hover:shadow-md transition-all duration-200"
                              onClick={() => handleEditVoucher(voucher)}
                              title={t("edit")}
                            >
                              <Edit size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-center py-12 sm:py-16">
              <div className="flex flex-col items-center justify-center">
                <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                  <Ticket className="w-12 h-12 text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-300 text-base sm:text-lg font-medium">
                  {t("noVouchers")}
                </p>
                <p className="text-gray-400 dark:text-gray-400 text-sm mt-1">
                  {t("noVoucherSubtitle")}
                </p>
              </div>
            </div>
          )}

          {voucherList.length > 0 && totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, accent }) => (
  <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-5 hover:shadow-lg transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 font-medium">
          {label}
        </p>
        <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
          {value}
        </p>
      </div>
      <div className={`p-3 rounded-lg ${accent}`}>{icon}</div>
    </div>
  </div>
);

const VoucherCard = ({ title, description, to, icon, accent, btnClass, t }) => (
  <div className="group relative border-2 border-gray-200 dark:border-gray-800 rounded-xl p-4 sm:p-6 hover:border-blue-400 hover:shadow-xl transition-all duration-300">
    <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
      <div
        className={`p-2 ${accent} rounded-lg group-hover:brightness-105 transition-colors`}
      >
        {icon}
      </div>
    </div>
    <h3 className="font-bold text-base sm:text-lg mb-3 text-gray-900 dark:text-gray-100">
      {title}
    </h3>
    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
      {description}
    </p>
    <Link
      to={to}
      className={`inline-flex items-center gap-2 bg-gradient-to-r ${btnClass} text-white px-6 py-2.5 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 w-full sm:w-auto justify-center`}
    >
      <Plus size={18} />
      {t("create")}
    </Link>
  </div>
);

export default VoucherPage;
