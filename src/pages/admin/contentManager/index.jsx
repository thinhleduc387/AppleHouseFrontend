import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { getShopSetting, updateShopSetting } from "../../../config/api";

const PAGE_CONFIG = {
  "general-terms": {
    titleKey: "generalTerms.title",
    field: "generalTermsHtml",
    hintKey: "generalTerms.hint",
  },
  "purchase-guide": {
    titleKey: "purchaseGuide.title",
    field: "purchaseGuideHtml",
    hintKey: "purchaseGuide.hint",
  },
  "personal-data-policy": {
    titleKey: "personalDataPolicy.title",
    field: "personalDataPolicyHtml",
    hintKey: "personalDataPolicy.hint",
  },
  "comment-rules": {
    titleKey: "commentRules.title",
    field: "commentRulesHtml",
    hintKey: "commentRules.hint",
  },
};

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, 5, 6, false] }],
    ["bold", "italic", "underline", "strike", "blockquote", "code-block"],
    [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
    [{ align: [] }],
    [{ color: [] }, { background: [] }],
    ["link", "image"],
    ["clean"],
  ],
  history: { delay: 500, maxStack: 100 },
  clipboard: { matchVisual: false },
};

const quillFormats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "blockquote",
  "code-block",
  "list",
  "bullet",
  "indent",
  "align",
  "color",
  "background",
  "link",
  "image",
];

const AdminContentEditor = () => {
  const { pageKey } = useParams();
  const navigate = useNavigate();
  const pageConfig = useMemo(() => PAGE_CONFIG[pageKey], [pageKey]);
  const { t } = useTranslation("contentAdmin");

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!pageConfig) return;
    const fetchContent = async () => {
      try {
        setLoading(true);
        const res = await getShopSetting();
        if (res.status === 200) {
          setContent(res.metadata?.[pageConfig.field] || "");
        } else {
          toast.error(t("loadError"));
        }
      } catch (error) {
        toast.error(t("loadError"));
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [pageConfig, t]);

  const handleSave = async () => {
    if (!pageConfig) return;
    try {
      setSaving(true);
      const res = await updateShopSetting({
        [pageConfig.field]: content,
      });
      if (res.status === 200) {
        toast.success(t("saveSuccess"));
        setContent(res.metadata?.[pageConfig.field] ?? content);
      } else {
        toast.error(t("saveError"));
      }
    } catch (error) {
      toast.error(t("saveError"));
    } finally {
      setSaving(false);
    }
  };

  if (!pageConfig) {
    return (
      <div className="p-6 theme-card rounded-lg shadow-sm border theme-border">
        <p className="text-lg font-semibold text-gray-700 dark:text-gray-100">
          {t("notFoundTitle")}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
        >
          {t("back")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto theme-surface transition-colors duration-200 p-4 md:p-6">
      <div className="theme-card rounded-lg shadow-sm border theme-border p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-gray-400">
              {t("sectionLabel")}
            </p>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                {t(pageConfig.titleKey)}
              </h1>
              {saving && (
                <span className="text-xs text-blue-600 animate-pulse">
                  {t("saving")}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-300">
              {t(pageConfig.hintKey)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-300">
              {t("note")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded-md border theme-border text-gray-700 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {t("back")}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || loading}
              className={`px-4 py-2 rounded-md text-white ${
                saving || loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {saving ? t("saving") : t("save")}
            </button>
          </div>
        </div>
      </div>

      <div className="theme-card rounded-lg shadow-sm border theme-border p-4">
        {loading ? (
          <div className="space-y-3">
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
            <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse w-2/3" />
          </div>
        ) : (
          <ReactQuill
            value={content}
            onChange={setContent}
            theme="snow"
            modules={quillModules}
            formats={quillFormats}
            placeholder={t("placeholder")}
          />
        )}
      </div>
    </div>
  );
};

export default AdminContentEditor;
