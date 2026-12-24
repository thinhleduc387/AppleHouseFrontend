import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ProductItem from "../../../component/Product/ProductItem";
import { getPromotionById } from "../../../config/api";
import NotFound from "../../Other/NotFound";

const PromotionPage = () => {
  const { id } = useParams();
  const { t } = useTranslation("promotion");
  const productsRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [productList, setProductList] = useState([]);
  const [promotion, setPromotion] = useState({});
  const [hasError, setHasError] = useState(false);

  const formatDateTime = (value) => {
    if (!value) return t("notAvailable");
    try {
      return new Intl.DateTimeFormat(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value));
    } catch {
      return t("notAvailable");
    }
  };

  const promotionStatus = useMemo(() => {
    if (!promotion?.startTime || !promotion?.endTime) {
      return {
        label: t("statusLive"),
        tone: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-100",
        description: "",
      };
    }

    const now = Date.now();
    const start = new Date(promotion.startTime).getTime();
    const end = new Date(promotion.endTime).getTime();

    if (now < start) {
      return {
        label: t("statusUpcoming"),
        tone: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-100",
        description: t("startsAtLabel", { value: formatDateTime(start) }),
      };
    }

    if (now > end) {
      return {
        label: t("statusEnded"),
        tone: "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
        description: t("statusEnded"),
      };
    }

    return {
      label: t("statusLive"),
      tone: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-100",
      description: t("endsAtLabel", { value: formatDateTime(end) }),
    };
  }, [promotion?.startTime, promotion?.endTime, t]);

  const handleFetchPromotion = async () => {
    setLoading(true);
    setHasError(false);
    try {
      const response = await getPromotionById(id);
      if (response.status === 200) {
        setPromotion(response.metadata);

        const products =
          response.metadata?.appliedProduct?.map((product) => ({
            id: product._id,
            name: product?.product_name,
            imageSrc: product?.product_thumb,
            productPrice: product?.product_price,
            link: `/products/${product?.product_slug}`,
            rating: product?.product_ratingAverage ?? 0,
            tags: product?.product_tags,
          })) || [];

        setProductList(products);
      } else {
        setHasError(true);
        setProductList([]);
        setPromotion({});
      }
    } catch (error) {
      console.error("Error fetching promotion:", error);
      setHasError(true);
      setProductList([]);
      setPromotion({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchPromotion();
  }, [id]);

  const visibleProducts = useMemo(() => productList, [productList]);

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  if (hasError && !loading) {
    return <NotFound />;
  }

  return (
    <section className="bg-gradient-to-b from-slate-50 to-white dark:from-gray-900 dark:to-gray-950 antialiased transition-colors duration-300 min-h-screen">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <div className="relative overflow-hidden rounded-2xl bg-gray-900 text-white shadow-xl mb-8">
          {promotion?.prom_banner && (
            <img
              src={promotion.prom_banner}
              alt={promotion?.prom_name}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/70 to-transparent" />
          <div className="relative z-10 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${promotionStatus.tone}`}
                >
                  {promotionStatus.label}
                </span>
                {promotionStatus.description && (
                  <span className="text-sm text-gray-200">
                    {promotionStatus.description}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-gray-300">
                  {promotion?.eventType || t("heroSubtitle")}
                </p>
                <h1 className="mt-2 text-3xl sm:text-4xl font-bold leading-tight">
                  {promotion?.prom_name || t("loadingPromotion")}
                </h1>
              </div>
              <p className="text-base text-gray-200">
                {t("heroCopy", { count: productList.length })}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={scrollToProducts}
                  className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-lg shadow-white/10 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-white/20"
                >
                  {t("shopNow")}
                </button>
                <div className="rounded-xl bg-white/10 px-4 py-2 text-sm text-gray-100 backdrop-blur">
                  {t("showingCount", {
                    current: visibleProducts.length,
                    total: productList.length,
                  })}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm text-gray-100">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-gray-300">
                  {t("startsAt")}
                </p>
                <p className="mt-1 font-semibold">
                  {formatDateTime(promotion?.startTime)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-gray-300">
                  {t("endsAt")}
                </p>
                <p className="mt-1 font-semibold">
                  {formatDateTime(promotion?.endTime)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-gray-300">
                  {t("eventType")}
                </p>
                <p className="mt-1 font-semibold">
                  {promotion?.eventType || t("notAvailable")}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-gray-300">
                  {t("productsLabel")}
                </p>
                <p className="mt-1 font-semibold">
                  {t("productCountLabel", { count: productList.length })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4" ref={productsRef}>
          <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-gray-700 dark:text-gray-200 font-semibold">
                {t("productsHeading")}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("showingCount", {
                  current: visibleProducts.length,
                  total: productList.length,
                })}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 animate-pulse"
                >
                  <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-t-lg" />
                  <div className="p-4 space-y-3">
                    <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
                    <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-10 text-center shadow-sm dark:shadow-gray-800/40">
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {t("emptyStateTitle")}
              </p>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {t("emptyStateSubtitle")}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3">
              {visibleProducts.map((product) => (
                <ProductItem key={product.id} product={product} isEdit={false} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PromotionPage;
