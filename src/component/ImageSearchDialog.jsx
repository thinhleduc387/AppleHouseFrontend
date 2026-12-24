import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { FaTimes, FaHistory } from "react-icons/fa";
import { MdImageSearch } from "react-icons/md";

const HISTORY_KEY = "image-search-history";
const MAX_HISTORY_ITEMS = 10;

const defaultHistory = [];
const sanitizeHistoryItem = (item = {}) => ({
  id: item.id,
  src: item.src,
  label: item.label,
  type: item.type,
  searchedAt: item.searchedAt,
});

const ImageSearchDialog = ({ isOpen, onClose, onSearch }) => {
  const fileInputRef = useRef(null);
  const [linkInput, setLinkInput] = useState("");
  const [currentPreview, setCurrentPreview] = useState(null);
  const [history, setHistory] = useState(defaultHistory);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(HISTORY_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch {
      setHistory(defaultHistory);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [isOpen, onClose]);

  const persistHistory = useCallback((nextItem) => {
    if (!nextItem?.src) return;
    const sanitizedNext = sanitizeHistoryItem(nextItem);
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.src !== sanitizedNext.src);
      const updated = [sanitizedNext, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setCurrentPreview({
        id: Date.now(),
        src: reader.result,
        label: file.name,
        type: "upload",
        file,
        searchedAt: new Date().toISOString(),
      });
      setLinkInput("");
    };
    reader.readAsDataURL(file);
  };

  const handleLinkChange = (event) => {
    const value = event.target.value.trim();
    setLinkInput(event.target.value);
    if (value) {
      setCurrentPreview({
        id: Date.now(),
        src: value,
        label: value,
        type: "url",
        searchedAt: new Date().toISOString(),
      });
    } else {
      setCurrentPreview(null);
    }
  };

  const handleHistorySelect = (item) => {
    setCurrentPreview(item);
    if (item.type === "url") {
      setLinkInput(item.label || "");
    } else {
      setLinkInput("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleClear = () => {
    setLinkInput("");
    setCurrentPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSearchClick = async () => {
    if (!currentPreview?.src) return;
    setIsSubmitting(true);
    const entry = {
      ...currentPreview,
      id: Date.now(),
      searchedAt: new Date().toISOString(),
    };
    persistHistory(entry);
    try {
      if (typeof onSearch === "function") {
        await onSearch(entry);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(HISTORY_KEY);
    }
  };

  const previewContent = useMemo(() => {
    if (!currentPreview?.src) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 gap-3">
          <MdImageSearch className="h-12 w-12 text-gray-400" />
          <p className="text-sm">
            Upload or paste a link to preview the image.
          </p>
        </div>
      );
    }
    return (
      <img
        src={currentPreview.src}
        alt={currentPreview.label || "Image preview"}
        className="h-full w-full object-contain rounded-xl"
        onError={(event) => {
          event.currentTarget.src =
            "https://via.placeholder.com/300x200?text=Preview+not+available";
        }}
      />
    );
  }, [currentPreview]);

  if (!isOpen) return null;

  const dialog = (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-4 sm:p-6 shadow-2xl dark:bg-gray-900 dark:text-gray-100"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b pb-4 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Search by image
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Upload an image or paste a link and we will try to find similar
              products.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800"
            aria-label="Close dialog"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_minmax(0,1fr)]">
          <section className="space-y-5 rounded-2xl border border-gray-100 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Paste image URL
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="url"
                  placeholder="https://example.com/product.jpg"
                  value={linkInput}
                  onChange={handleLinkChange}
                  className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-400"
                />
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Or upload an image
              </label>
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-4 text-center dark:border-gray-600 dark:bg-gray-900">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="image-search-input"
                />
                <label
                  htmlFor="image-search-input"
                  className="flex cursor-pointer flex-col items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
                >
                  <MdImageSearch className="h-8 w-8 text-blue-500" />
                  <span className="font-medium">
                    Click to select or drag file here
                  </span>
                  <span className="text-xs text-gray-400">
                    PNG, JPG up to 10MB
                  </span>
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSearchClick}
              disabled={!currentPreview?.src || isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              <MdImageSearch className="h-5 w-5" />
              {isSubmitting ? "Searching..." : "Search with this image"}
            </button>
          </section>

          <section className="space-y-5">
            <div className="h-64 overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 dark:border-gray-700 dark:bg-gray-800">
              <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                Preview
              </p>
              <div className="h-full rounded-xl bg-gray-100 dark:bg-gray-900">
                {previewContent}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                  <FaHistory className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  Recent history
                </div>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs font-medium text-gray-500 underline-offset-2 transition hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
                >
                  Clear all
                </button>
              </div>

              {history.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No recent image searches yet.
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                  {history.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleHistorySelect(item)}
                      className="group relative h-16 overflow-hidden rounded-xl border border-transparent bg-gray-50 transition hover:border-blue-500 hover:bg-white dark:bg-gray-900"
                    >
                      <img
                        src={item.src}
                        alt={item.label || "history"}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-xs font-semibold text-white group-hover:flex">
                        Use
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return dialog;
  return createPortal(dialog, document.body);
};

export default ImageSearchDialog;
