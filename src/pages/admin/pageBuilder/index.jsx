import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  getDraftPageLayout,
  getPageLayout,
  publishDraftPageLayout,
  saveDraftPageLayout,
} from "../../../config/api";
import Banner from "../../../component/Banner";
import FlashSale from "../../../component/Product/FlashSale";
import { DEFAULT_HOME_LAYOUT } from "../../../config/defaultHomeLayout";
import { toast } from "react-toastify";
import ElementTree from "./ElementTree";
import BlockEditorPanel from "./BlockEditorPanel";

const GRID_CLASS_BY_COUNT = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const cloneLayout = (layout) => JSON.parse(JSON.stringify(layout || {}));
const genId = () => `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;

const AnimatedSection = ({
  title,
  description,
  buttonText,
  backgroundImage,
  className = "",
  link,
  styleConfig = {},
}) => {
  const { t: tHome } = useTranslation("homePage");
  const {
    titleColor,
    descriptionColor,
    buttonBgColor,
    buttonTextColor,
    align,
    sectionBgColor,
    customClassName,
  } = styleConfig || {};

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
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.3 }}
      className={`relative min-h-[50vh] bg-cover bg-center mb-2 border-transparent border-2 ${alignmentClass} ${className} ${
        customClassName || ""
      }`}
      style={{
        backgroundImage: backgroundImage
          ? `url(${backgroundImage})`
          : undefined,
        backgroundColor: sectionBgColor,
      }}
    >
      <div className="max-w-md mx-auto relative z-10 text-black pt-4 top-0">
        {title && (
          <h2
            className="font-sans text-2xl font-black mb-1"
            style={{ color: titleColor }}
          >
            {title}
          </h2>
        )}
        {description && (
          <p className="text-lg mb-4" style={{ color: descriptionColor }}>
            {description}
          </p>
        )}
        <div className={`flex ${actionAlignmentClass} gap-3 mb-6`}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-blue-600 text-white text-sm font-semibold rounded-full px-5 py-2 hover:bg-blue-700 transition"
            style={{
              backgroundColor: buttonBgColor,
              color: buttonTextColor,
            }}
          >
            {buttonText || tHome("learnMore")}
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
  const { t: tHome } = useTranslation("homePage");
  const {
    titleColor,
    descriptionColor,
    buttonBgColor,
    buttonTextColor,
    align,
    customClassName,
    sectionBgColor,
  } = styleConfig || {};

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
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4 }}
      viewport={{ once: true }}
      className={`relative min-h-[40vh] bg-cover bg-center ${alignmentClass} py-6 px-4 border border-gray-200 diagonal-${
        position || "start"
      } ${customClassName || ""}`}
      style={{
        backgroundImage: backgroundImage
          ? `url(${backgroundImage})`
          : undefined,
        backgroundColor: sectionBgColor,
      }}
    >
      <div className="relative z-10 pt-4">
        {title && (
          <p
            className="text-lg font-semibold mb-1"
            style={{ color: titleColor || "#000000" }}
          >
            {title}
          </p>
        )}
        {description && (
          <p
            className="text-base mb-4"
            style={{ color: descriptionColor || "#000000" }}
          >
            {description}
          </p>
        )}
        <div className={`flex ${actionAlignmentClass} mb-6 gap-3`}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-blue-700 text-white text-sm font-semibold rounded-full px-5 py-2 hover:bg-blue-800 transition"
            style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
          >
            {buttonText || tHome("learnMore")}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

const EditorPageBuilder = () => {
  const { t: tHome, i18n } = useTranslation("homePage");
  const { t: tAdmin } = useTranslation("pageBuilderAdmin");
  const [layout, setLayout] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [panelTab, setPanelTab] = useState("content");
  const [panelPos, setPanelPos] = useState({ x: 24, y: 120 });
  const [dragState, setDragState] = useState({
    active: false,
    offsetX: 0,
    offsetY: 0,
  });
  const [error, setError] = useState(null);

  const currentLang = (i18n.language || "en").split("-")[0];

  const sortedRows = useMemo(() => {
    if (!layout?.rows) return [];
    return [...layout.rows].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [layout]);

  const currentRow = useMemo(
    () => sortedRows.find((row) => row.id === selectedRowId),
    [sortedRows, selectedRowId]
  );

  const currentBlock = useMemo(
    () => currentRow?.blocks?.find((b) => b.id === selectedBlockId),
    [currentRow, selectedBlockId]
  );

  const sortedCurrentBlocks = useMemo(() => {
    if (!currentRow?.blocks) return [];
    return [...currentRow.blocks].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );
  }, [currentRow]);

  const resolveText = (block, field) => {
    const overrides = block?.config?.textOverride?.[currentLang] || {};
    if (overrides[field]) return overrides[field];
    const i18nKeyName = field === "buttonText" ? "buttonKey" : `${field}Key`;
    const i18nKey = block?.config?.i18n?.[i18nKeyName];
    return i18nKey ? tHome(i18nKey) : "";
  };

  const renderBlock = (block) => {
    const content = {
      title: resolveText(block, "title"),
      description: resolveText(block, "description"),
      buttonText: resolveText(block, "buttonText"),
    };
    const commonProps = {
      key: block.id,
      backgroundImage: block?.config?.backgroundImage,
      link: block?.config?.link,
      styleConfig: block?.style,
    };

    if (block.type === "main_banner") {
      return (
        <div key={block.id} className="relative">
          <Banner interactive={false} />
        </div>
      );
    }

    if (block.type === "flash_sale") {
      return (
        <div key={block.id} className="relative">
          <FlashSale
            interactive={false}
            showPlaceholderWhenEmpty
            styleConfig={block?.style}
            config={block?.config}
          />
        </div>
      );
    }

    if (block.type === "hero_section") {
      return <AnimatedSection {...commonProps} {...content} />;
    }

    if (block.type === "card_section") {
      return (
        <GridItem
          {...commonProps}
          {...content}
          position={block?.config?.position}
        />
      );
    }
    return null;
  };

  const handleDragStart = (e) => {
    e.preventDefault();
    setDragState({
      active: true,
      offsetX: e.clientX - panelPos.x,
      offsetY: e.clientY - panelPos.y,
    });
  };

  useEffect(() => {
    if (!dragState.active) return;
    const handleMove = (e) => {
      setPanelPos({
        x: e.clientX - dragState.offsetX,
        y: e.clientY - dragState.offsetY,
      });
    };
    const handleUp = () => setDragState((prev) => ({ ...prev, active: false }));
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragState.active, dragState.offsetX, dragState.offsetY]);

  const scrollToElement = (elementId) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const loadDraft = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await getDraftPageLayout("home");
      const data = resp?.metadata?.layout || cloneLayout(DEFAULT_HOME_LAYOUT);
      setLayout(cloneLayout(data));
      // focus first row/block
      const firstRow = data?.rows?.[0];
      setSelectedRowId(firstRow?.id || null);
      setSelectedBlockId(firstRow?.blocks?.[0]?.id || null);
    } catch (err) {
      console.error("Load draft error:", err);
      setLayout(cloneLayout(DEFAULT_HOME_LAYOUT));
      setError(err?.message || tAdmin("loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDraft();
  }, []);

  const updateLayout = (updater) => {
    setLayout((prev) => {
      const next = cloneLayout(prev || { rows: [] });
      return typeof updater === "function" ? updater(next) : updater;
    });
  };

  const reorderWithOrder = (items) =>
    items.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));

  const handleAddRow = () => {
    updateLayout((draft) => {
      const rows = draft.rows || [];
      const newRow = {
        id: `row_${genId()}`,
        order: rows.length + 1,
        maxHeight: 720,
        blocks: [],
      };
      draft.rows = [...rows, newRow];
      setSelectedRowId(newRow.id);
      setSelectedBlockId(null);
      return draft;
    });
  };

  const defaultBlockByType = (type) => {
    if (type === "main_banner") {
      return {
        id: `block_${genId()}`,
        order: 1,
        type,
        locked: true,
        editable: {
          text: false,
          colors: false,
          backgroundImage: false,
          link: false,
        },
        config: {},
        style: {},
      };
    }
    if (type === "flash_sale") {
      return {
        id: `block_${genId()}`,
        order: 1,
        type,
        locked: false,
        editable: {
          text: false,
          colors: true,
          backgroundImage: true,
          link: false,
        },
        config: {
          icon: "🧧",
          fallingIcon: "🧧",
          backgroundImage: "",
        },
        style: {
          headerGradientFrom: "#f97316",
          headerGradientTo: "#ef4444",
          headerTextColor: "#ffffff",
          accentColor: "#ef4444",
        },
      };
    }
    const base = {
      id: `block_${genId()}`,
      order: 1,
      type,
      locked: false,
      editable: {
        text: true,
        colors: true,
        backgroundImage: true,
        link: true,
      },
      config: {
        backgroundImage: "",
        link: "",
        position: type === "card_section" ? "start" : undefined,
        i18n: {
          titleKey: "",
          descriptionKey: "",
          buttonKey: "learnMore",
        },
        textOverride: {
          vi: { title: "", description: "", buttonText: "" },
          en: { title: "", description: "", buttonText: "" },
        },
      },
      style: {
        titleColor: "#000000",
        descriptionColor: "#000000",
        buttonBgColor: "#2563eb",
        buttonTextColor: "#ffffff",
        align: "center",
        sectionBgColor: "#ffffff",
        customClassName: "",
      },
    };
    return base;
  };

  const handleAddBlock = (type, rowIdArg) => {
    const targetRowId = rowIdArg || selectedRowId;
    if (!targetRowId) return;
    updateLayout((draft) => {
      const rowIdx = draft.rows.findIndex((r) => r.id === targetRowId);
      if (rowIdx === -1) return draft;
      const row = draft.rows[rowIdx];
      if ((row.blocks || []).length >= 4) {
        toast.warn(tAdmin("maxBlockWarning"));
        return draft;
      }
      const newBlock = defaultBlockByType(type);
      row.blocks = reorderWithOrder([...(row.blocks || []), newBlock]);
      draft.rows[rowIdx] = row;
      setSelectedBlockId(newBlock.id);
      setSelectedRowId(targetRowId);
      setPanelTab("content");
      setIsBlockModalOpen(true);
      return draft;
    });
  };

  const handleDeleteBlock = (rowId, blockId) => {
    updateLayout((draft) => {
      const rowIdx = draft.rows.findIndex((r) => r.id === rowId);
      if (rowIdx === -1) return draft;
      const row = draft.rows[rowIdx];
      const block = row.blocks.find((b) => b.id === blockId);
      if (block?.locked) {
        toast.warn(tAdmin("lockedBlockWarning"));
        return draft;
      }
      row.blocks = reorderWithOrder(row.blocks.filter((b) => b.id !== blockId));
      draft.rows[rowIdx] = row;
      if (selectedBlockId === blockId) {
        setSelectedBlockId(row.blocks[0]?.id || null);
        setIsBlockModalOpen(false);
      }
      return draft;
    });
  };

  const handleDeleteRow = (rowId) => {
    updateLayout((draft) => {
      const row = draft.rows.find((r) => r.id === rowId);
      if (!row) return draft;
      const hasLocked = row.blocks?.some((b) => b.locked);
      if (hasLocked) {
        toast.warn(tAdmin("lockedRowWarning"));
        return draft;
      }
      draft.rows = reorderWithOrder(draft.rows.filter((r) => r.id !== rowId));
      if (selectedRowId === rowId) {
        setSelectedRowId(draft.rows[0]?.id || null);
        setSelectedBlockId(draft.rows[0]?.blocks?.[0]?.id || null);
      }
      return draft;
    });
  };

  const moveRow = (rowId, direction) => {
    updateLayout((draft) => {
      const idx = draft.rows.findIndex((r) => r.id === rowId);
      if (idx === -1) return draft;
      const swapWith = idx + direction;
      if (swapWith < 0 || swapWith >= draft.rows.length) return draft;
      const rowsCopy = [...draft.rows];
      [rowsCopy[idx], rowsCopy[swapWith]] = [rowsCopy[swapWith], rowsCopy[idx]];
      draft.rows = reorderWithOrder(rowsCopy);
      return draft;
    });
    setTimeout(() => scrollToElement(`row-${rowId}`), 0);
  };

  const moveBlock = (rowId, blockId, direction) => {
    updateLayout((draft) => {
      const rowIdx = draft.rows.findIndex((r) => r.id === rowId);
      if (rowIdx === -1) return draft;
      const row = draft.rows[rowIdx];
      const idx = row.blocks.findIndex((b) => b.id === blockId);
      if (idx === -1) return draft;
      const swapWith = idx + direction;
      if (swapWith < 0 || swapWith >= row.blocks.length) return draft;
      const blocksCopy = [...row.blocks];
      [blocksCopy[idx], blocksCopy[swapWith]] = [
        blocksCopy[swapWith],
        blocksCopy[idx],
      ];
      row.blocks = reorderWithOrder(blocksCopy);
      draft.rows[rowIdx] = row;
      return draft;
    });
    setTimeout(() => scrollToElement(`block-${blockId}`), 0);
  };

  const updateBlock = (rowId, blockId, updater) => {
    updateLayout((draft) => {
      const rowIdx = draft.rows.findIndex((r) => r.id === rowId);
      if (rowIdx === -1) return draft;
      const row = draft.rows[rowIdx];
      const blockIdx = row.blocks.findIndex((b) => b.id === blockId);
      if (blockIdx === -1) return draft;
      const block = row.blocks[blockIdx];
      row.blocks[blockIdx] =
        typeof updater === "function" ? updater(block) : updater;
      draft.rows[rowIdx] = row;
      return draft;
    });
  };

  const handleRowHeightChange = (value) => {
    updateLayout((draft) => {
      const rowIdx = draft.rows.findIndex((r) => r.id === selectedRowId);
      if (rowIdx === -1) return draft;
      draft.rows[rowIdx].maxHeight = Number(value) || 0;
      return draft;
    });
  };

  const handleBlockTextChange = (field, value) => {
    if (!currentRow || !currentBlock) return;
    updateBlock(currentRow.id, currentBlock.id, (block) => {
      const next = { ...block };
      const overrides = next.config?.textOverride || {};
      overrides[currentLang] = overrides[currentLang] || {
        title: "",
        description: "",
        buttonText: "",
      };
      overrides[currentLang][field] = value;
      next.config = {
        ...next.config,
        textOverride: overrides,
      };
      return next;
    });
  };

  const handleBlockStyleChange = (field, value) => {
    if (!currentRow || !currentBlock) return;
    updateBlock(currentRow.id, currentBlock.id, (block) => {
      const next = { ...block };
      next.style = { ...(block.style || {}), [field]: value };
      return next;
    });
  };

  const handleBlockConfigChange = (field, value) => {
    if (!currentRow || !currentBlock) return;
    updateBlock(currentRow.id, currentBlock.id, (block) => {
      const next = { ...block };
      next.config = { ...(block.config || {}), [field]: value };
      return next;
    });
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await saveDraftPageLayout({
        slug: "home",
        layout,
        pageName: "Homepage",
      });
      toast.success(tAdmin("saveSuccess"));
    } catch (err) {
      console.error("Save draft error:", err);
      toast.error(tAdmin("saveError"));
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await saveDraftPageLayout({
        slug: "home",
        layout,
        pageName: "Homepage",
      });
      await publishDraftPageLayout("home");
      toast.success(tAdmin("publishSuccess"));
    } catch (err) {
      console.error("Publish error:", err);
      toast.error(tAdmin("publishError"));
    } finally {
      setSaving(false);
    }
  };

  const handleResetToPublished = async () => {
    setLoading(true);
    try {
      const resp = await getPageLayout("home");
      const data = resp?.metadata?.layout || cloneLayout(DEFAULT_HOME_LAYOUT);
      setLayout(cloneLayout(data));
      const firstRow = data?.rows?.[0];
      setSelectedRowId(firstRow?.id || null);
      setSelectedBlockId(firstRow?.blocks?.[0]?.id || null);
      toast.success(tAdmin("resetSuccess"));
    } catch (err) {
      console.error("Reset error:", err);
      toast.error(tAdmin("resetError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4 theme-surface min-h-screen transition-colors duration-200">
      <div className="flex items-center justify-between theme-card border theme-border rounded px-4 py-3 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {tAdmin("pageTitle")}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-300">
            {tAdmin("pageSubtitle")}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleResetToPublished}
            className="px-3.5 py-2 text-sm font-semibold rounded-lg border theme-border bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 dark:hover:border-gray-700 transition disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
            disabled={loading || saving}
          >
            {tAdmin("reset")}
          </button>
          <button
            onClick={handleSaveDraft}
            className="px-3.5 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-lg transition disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-md"
            disabled={loading || saving}
          >
            {saving ? tAdmin("saving") : tAdmin("saveDraft")}
          </button>
          <button
            onClick={handlePublish}
            className="px-3.5 py-2 text-sm font-semibold rounded-lg text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-md hover:from-emerald-600 hover:to-teal-700 hover:-translate-y-0.5 hover:shadow-lg transition disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-md"
            disabled={loading || saving}
          >
            {tAdmin("publish")}
          </button>
        </div>
      </div>

      {error && (
        <div className="text-red-500 dark:text-red-300 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-3">
          <ElementTree
            sortedRows={sortedRows}
            selectedRowId={selectedRowId}
            selectedBlockId={selectedBlockId}
            onAddRow={() => {
              handleAddRow();
              setPanelTab("content");
            }}
            onAddBlock={(type, rowId) => handleAddBlock(type, rowId)}
            onSelectRow={(rowId, firstBlockId) => {
              setSelectedRowId(rowId);
              setSelectedBlockId(firstBlockId);
            }}
            onSelectBlock={(rowId, blockId) => {
              setSelectedRowId(rowId);
              setSelectedBlockId(blockId);
            }}
            onDeleteRow={handleDeleteRow}
            onEditBlock={(rowId, blockId) => {
              setSelectedRowId(rowId);
              setSelectedBlockId(blockId);
              if (!isBlockModalOpen) setPanelTab("content");
              setIsBlockModalOpen(true);
            }}
          />
        </div>

        <div className="col-span-12 lg:col-span-9">
          <div className="theme-card border theme-border rounded p-4 shadow-sm">
            <h2 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">
              {tAdmin("livePreview")}
            </h2>
            {loading && (
              <p className="text-sm text-gray-500 dark:text-gray-300">
                {tAdmin("loadingLayout")}
              </p>
            )}
            {!loading && (
              <div className="space-y-4">
                {sortedRows.map((row) => {
                  const blocks = [...(row?.blocks || [])].sort(
                    (a, b) => (a.order || 0) - (b.order || 0)
                  );
                  const gridClass =
                    GRID_CLASS_BY_COUNT[blocks.length] ||
                    GRID_CLASS_BY_COUNT[1];
                  const maxHeightStyle =
                    row.maxHeight && row.maxHeight > 0
                      ? { maxHeight: `${row.maxHeight}px` }
                      : { maxHeight: "none" };
                  return (
                    <section
                      key={row.id}
                      id={`row-${row.id}`}
                      className={`w-full overflow-hidden border ${
                        selectedRowId === row.id
                          ? "border-blue-500"
                          : "border-transparent"
                      }`}
                      style={maxHeightStyle}
                    >
                      <div className={`grid ${gridClass} gap-0`}>
                        {blocks.map((block) => (
                          <div
                            key={block.id}
                            id={`block-${block.id}`}
                            className={`relative z-0 cursor-pointer ${
                              selectedBlockId === block.id
                                ? "ring-2 ring-blue-500"
                                : ""
                            }`}
                            onClick={() => {
                              setSelectedRowId(row.id);
                              setSelectedBlockId(block.id);
                              if (!isBlockModalOpen) setPanelTab("content");
                              setIsBlockModalOpen(true);
                            }}
                          >
                            {renderBlock(block)}
                            <div className="absolute top-2 left-2 bg-white/90 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-700 rounded px-2 py-1 text-[11px] flex items-center gap-2 z-10 pointer-events-auto">
                              <span className="font-semibold text-gray-800 dark:text-gray-100">
                                {block.type}
                              </span>
                              {block.locked && (
                                <span className="text-red-500">
                                  {tAdmin("locked")}
                                </span>
                              )}
                            </div>
                            {!block.locked && (
                              <div className="absolute top-2 right-2 flex gap-1 z-20 pointer-events-auto">
                                <button
                                  className="px-2.5 py-1.5 text-[11px] font-semibold bg-white/95 border border-red-200 rounded-full shadow-sm text-red-600 hover:bg-red-50 hover:-translate-y-0.5 transition"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteBlock(row.id, block.id);
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <BlockEditorPanel
        isOpen={isBlockModalOpen && currentBlock}
        panelPos={panelPos}
        onDragStart={handleDragStart}
        panelTab={panelTab}
        setPanelTab={setPanelTab}
        currentBlock={currentBlock}
        currentRow={currentRow}
        currentLang={currentLang}
        resolveText={resolveText}
        handleBlockConfigChange={handleBlockConfigChange}
        handleBlockTextChange={handleBlockTextChange}
        handleBlockStyleChange={handleBlockStyleChange}
        moveRow={moveRow}
        moveBlock={moveBlock}
        sortedRows={sortedRows}
        sortedCurrentBlocks={sortedCurrentBlocks}
        loading={loading}
        saving={saving}
        handleDeleteBlock={handleDeleteBlock}
        onClose={() => setIsBlockModalOpen(false)}
      />
    </div>
  );
};

export default EditorPageBuilder;
