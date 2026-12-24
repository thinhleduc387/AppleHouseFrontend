import React, { memo, useEffect, useMemo, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Banner from "../../../component/Banner";
import "./style.css";
import "../../../style/snow.css";
import RecommendSection from "../../../component/RecommendSection/RecommendSection";
import { useTranslation } from "react-i18next"; // Thêm useTranslation
import { useSelector } from "react-redux";
import PopularSection from "../../../component/RecommendSection/PopularSection";
import { getAllCategory, getPageLayout } from "../../../config/api";
import { DEFAULT_HOME_LAYOUT } from "../../../config/defaultHomeLayout";
import FlashSale from "../../../component/Product/FlashSale";

const GRID_CLASS_BY_COUNT = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

const cloneLayout = (layout) => JSON.parse(JSON.stringify(layout || {}));

// Component cho section với hiệu ứng scroll
const AnimatedSection = ({
  title,
  description,
  buttonText,
  backgroundImage,
  className = "",
  link,
  styleConfig = {},
  children,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation("homePage"); // Sử dụng namespace homePage
  const {
    titleColor,
    descriptionColor,
    buttonBgColor,
    buttonTextColor,
    align,
    sectionBgColor,
    customClassName,
  } = styleConfig || {};

  const handleNavigate = () => {
    if (link) {
      navigate(link);
    }
  };

  const alignmentClass =
    align === "left"
      ? "text-left"
      : align === "right"
      ? "text-right"
      : "text-center";
  const actionAlignmentClass =
    align === "left"
      ? "justify-start"
      : align === "right"
      ? "justify-end"
      : "justify-center";

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.3 }}
      className={`relative min-h-[60vh] sm:min-h-[65vh] lg:min-h-[70vh] bg-cover bg-center mb-2 border-transparent border-2 ${alignmentClass} ${className} ${
        customClassName || ""
      }`}
      style={{
        backgroundImage: backgroundImage
          ? `url(${backgroundImage})`
          : undefined,
        backgroundColor: sectionBgColor,
      }}
    >
      <div className="max-w-md mx-auto relative z-10 text-black pt-4 top-0 px-4 sm:px-6">
        {title || description ? (
          <>
            {title && (
              <h2
                className="font-sans text-2xl sm:text-3xl font-black mb-1"
                style={{ color: titleColor }}
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                className="text-base sm:text-lg md:text-xl mb-4"
                style={{ color: descriptionColor }}
              >
                {description}
              </p>
            )}
          </>
        ) : (
          children
        )}
        <div className={`flex ${actionAlignmentClass} gap-3 mb-6`}>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleNavigate}
            className="bg-blue-600 text-white text-sm sm:text-base font-semibold rounded-full px-4 sm:px-6 py-2 hover:bg-blue-700 transition"
            style={{
              backgroundColor: buttonBgColor,
              color: buttonTextColor,
            }}
          >
            {buttonText || t("learnMore")}
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
};

const GridItem = ({
  title,
  description,
  buttonText,
  backgroundImage,
  position,
  link,
  styleConfig = {},
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation("homePage"); // Sử dụng namespace homePage
  const {
    titleColor,
    descriptionColor,
    buttonBgColor,
    buttonTextColor,
    align,
    customClassName,
  } = styleConfig || {};

  const handleNavigate = () => {
    if (link) {
      navigate(link);
    }
  };

  const alignmentClass =
    align === "left"
      ? "text-left"
      : align === "right"
      ? "text-right"
      : "text-center";
  const actionAlignmentClass =
    align === "left"
      ? "justify-start"
      : align === "right"
      ? "justify-end"
      : "justify-center";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -10, transition: { duration: 0.3 } }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className={`relative min-h-[42vh] sm:min-h-[46vh] lg:min-h-[50vh] bg-cover bg-center ${alignmentClass} py-6 sm:py-8 px-3 sm:px-4 border border-gray-200 diagonal-${
        position || "start"
      } ${customClassName || ""}`}
      style={{
        backgroundImage: backgroundImage
          ? `url(${backgroundImage})`
          : undefined,
        backgroundColor: styleConfig?.sectionBgColor,
      }}
    >
      <div className="relative z-10 pt-8">
        {title && (
          <p
            className="text-lg sm:text-xl font-semibold mb-1"
            style={{ color: titleColor || "#000000" }}
          >
            {title}
          </p>
        )}
        {description && (
          <p
            className="text-sm sm:text-base mb-4"
            style={{ color: descriptionColor || "#000000" }}
          >
            {description}
          </p>
        )}
        <div className={`flex ${actionAlignmentClass} mb-6 gap-3`}>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleNavigate}
            className="bg-blue-700 text-white text-sm sm:text-base font-semibold rounded-full px-4 sm:px-6 py-2 hover:bg-blue-800 transition"
            style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
          >
            {buttonText || t("learnMore")}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

const HomePage = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState(null);
  const userId = useSelector((state) => state.account.user._id);
  const [layoutData, setLayoutData] = useState(null);
  const [layoutError, setLayoutError] = useState(null);
  const { t, i18n } = useTranslation("homePage"); // Sử dụng namespace homePage
  const isAuthenticated = useSelector((state) => state.account.isAuthenticated);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAllCategory();
        setCategories(response);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchLayout = async () => {
      try {
        const response = await getPageLayout("home");
        const resolvedLayout =
          response?.metadata?.layout || cloneLayout(DEFAULT_HOME_LAYOUT);
        setLayoutData(resolvedLayout);
      } catch (err) {
        console.error("🚀 ~ Error fetching home layout:", err);
        setLayoutError(err.message);
        setLayoutData(cloneLayout(DEFAULT_HOME_LAYOUT));
      }
    };

    fetchLayout();
  }, []);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const user_id = queryParams.get("user");
    const accessToken = queryParams.get("token");

    if (user_id && accessToken) {
      localStorage.setItem("access_token", accessToken);
      localStorage.setItem("user_id", user_id);
    }
  }, []);

  const sortedRows = useMemo(() => {
    if (!layoutData?.rows) return [];
    return [...layoutData.rows].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [layoutData]);

  const resolveText = (block, field) => {
    const langKey = (i18n.language || "en").split("-")[0];
    const overrides = block?.config?.textOverride?.[langKey] || {};
    if (overrides[field]) return overrides[field];
    const i18nKeyName = field === "buttonText" ? "buttonKey" : `${field}Key`;
    const i18nKey = block?.config?.i18n?.[i18nKeyName];
    return i18nKey ? t(i18nKey) : "";
  };

  const renderBlock = (block) => {
    if (!block) return null;

    if (block.type === "main_banner") {
      return <Banner key={block.id} />;
    }

    const content = {
      title: resolveText(block, "title"),
      description: resolveText(block, "description"),
      buttonText: resolveText(block, "buttonText") || t("learnMore"),
    };

    const commonProps = {
      backgroundImage: block?.config?.backgroundImage,
      link: block?.config?.link,
      styleConfig: block?.style,
    };

    if (block.type === "hero_section") {
      return <AnimatedSection key={block.id} {...commonProps} {...content} />;
    }

    if (block.type === "card_section") {
      return (
        <GridItem
          key={block.id}
          {...commonProps}
          {...content}
          position={block?.config?.position}
        />
      );
    }

    if (block.type === "flash_sale") {
      return (
        <FlashSale
          key={block.id}
          styleConfig={block?.style}
          config={block?.config}
        />
      );
    }

    return null;
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-white dark:bg-gray-900 transition-colors">
      {(error || layoutError) && (
        <div className="text-red-500 text-center py-4">
          {error && t("errorFetchingCategories", { error })}
          {layoutError && !error && layoutError}
        </div>
      )}
      {sortedRows.map((row) => {
        const blocks = [...(row?.blocks || [])].sort(
          (a, b) => (a.order || 0) - (b.order || 0)
        );
        const gridClass =
          GRID_CLASS_BY_COUNT[blocks.length] || GRID_CLASS_BY_COUNT[1];
        const maxHeightStyle =
          row.maxHeight && row.maxHeight > 0
            ? { "--row-max-height": `${row.maxHeight}px` }
            : {};
        return (
          <section
            key={row.id}
            className="home-row w-full overflow-visible md:overflow-hidden"
            style={maxHeightStyle}
          >
            <div className={`grid ${gridClass} gap-0`}>
              {blocks.map((block) => renderBlock(block))}
            </div>
          </section>
        );
      })}
      {userId && (
        <div className="mt-12 md:mt-16">
          <RecommendSection />
        </div>
      )}
      <div className="mt-12 md:mt-16">
        <PopularSection />
      </div>
    </div>
  );
};

export default memo(HomePage);
