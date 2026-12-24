import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

const BlockEditorPanel = ({
  isOpen,
  panelPos,
  onDragStart,
  panelTab,
  setPanelTab,
  currentBlock,
  currentRow,
  currentLang,
  resolveText,
  handleBlockConfigChange,
  handleBlockTextChange,
  handleBlockStyleChange,
  moveRow,
  moveBlock,
  sortedRows,
  sortedCurrentBlocks,
  loading,
  saving,
  handleDeleteBlock,
  onClose,
}) => {
  const { t } = useTranslation("pageBuilderAdmin");
  const [iconTarget, setIconTarget] = React.useState("header");
  const iconGroups = useMemo(
    () => [
      { label: t("iconGroup.tet"), icons: ["🧧", "🧨", "🏮", "🥮"] },
      { label: t("iconGroup.festival"), icons: ["🎉", "🎊", "🎈", "🎁", "✨", "🎆", "🥳"] },
      { label: t("iconGroup.christmas"), icons: ["🎄", "🎅", "🤶", "☃️", "❄️", "🔔"] },
      { label: t("iconGroup.halloween"), icons: ["🎃", "👻", "🕷️", "🦇"] },
      { label: t("iconGroup.valentine"), icons: ["❤️", "💐", "🌹"] },
      { label: t("iconGroup.birthday"), icons: ["🎂", "🎈", "🎁"] },
    ],
    [t]
  );

  const flashSaleTemplates = useMemo(
    () => [
      {
        name: t("templateName.tet1"),
        icon: "🧧",
        fallingIcon: "🧧",
        backgroundImage:
          "https://i.pinimg.com/1200x/8b/06/cc/8b06ccf2f9b59095d65d527cf4440427.jpg",
        headerGradientFrom: "#b91c1c",
        headerGradientTo: "#f97316",
        headerTextColor: "#fff7ed",
        accentColor: "#dc2626",
      },
      {
        name: t("templateName.tet2"),
        icon: "🧨",
        fallingIcon: "🧨",
        backgroundImage:
          "https://treobangron.com.vn/wp-content/uploads/2022/09/background-tet-2023-2-2.jpg",
        headerGradientFrom: "#f97316",
        headerGradientTo: "#ef4444",
        headerTextColor: "#ffffff",
        accentColor: "#f97316",
      },
      {
        name: t("templateName.tet3"),
        icon: "🏮",
        fallingIcon: "🏮",
        backgroundImage:
          "https://i.pinimg.com/1200x/c2/15/67/c215671eb67c928a4caa610e15e778c7.jpg",
        headerGradientFrom: "#991b1b",
        headerGradientTo: "#f97316",
        headerTextColor: "#fff7ed",
        accentColor: "#e11d48",
      },
      {
        name: t("templateName.noel1"),
        icon: "🎄",
        fallingIcon: "❄️",
        backgroundImage:
          "https://images.viblo.asia/fd19a432-84aa-4e3f-ba1b-07511322a922.jpg",
        headerGradientFrom: "#0ea5e9",
        headerGradientTo: "#22d3ee",
        headerTextColor: "#f8fafc",
        accentColor: "#0ea5e9",
      },
      {
        name: t("templateName.noel2"),
        icon: "🎅",
        fallingIcon: "❄️",
        backgroundImage:
          "https://i.pinimg.com/736x/c8/db/41/c8db41b83d84139bcfd8e59ad80045f9.jpg",
        headerGradientFrom: "#dc2626",
        headerGradientTo: "#16a34a",
        headerTextColor: "#ffffff",
        accentColor: "#dc2626",
      },
      {
        name: t("templateName.noel3"),
        icon: "❄️",
        fallingIcon: "❄️",
        backgroundImage:
          "https://i.pinimg.com/736x/48/20/4f/48204fecc9fb747890118077f94816ed.jpg",
        headerGradientFrom: "#0ea5e9",
        headerGradientTo: "#1e3a8a",
        headerTextColor: "#e0f2fe",
        accentColor: "#0ea5e9",
      },
    ],
    [t]
  );

  React.useEffect(() => {
    setIconTarget("header");
  }, [currentBlock?.id]);

  if (!isOpen || !currentBlock || !currentRow) return null;

  const isFlashSale = currentBlock.type === "flash_sale";
  const locked = isFlashSale ? false : currentBlock.locked;
  const canEditColors = isFlashSale
    ? true
    : currentBlock.editable?.colors !== false;
  const canEditBg = isFlashSale
    ? true
    : currentBlock.editable?.backgroundImage !== false;

  return (
    <div
      className="fixed z-40 w-[380px] max-h-[80vh] bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden transition-colors duration-200"
      style={{ left: panelPos.x, top: panelPos.y }}
    >
      <div
        className="flex items-center justify-between px-3 py-2 bg-gray-100 dark:bg-gray-800 cursor-move select-none border-b border-gray-200 dark:border-gray-700"
        onMouseDown={onDragStart}
      >
        <div className="space-y-0.5">
          <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-300">
            {t("block")}
          </p>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {currentBlock.type}
            {locked && (
              <span className="text-red-500 dark:text-red-400 text-xs">
                ({t("locked")})
              </span>
            )}
          </div>
        </div>
        <button
          className="p-1.5 rounded-full bg-white/90 dark:bg-gray-700/70 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:shadow-sm transition"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 pt-2 pb-1 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        {[
          { key: "content", label: t("tab.content") },
          { key: "style", label: t("tab.style") },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setPanelTab(tab.key)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition ${
              panelTab === tab.key
                ? "bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-gray-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3 overflow-auto max-h-[65vh] bg-white dark:bg-gray-900">
        {panelTab === "content" &&
          (isFlashSale ? (
            null
          ) : (
            <>
              <FieldInput
                label={t("label.backgroundImage")}
                value={currentBlock.config?.backgroundImage || ""}
                disabled={locked}
                onChange={(v) => handleBlockConfigChange("backgroundImage", v)}
              />
              <FieldInput
                label={t("label.link")}
                value={currentBlock.config?.link || ""}
                disabled={locked || currentBlock.editable?.link === false}
                onChange={(v) => handleBlockConfigChange("link", v)}
              />
              <FieldInput
                label={`${t("label.title")} (${currentLang})`}
                value={resolveText(currentBlock, "title")}
                disabled={locked || currentBlock.editable?.text === false}
                onChange={(v) => handleBlockTextChange("title", v)}
              />
              <FieldTextarea
                label={`${t("label.description")} (${currentLang})`}
                value={resolveText(currentBlock, "description")}
                disabled={locked || currentBlock.editable?.text === false}
                onChange={(v) => handleBlockTextChange("description", v)}
              />
              <FieldInput
                label={`${t("label.buttonText")} (${currentLang})`}
                value={resolveText(currentBlock, "buttonText")}
                disabled={locked || currentBlock.editable?.text === false}
                onChange={(v) => handleBlockTextChange("buttonText", v)}
              />
            </>
          ))}

        {panelTab === "style" &&
          (isFlashSale ? (
            <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <p className="text-[11px] text-gray-500 uppercase tracking-wide">
                {t("label.flashSale")}
              </p>
              <TemplatePicker
                t={t}
                templates={flashSaleTemplates}
                disabled={locked}
                currentConfig={currentBlock.config}
                onApply={(tpl) => {
                  handleBlockConfigChange("backgroundImage", tpl.backgroundImage || "");
                  handleBlockConfigChange("icon", tpl.icon || "🧧");
                  handleBlockConfigChange("fallingIcon", tpl.fallingIcon || "🧧");
                  handleBlockStyleChange("headerGradientFrom", tpl.headerGradientFrom);
                  handleBlockStyleChange("headerGradientTo", tpl.headerGradientTo);
                  handleBlockStyleChange("headerTextColor", tpl.headerTextColor);
                  handleBlockStyleChange("accentColor", tpl.accentColor);
                }}
              />
              <FieldInput
                label={t("label.backgroundImage")}
                value={currentBlock.config?.backgroundImage || ""}
                disabled={locked || !canEditBg}
                onChange={(v) => handleBlockConfigChange("backgroundImage", v)}
              />
              <FieldColor
                label={t("label.headerGradientFrom")}
                value={currentBlock.style?.headerGradientFrom || "#f97316"}
                disabled={locked || !canEditColors}
                onChange={(v) =>
                  handleBlockStyleChange("headerGradientFrom", v)
                }
              />
              <FieldColor
                label={t("label.headerGradientTo")}
                value={currentBlock.style?.headerGradientTo || "#ef4444"}
                disabled={locked || !canEditColors}
                onChange={(v) => handleBlockStyleChange("headerGradientTo", v)}
              />
              <FieldColor
                label={t("label.headerText")}
                value={currentBlock.style?.headerTextColor || "#ffffff"}
                disabled={locked || !canEditColors}
                onChange={(v) => handleBlockStyleChange("headerTextColor", v)}
              />
              <FieldColor
                label={t("label.accentColor")}
                value={currentBlock.style?.accentColor || "#ef4444"}
                disabled={locked || !canEditColors}
                onChange={(v) => handleBlockStyleChange("accentColor", v)}
              />
              <div className="flex items-center gap-2 text-[11px] text-gray-600 dark:text-gray-300">
                <span>{t("label.pickIconFor")}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={`px-2 py-1 rounded border text-xs ${
                      iconTarget === "header"
                        ? "border-slate-900 bg-slate-100 dark:bg-gray-700 dark:border-slate-300"
                        : "border-gray-300 dark:border-gray-700 hover:border-slate-400 dark:hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-gray-800"
                    } ${locked ? "opacity-60 cursor-not-allowed" : ""}`}
                    disabled={locked}
                    onClick={() => !locked && setIconTarget("header")}
                  >
                    {t("icon.header")}
                  </button>
                  <button
                    type="button"
                    className={`px-2 py-1 rounded border text-xs ${
                      iconTarget === "falling"
                        ? "border-slate-900 bg-slate-100 dark:bg-gray-700 dark:border-slate-300"
                        : "border-gray-300 dark:border-gray-700 hover:border-slate-400 dark:hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-gray-800"
                    } ${locked ? "opacity-60 cursor-not-allowed" : ""}`}
                    disabled={locked}
                    onClick={() => !locked && setIconTarget("falling")}
                  >
                    {t("icon.falling")}
                  </button>
                </div>
              </div>
              <SelectIcon
                label={
                  iconTarget === "header"
                    ? t("label.iconForHeader")
                    : t("label.iconForFalling")
                }
                iconGroups={iconGroups}
                value={
                  iconTarget === "header"
                    ? currentBlock.config?.icon || "🧧"
                    : currentBlock.config?.fallingIcon || "🧧"
                }
                disabled={locked}
                onChange={(v) =>
                  iconTarget === "header"
                    ? handleBlockConfigChange("icon", v)
                    : handleBlockConfigChange("fallingIcon", v)
                }
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <FieldColor
                  label={t("label.titleColor")}
                  value={currentBlock.style?.titleColor || "#000000"}
                  disabled={locked || !canEditColors}
                  onChange={(v) => handleBlockStyleChange("titleColor", v)}
                />
                <FieldColor
                  label={t("label.descriptionColor")}
                  value={currentBlock.style?.descriptionColor || "#000000"}
                  disabled={locked || !canEditColors}
                  onChange={(v) =>
                    handleBlockStyleChange("descriptionColor", v)
                  }
                />
                <FieldColor
                  label={t("label.buttonBg")}
                  value={currentBlock.style?.buttonBgColor || "#2563eb"}
                  disabled={locked || !canEditColors}
                  onChange={(v) => handleBlockStyleChange("buttonBgColor", v)}
                />
                <FieldColor
                  label={t("label.buttonTextColor")}
                  value={currentBlock.style?.buttonTextColor || "#ffffff"}
                  disabled={locked || !canEditColors}
                  onChange={(v) => handleBlockStyleChange("buttonTextColor", v)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-gray-500 dark:text-gray-300">
                  {t("label.align")}
                </label>
                <select
                  className="w-full rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-2 py-1 text-sm"
                  disabled={locked}
                  value={currentBlock.style?.align || "center"}
                  onChange={(e) =>
                    handleBlockStyleChange("align", e.target.value)
                  }
                >
                  <option value="left">{t("align.left")}</option>
                  <option value="center">{t("align.center")}</option>
                  <option value="right">{t("align.right")}</option>
                </select>
              </div>

              {currentBlock.type === "card_section" && (
                <div className="space-y-1">
                  <label className="text-[11px] text-gray-500 dark:text-gray-300">
                    {t("label.diagonalPosition")}
                  </label>
                  <select
                    className="w-full rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-2 py-1 text-sm"
                    disabled={locked}
                    value={currentBlock.config?.position || "start"}
                    onChange={(e) =>
                      handleBlockConfigChange("position", e.target.value)
                    }
                  >
                    <option value="start">{t("position.start")}</option>
                    <option value="middle">{t("position.middle")}</option>
                    <option value="end">{t("position.end")}</option>
                  </select>
                </div>
              )}
            </>
          ))}

        <div className="space-y-2">
          <p className="text-[11px] text-gray-600 uppercase tracking-wide">
            {t("move.title")}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-100 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-700 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveRow(currentRow.id, -1)}
              disabled={
                sortedRows.findIndex((r) => r.id === currentRow.id) === 0 ||
                saving ||
                loading
              }
            >
              {t("move.rowUp")}
            </button>
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-100 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-700 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveRow(currentRow.id, 1)}
              disabled={
                sortedRows.findIndex((r) => r.id === currentRow.id) ===
                  sortedRows.length - 1 ||
                saving ||
                loading
              }
            >
              {t("move.rowDown")}
            </button>
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-100 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-700 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveBlock(currentRow.id, currentBlock.id, -1)}
              disabled={
                sortedCurrentBlocks.findIndex(
                  (b) => b.id === currentBlock.id
                ) === 0 ||
                locked ||
                saving ||
                loading
              }
            >
              {t("move.blockLeft")}
            </button>
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-100 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-700 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveBlock(currentRow.id, currentBlock.id, 1)}
              disabled={
                sortedCurrentBlocks.findIndex(
                  (b) => b.id === currentBlock.id
                ) ===
                  sortedCurrentBlocks.length - 1 ||
                locked ||
                saving ||
                loading
              }
            >
              {t("move.blockRight")}
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="text-[11px] text-gray-500 dark:text-gray-300">
          {t("hint.dragTitle")}
        </div>
        <div className="flex gap-2">
          <button
            className="px-3.5 py-1.5 text-sm font-semibold border border-slate-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-100 shadow-sm hover:bg-slate-50 dark:hover:bg-gray-700 hover:-translate-y-0.5 hover:shadow-md transition"
            onClick={onClose}
          >
            {t("action.close")}
          </button>
          {!locked && (
            <button
              className="px-3.5 py-1.5 text-sm font-semibold border border-red-500 text-red-600 dark:text-red-400 rounded-lg bg-red-50 dark:bg-red-900/40 shadow-sm hover:bg-red-100 dark:hover:bg-red-800/60 hover:-translate-y-0.5 hover:shadow-md transition"
              onClick={() => handleDeleteBlock(currentRow.id, currentBlock.id)}
            >
              {t("action.delete")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const FieldInput = ({ label, value, disabled, onChange }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500 dark:text-gray-300">
      {label}
    </label>
    <input
      type="text"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-2 py-1 text-sm"
    />
  </div>
);

const FieldTextarea = ({ label, value, disabled, onChange }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500 dark:text-gray-300">
      {label}
    </label>
    <textarea
      rows={2}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-2 py-1 text-sm"
    />
  </div>
);

const FieldColor = ({ label, value, disabled, onChange }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500 dark:text-gray-300">
      {label}
    </label>
    <input
      type="color"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-9 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
    />
  </div>
);

const SelectIcon = ({ label, value, disabled, onChange, iconGroups }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500 dark:text-gray-300">
      {label}
    </label>
    <div className="space-y-2">
      {iconGroups.map((group) => (
        <div key={group.label} className="space-y-1">
          <p className="text-[10px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {group.label}
          </p>
          <div className="grid grid-cols-6 gap-2">
            {group.icons.map((ico) => {
              const selected = value === ico;
              return (
                <button
                  key={ico}
                  type="button"
                  disabled={disabled}
                  onClick={() => !disabled && onChange(ico)}
                  className={`h-10 flex items-center justify-center rounded-lg border text-lg transition ${
                    selected
                      ? "border-slate-900 bg-slate-100"
                      : "border-gray-200 dark:border-gray-700 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-gray-800"
                  } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  {ico}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const TemplatePicker = ({ templates, disabled, onApply, currentConfig, t }) => (
  <div className="space-y-2">
    <p className="text-[10px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
      {t("template.quick")}
    </p>
    <div className="grid grid-cols-2 gap-2">
      {templates.map((tpl) => {
        const active =
          currentConfig?.backgroundImage === tpl.backgroundImage &&
          currentConfig?.icon === tpl.icon &&
          currentConfig?.fallingIcon === tpl.fallingIcon;
        return (
          <button
            key={tpl.name}
            type="button"
            disabled={disabled}
            onClick={() => !disabled && onApply(tpl)}
            className={`text-left rounded-lg border overflow-hidden transition h-24 relative ${
              disabled
                ? "opacity-60 cursor-not-allowed"
                : active
                ? "border-slate-900 ring-1 ring-slate-900"
                : "border-gray-200 dark:border-gray-700 hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-gray-800"
            }`}
            style={
              tpl.backgroundImage
                ? {
                    backgroundImage: `url(${tpl.backgroundImage})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          >
            <div className="absolute inset-0 bg-black/25" aria-hidden />
              <div className="absolute inset-0 flex items-center justify-between px-3 py-2 text-white drop-shadow">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{tpl.icon}</span>
                  <p className="text-sm font-semibold">{tpl.name}</p>
                </div>
              {active && (
                <span className="text-[11px] bg-white/80 text-slate-800 px-2 py-0.5 rounded">
                  {t("template.active")}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

export default BlockEditorPanel;
