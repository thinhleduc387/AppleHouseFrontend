import React, { useState, useEffect, useMemo } from "react";
import { TfiCrown } from "react-icons/tfi";
import {
  Plus,
  Users,
  Award,
  TrendingUp,
  Gift,
  AlertCircle,
  ShoppingBag,
  DollarSign,
  Edit,
  Trash2,
} from "lucide-react";
import {
  getAllBenefitTemplates,
  getAllLevels,
  createLevel,
  updateLevel,
  deleteLevel,
  getBenefitsByLevel,
  bulkCreateLevelBenefits,
  deleteLevelBenefit,
  updateLevelBenefit,
} from "../../../config/api";
import LevelCard from "../../../component/admin/level/LevelCard";
import CreateEditLevelModal from "../../../component/admin/level/CreateEditLevelModal";
import ManageBenefitsModal from "../../../component/admin/level/ManageBenefitsModal";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
const LevelUserPage = () => {
  const { t } = useTranslation("level");
  const [levels, setLevels] = useState([]);
  const [benefitTemplates, setBenefitTemplates] = useState([]);
  const [levelBenefits, setLevelBenefits] = useState({});
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showCreateEditModal, setShowCreateEditModal] = useState(false);
  const [showBenefitsModal, setShowBenefitsModal] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [levelToDelete, setLevelToDelete] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'
  const [expandedLevels, setExpandedLevels] = useState(new Set());
  let currentBenefits = selectedLevel
    ? levelBenefits[selectedLevel._id] || []
    : [];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchLevels(), fetchBenefitTemplates()]);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLevels = async () => {
    try {
      const response = await getAllLevels({ isActive: null });
      const sortedLevels = (response.metadata || []).sort(
        (a, b) => a.level_number - b.level_number
      );
      setLevels(sortedLevels);

      // Fetch benefits for each level
      const benefitsPromises = sortedLevels.map(async (level) => {
        try {
          const benefitsRes = await getBenefitsByLevel(level._id);
          // const benefitsData = benefitsRes.metadata.map(
          //   (b) => b.benefit_template_id
          // );
          // console.log("🚀 ~ fetchLevels ~ benefitsData:", benefitsData);
          return { levelId: level._id, benefits: benefitsRes.metadata || [] };
        } catch (error) {
          console.error(
            `Error fetching benefits for level ${level._id}:`,
            error
          );
          return { levelId: level._id, benefits: [] };
        }
      });

      const benefitsResults = await Promise.all(benefitsPromises);
      const benefitsMap = {};
      benefitsResults.forEach(({ levelId, benefits }) => {
        benefitsMap[levelId] = benefits;
      });
      setLevelBenefits(benefitsMap);
    } catch (error) {
      console.error("Error fetching levels:", error);
    }
  };

  const fetchBenefitTemplates = async () => {
    try {
      const response = await getAllBenefitTemplates({ isActive: null });
      setBenefitTemplates(response.metadata || []);
    } catch (error) {
      console.error("Error fetching benefit templates:", error);
    }
  };

  const handleCreateLevel = async (levelData) => {
    try {
      const response = await createLevel(levelData);
      if (response.status === 200) {
        await fetchLevels();
        setShowCreateEditModal(false);
        setSelectedLevel(null);
        toast.success(t("toast.createSuccess"));
      } else {
        toast.error(t("toast.error"));
      }
    } catch (error) {
      console.error("Error creating level:", error);
      toast.error(error.message || t("toast.error"));
    }
  };

  const handleUpdateLevel = async (levelData) => {
    try {
      const response = await updateLevel(selectedLevel.level_number, levelData);
      if (response.status === 200) {
        await fetchLevels();
        setShowCreateEditModal(false);
        setSelectedLevel(null);
        toast.success(t("toast.updateSuccess"));
      } else {
        toast.error(t("toast.error"));
      }
    } catch (error) {
      console.error("Error updating level:", error);
      toast.error(error.message || t("toast.error"));
    }
  };

  const handleDeleteLevel = async () => {
    if (!levelToDelete) return;

    try {
      const response = await deleteLevel(levelToDelete.level_number);
      if (response.status === 200) {
        await fetchLevels();
        setShowDeleteConfirm(false);
        setLevelToDelete(null);
        toast.success(t("toast.deleteSuccess"));
      } else {
        toast.error(t("toast.error"));
      }
    } catch (error) {
      console.error("Error deleting level:", error);
      toast.error(error.message || t("toast.error"));
    }
  };

  const handleSaveBenefits = async (levelId, benefits) => {
    console.log("🚀 ~ handleSaveBenefits ~ benefits:", benefits);
    try {
      const existingBenefits = levelBenefits[levelId] || [];
      const existingBenefitIds = new Set(existingBenefits.map((b) => b._id));
      const incomingBenefitIds = new Set(
        benefits
          .filter((b) => b._id && !b._id.startsWith("temp_"))
          .map((b) => b._id)
      );

      // Delete benefits that were removed
      const benefitsToDelete = existingBenefits.filter(
        (b) => !incomingBenefitIds.has(b._id)
      );
      if (benefitsToDelete.length > 0) {
        await Promise.all(
          benefitsToDelete.map((benefit) => deleteLevelBenefit(benefit._id))
        );
      }

      // Update existing benefits
      const benefitsToUpdate = benefits.filter(
        (b) =>
          b._id && !b._id.startsWith("temp_") && existingBenefitIds.has(b._id)
      );
      if (benefitsToUpdate.length > 0) {
        await Promise.all(
          benefitsToUpdate.map((b) =>
            updateLevelBenefit(b._id, {
              value: b.value,
              custom_description: b.custom_description,
              is_active: b.is_active,
            })
          )
        );
      }

      // Create new benefits
      const benefitsToCreate = benefits
        .filter((b) => !b._id || b._id.startsWith("temp_"))
        .map((b) => ({
          benefit_template_id: b.benefit_template_id,
          value: b.value,
          custom_description: b.custom_description,
          is_active: b.is_active,
        }));

      if (benefitsToCreate.length > 0) {
        await bulkCreateLevelBenefits(levelId, benefitsToCreate);
      }

      await fetchLevels();
      setShowBenefitsModal(false);
      setSelectedLevel(null);
      toast.success(t("toast.updateSuccess"));
    } catch (error) {
      console.error("Error saving benefits:", error);
      toast.error(error.message || t("toast.error"));
    }
  };

  const toggleExpandLevel = (levelId) => {
    setExpandedLevels((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(levelId)) {
        newSet.delete(levelId);
      } else {
        newSet.add(levelId);
      }
      return newSet;
    });
  };

  const stats = useMemo(() => {
    const totalLevels = levels.length;
    const activeLevels = levels.filter((l) => l.is_active).length;
    const totalBenefits = Object.values(levelBenefits).reduce(
      (sum, benefits) => sum + benefits.length,
      0
    );

    return {
      totalLevels,
      activeLevels,
      totalBenefits,
    };
  }, [levels, levelBenefits]);

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      <div className="w-full space-y-6 px-4 sm:px-6 py-4 sm:py-6">
        {/* Header Section */}
        <div className="theme-card rounded-2xl shadow-lg border theme-border p-4 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <Award className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {t("pageTitle")}
                </h1>
                <p className="text-xs sm:text-base text-gray-500 dark:text-gray-300 mt-1">
                  {t("pageSubtitle")}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-full sm:w-auto justify-between sm:justify-start">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`flex-1 sm:flex-none px-4 py-2 rounded-lg transition-all font-medium ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-gray-900 text-blue-600 shadow-md"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`flex-1 sm:flex-none px-4 py-2 rounded-lg transition-all font-medium ${
                    viewMode === "list"
                      ? "bg-white dark:bg-gray-900 text-blue-600 shadow-md"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
              <button
                onClick={() => {
                  setSelectedLevel(null);
                  setShowCreateEditModal(true);
                }}
                className="flex items-center justify-center gap-2 px-5 py-2.5 sm:px-8 sm:py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg font-semibold text-sm sm:text-lg w-full sm:w-auto"
              >
                <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                {t("createLevel")}
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-base text-gray-500 dark:text-gray-300 font-medium">
                  {t("stats.totalLevels")}
                </p>
                <p className="text-2xl sm:text-4xl font-bold text-gray-800 dark:text-gray-100 mt-2">
                  {stats.totalLevels}
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-blue-100 rounded-xl">
                <TfiCrown className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-base text-gray-500 dark:text-gray-300 font-medium">
                  {t("stats.activeLevels")}
                </p>
                <p className="text-2xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                  {stats.activeLevels}
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-blue-100 rounded-xl">
                <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="theme-card rounded-xl shadow-md border theme-border p-4 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-base text-gray-500 dark:text-gray-300 font-medium">
                  {t("stats.totalBenefits")}
                </p>
                <p className="text-2xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400 mt-2">
                  {stats.totalBenefits}
                </p>
              </div>
              <div className="p-3 sm:p-4 bg-blue-100 rounded-xl">
                <Gift className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Levels Display */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 dark:text-gray-300 mt-4 text-lg">
                {t("loading")}
              </p>
            </div>
          </div>
        ) : levels.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {levels.map((level) => (
                <LevelCard
                  key={level._id}
                  level={level}
                  benefits={levelBenefits[level._id] || []}
                  onEdit={(level) => {
                    setSelectedLevel(level);
                    setShowCreateEditModal(true);
                  }}
                  onDelete={(level) => {
                    setLevelToDelete(level);
                    setShowDeleteConfirm(true);
                  }}
                  onManageBenefits={(level) => {
                    setSelectedLevel(level);
                    setShowBenefitsModal(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {levels.map((level) => {
                const IconComponent =
                  {
                    cup: TfiCrown,
                    medal: TfiCrown,
                    crown: TfiCrown,
                    star: TfiCrown,
                    gift: TfiCrown,
                  }[level.icon] || TfiCrown;
                const benefits = levelBenefits[level._id] || [];
                const isExpanded = expandedLevels.has(level._id);

                return (
                  <div
                    key={level._id}
                    className="theme-card rounded-2xl shadow-lg border-2 theme-border hover:shadow-xl transition-all overflow-hidden"
                    style={{ borderColor: level.color || "#3B82F6" }}
                  >
                    {/* Level Header */}
                    <div
                      className="p-4 sm:p-6 cursor-pointer"
                      onClick={() => toggleExpandLevel(level._id)}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 flex-1 min-w-0">
                          <div
                            className="p-3 sm:p-4 rounded-2xl text-white shadow-lg"
                            style={{
                              background: `linear-gradient(135deg, ${
                                level.color || "#3B82F6"
                              } 0%, ${level.color || "#2563EB"}dd 100%)`,
                            }}
                          >
                            <IconComponent className="w-8 h-8 sm:w-10 sm:h-10" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                              <h3 className="text-lg sm:text-2xl font-bold text-gray-800 truncate">
                                {level.display_name}
                              </h3>
                              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 rounded-full text-xs sm:text-sm font-semibold">
                                {t("cardLevel", { num: level.level_number })}
                              </span>
                              <span
                                className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                                  level.is_active
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200"
                                    : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200"
                                }`}
                              >
                                {level.is_active
                                  ? t("status.active")
                                  : t("status.inactive")}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-start lg:items-center gap-3 sm:gap-4 text-xs sm:text-sm">
                              <div className="flex items-center gap-2">
                                <ShoppingBag className="w-4 h-4 text-gray-500" />
                                <span className="text-gray-600 dark:text-gray-300">
                                  {t("ordersRequired")}:
                                </span>
                                <span className="font-bold text-gray-800 dark:text-gray-100">
                                  {level.orders_required}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-gray-500" />
                                <span className="text-gray-600 dark:text-gray-300">
                                  {t("spendingRequired")}:
                                </span>
                                <span className="font-bold text-gray-800 dark:text-gray-100">
                                  {(level.money_required || 0).toLocaleString(
                                    "vi-VN"
                                  )}{" "}
                                  đ
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Gift className="w-4 h-4 text-gray-500" />
                                <span className="text-gray-600 dark:text-gray-300">
                                  {t("benefitsCount")}:
                                </span>
                                <span className="font-bold text-blue-600 dark:text-blue-400">
                                  {benefits.length}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLevel(level);
                              setShowBenefitsModal(true);
                            }}
                            className="px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors font-medium"
                          >
                            <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLevel(level);
                              setShowCreateEditModal(true);
                            }}
                            className="px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                          >
                            <Edit className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setLevelToDelete(level);
                              setShowDeleteConfirm(true);
                            }}
                            className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                          >
                            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                          <button className="p-2">
                            <svg
                              className={`w-5 h-5 sm:w-6 sm:h-6 text-gray-400 transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Benefits Section - Expandable */}
                    {isExpanded && (
                      <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-gray-100">
                        {level.description && (
                          <div className="mt-4 p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 rounded-xl">
                            <p className="text-sm sm:text-base text-gray-700 dark:text-gray-200 leading-relaxed">
                              {level.description}
                            </p>
                          </div>
                        )}
                        <div className="mt-4">
                          <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <h4 className="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                              <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                              {t("benefitList")}
                            </h4>
                          </div>
                          {benefits.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {benefits.map((benefit, idx) => (
                                <div
                                  key={benefit._id || idx}
                                  className="p-3 sm:p-4 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-purple-300 hover:shadow-md transition-all"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="p-1.5 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg">
                                          <Gift className="w-3.5 h-3.5 text-white" />
                                        </div>
                                        <h5 className="font-bold text-gray-800 dark:text-gray-100">
                                          {benefit.template?.name || "N/A"}
                                        </h5>
                                        {benefit.value &&
                                          typeof benefit.value !== "object" && (
                                            <span className="text-xs font-bold px-2 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full">
                                              {benefit.value}
                                              {benefit.template?.value_type ===
                                              "percentage"
                                                ? "%"
                                                : ""}
                                            </span>
                                          )}
                                      </div>
                                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                                        {benefit.custom_description ||
                                          benefit.template?.description ||
                                          t("benefitModal.noDescription")}
                                      </p>
                                    </div>
                                    <span
                                      className={`px-2.5 py-1 text-xs font-medium rounded-full whitespace-nowrap ${
                                        benefit.is_active
                                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200"
                                          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                                      }`}
                                    >
                                      {benefit.is_active
                                        ? t("status.active")
                                        : t("status.inactive")}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
                              <Gift className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-3" />
                              <p className="text-gray-500 dark:text-gray-300">
                                {t("noBenefits")}
                              </p>
                              <button
                                onClick={() => {
                                  setSelectedLevel(level);
                                  setShowBenefitsModal(true);
                                }}
                                className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                              >
                                {t("addBenefits")}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="theme-card rounded-2xl shadow-lg border-2 border-dashed theme-border p-6 sm:p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full">
                <AlertCircle className="w-12 h-12 text-gray-400 dark:text-gray-500" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-700 dark:text-gray-100">
                  {t("noLevelTitle")}
                </h3>
                <p className="text-sm sm:text-base text-gray-500 dark:text-gray-300 mt-2">
                  {t("noLevelSubtitle")}
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedLevel(null);
                  setShowCreateEditModal(true);
                }}
                className="mt-4 flex items-center justify-center gap-2 px-6 py-3 sm:px-8 sm:py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg font-semibold text-sm sm:text-lg w-full sm:w-auto"
              >
                <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                {t("createFirst")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateEditLevelModal
        isOpen={showCreateEditModal}
        onClose={() => {
          setShowCreateEditModal(false);
          setSelectedLevel(null);
        }}
        level={selectedLevel}
        onSave={selectedLevel ? handleUpdateLevel : handleCreateLevel}
      />

      <ManageBenefitsModal
        isOpen={showBenefitsModal}
        onClose={() => {
          setShowBenefitsModal(false);
          setSelectedLevel(null);
        }}
        level={selectedLevel}
        benefitTemplates={benefitTemplates}
        currentBenefits={
          selectedLevel ? levelBenefits[selectedLevel._id] || [] : []
        }
        onSave={handleSaveBenefits}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="theme-card rounded-2xl shadow-2xl max-w-md w-full p-6 border theme-border">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {t("deleteTitle")}
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {t("deleteMessage", {
                name: levelToDelete?.display_name || "",
              })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setLevelToDelete(null);
                }}
                className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-semibold"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleDeleteLevel}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-semibold"
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LevelUserPage;
