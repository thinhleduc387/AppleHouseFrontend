import React from "react";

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
  const festivalIcons = [
    "🧧",
    "🎉",
    "🎊",
    "🎈",
    "🎁",
    "✨",
    "🎆",
    "🥳",
    "🎄",
    "🎅",
    "🤶",
    "☃️",
    "❄️",
    "🔔",
    "🎃",
    "👻",
    "🕷️",
    "🦇",
    "❤️",
    "💐",
    "🌹",
    "🐰",
    "🥚",
    "🧨",
    "🏮",
    "🥮",
    "🎂",
    "🪔",
  ];

  const isFlashSale = currentBlock?.type === "flash_sale";
  const locked = isFlashSale ? false : currentBlock?.locked;

  if (!isOpen || !currentBlock || !currentRow) return null;

  return (
    <div
      className="fixed z-40 w-[380px] max-h-[80vh] bg-white text-gray-800 border border-gray-300 rounded-xl shadow-2xl overflow-hidden"
      style={{ left: panelPos.x, top: panelPos.y }}
    >
      <div
        className="flex items-center justify-between px-3 py-2 bg-gray-100 cursor-move select-none border-b border-gray-200"
        onMouseDown={onDragStart}
      >
        <div className="space-y-0.5">
          <p className="text-[11px] uppercase tracking-wide text-gray-500">Block</p>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {currentBlock.type}
            {locked && <span className="text-red-500 text-xs">(locked)</span>}
          </div>
        </div>
        <button
          className="p-1.5 rounded-full bg-white/90 border border-gray-200 text-gray-600 hover:text-gray-900 hover:shadow-sm transition"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 pt-2 pb-1 bg-white border-b border-gray-200">
        {[
          { key: "content", label: "Nội dung" },
          { key: "style", label: "Style" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setPanelTab(tab.key)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition ${
              panelTab === tab.key
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3 overflow-auto max-h-[65vh]">
        {panelTab === "content" && (
          isFlashSale ? (
            <FieldInput
              label="Background Image"
              value={currentBlock.config?.backgroundImage || ""}
              disabled={locked || currentBlock.editable?.backgroundImage === false}
              onChange={(v) => handleBlockConfigChange("backgroundImage", v)}
            />
          ) : (
            <>
              <FieldInput
                label="Background Image"
                value={currentBlock.config?.backgroundImage || ""}
                disabled={locked}
                onChange={(v) => handleBlockConfigChange("backgroundImage", v)}
              />
              <FieldInput
                label="Link"
                value={currentBlock.config?.link || ""}
                disabled={locked || currentBlock.editable?.link === false}
                onChange={(v) => handleBlockConfigChange("link", v)}
              />
              <FieldInput
                label={`Title (${currentLang})`}
                value={resolveText(currentBlock, "title")}
                disabled={locked || currentBlock.editable?.text === false}
                onChange={(v) => handleBlockTextChange("title", v)}
              />
              <FieldTextarea
                label={`Description (${currentLang})`}
                value={resolveText(currentBlock, "description")}
                disabled={locked || currentBlock.editable?.text === false}
                onChange={(v) => handleBlockTextChange("description", v)}
              />
              <FieldInput
                label={`Button Text (${currentLang})`}
                value={resolveText(currentBlock, "buttonText")}
                disabled={locked || currentBlock.editable?.text === false}
                onChange={(v) => handleBlockTextChange("buttonText", v)}
              />
            </>
          )
        )}

        {panelTab === "style" && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <FieldColor
                label="Title Color"
                value={currentBlock.style?.titleColor || "#000000"}
                disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                onChange={(v) => handleBlockStyleChange("titleColor", v)}
              />
              <FieldColor
                label="Description Color"
                value={currentBlock.style?.descriptionColor || "#000000"}
                disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                onChange={(v) => handleBlockStyleChange("descriptionColor", v)}
              />
              <FieldColor
                label="Button BG"
                value={currentBlock.style?.buttonBgColor || "#2563eb"}
                disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                onChange={(v) => handleBlockStyleChange("buttonBgColor", v)}
              />
              <FieldColor
                label="Button Text"
                value={currentBlock.style?.buttonTextColor || "#ffffff"}
                disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                onChange={(v) => handleBlockStyleChange("buttonTextColor", v)}
              />
              <FieldColor
                label="Section BG"
                value={currentBlock.style?.sectionBgColor || "#ffffff"}
                disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                onChange={(v) => handleBlockStyleChange("sectionBgColor", v)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-gray-500">Align</label>
              <select
                className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
                disabled={currentBlock.locked}
                value={currentBlock.style?.align || "center"}
                onChange={(e) => handleBlockStyleChange("align", e.target.value)}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>

            {currentBlock.type === "card_section" && (
              <div className="space-y-1">
                <label className="text-[11px] text-gray-500">Diagonal Position</label>
                <select
                  className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
                  disabled={currentBlock.locked}
                  value={currentBlock.config?.position || "start"}
                  onChange={(e) => handleBlockConfigChange("position", e.target.value)}
                >
                  <option value="start">Start</option>
                  <option value="middle">Middle</option>
                  <option value="end">End</option>
                </select>
              </div>
            )}

            {currentBlock.type === "flash_sale" && (
              <div className="space-y-2 pt-2 border-t border-gray-200">
                <p className="text-[11px] text-gray-500 uppercase tracking-wide">Flash Sale</p>
                <FieldInput
                  label="Background Image"
                  value={currentBlock.config?.backgroundImage || ""}
                  disabled={currentBlock.locked || currentBlock.editable?.backgroundImage === false}
                  onChange={(v) => handleBlockConfigChange("backgroundImage", v)}
                />
                <FieldColor
                  label="Section BG"
                  value={currentBlock.style?.sectionBgColor || "#ffffff"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("sectionBgColor", v)}
                />
                <FieldColor
                  label="Header Gradient From"
                  value={currentBlock.style?.headerGradientFrom || "#f97316"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("headerGradientFrom", v)}
                />
                <FieldColor
                  label="Header Gradient To"
                  value={currentBlock.style?.headerGradientTo || "#ef4444"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("headerGradientTo", v)}
                />
                <FieldColor
                  label="Header Text"
                  value={currentBlock.style?.headerTextColor || "#ffffff"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("headerTextColor", v)}
                />
                <FieldColor
                  label="Title Gradient From"
                  value={currentBlock.style?.titleGradientFrom || "#ffffff"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("titleGradientFrom", v)}
                />
                <FieldColor
                  label="Title Gradient To"
                  value={currentBlock.style?.titleGradientTo || "#ffe4c4"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("titleGradientTo", v)}
                />
                <FieldColor
                  label="Accent Color"
                  value={currentBlock.style?.accentColor || "#ef4444"}
                  disabled={currentBlock.locked || currentBlock.editable?.colors === false}
                  onChange={(v) => handleBlockStyleChange("accentColor", v)}
                />
                <FieldInput
                  label="Header Icon"
                  value={currentBlock.config?.icon || "🧧"}
                  disabled={currentBlock.locked}
                  onChange={(v) => handleBlockConfigChange("icon", v)}
                />
                <div className="space-y-1">
                  <label className="text-[11px] text-gray-500">Chọn Header Icon</label>
                  <select
                    className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
                    disabled={currentBlock.locked}
                    value={currentBlock.config?.icon || "🧧"}
                    onChange={(e) => handleBlockConfigChange("icon", e.target.value)}
                  >
                    {festivalIcons.map((ico) => (
                      <option key={ico} value={ico}>
                        {ico}
                      </option>
                    ))}
                  </select>
                </div>
                <FieldInput
                  label="Falling Icon"
                  value={currentBlock.config?.fallingIcon || "🧧"}
                  disabled={currentBlock.locked}
                  onChange={(v) => handleBlockConfigChange("fallingIcon", v)}
                />
                <div className="space-y-1">
                  <label className="text-[11px] text-gray-500">Chọn Falling Icon</label>
                  <select
                    className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
                    disabled={currentBlock.locked}
                    value={currentBlock.config?.fallingIcon || "🧧"}
                    onChange={(e) => handleBlockConfigChange("fallingIcon", e.target.value)}
                  >
                    {festivalIcons.map((ico) => (
                      <option key={ico} value={ico}>
                        {ico}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

          </>
        )}

        <div className="space-y-2">
          <p className="text-[11px] text-gray-600 uppercase tracking-wide">Di chuyển</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveRow(currentRow.id, -1)}
              disabled={
                sortedRows.findIndex((r) => r.id === currentRow.id) === 0 || saving || loading
              }
            >
              Row ↑
            </button>
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveRow(currentRow.id, 1)}
              disabled={
                sortedRows.findIndex((r) => r.id === currentRow.id) === sortedRows.length - 1 ||
                saving ||
                loading
              }
            >
              Row ↓
            </button>
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveBlock(currentRow.id, currentBlock.id, -1)}
              disabled={
                sortedCurrentBlocks.findIndex((b) => b.id === currentBlock.id) === 0 ||
                currentBlock.locked ||
                saving ||
                loading
              }
            >
              Block ←
            </button>
            <button
              className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md transition disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
              onClick={() => moveBlock(currentRow.id, currentBlock.id, 1)}
              disabled={
                sortedCurrentBlocks.findIndex((b) => b.id === currentBlock.id) ===
                  sortedCurrentBlocks.length - 1 ||
                currentBlock.locked ||
                saving ||
                loading
              }
            >
              Block →
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-2 border-t border-gray-200 bg-white">
        <div className="text-[11px] text-gray-500">Nhấn kéo tiêu đề để di chuyển</div>
        <div className="flex gap-2">
          <button
            className="px-3.5 py-1.5 text-sm font-semibold border border-slate-200 rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md transition"
            onClick={onClose}
          >
            Đóng
          </button>
          {!currentBlock.locked && (
            <button
              className="px-3.5 py-1.5 text-sm font-semibold border border-red-500 text-red-600 rounded-lg bg-red-50 shadow-sm hover:bg-red-100 hover:-translate-y-0.5 hover:shadow-md transition"
              onClick={() => handleDeleteBlock(currentRow.id, currentBlock.id)}
            >
              Xóa
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const FieldInput = ({ label, value, disabled, onChange }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500">{label}</label>
    <input
      type="text"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
    />
  </div>
);

const FieldTextarea = ({ label, value, disabled, onChange }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500">{label}</label>
    <textarea
      rows={2}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-sm"
    />
  </div>
);

const FieldColor = ({ label, value, disabled, onChange }) => (
  <div className="space-y-1">
    <label className="text-[11px] text-gray-500">{label}</label>
    <input
      type="color"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-9 rounded border border-gray-300 bg-white"
    />
  </div>
);

export default BlockEditorPanel;
