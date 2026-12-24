import { useState, useCallback, useRef, useEffect, memo } from "react";
import { FaSearch } from "react-icons/fa";
import debounce from "lodash.debounce";
import { suggestionSearchProduct } from "../config/api";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { FaMicrophone } from "react-icons/fa";
import VoiceSearchDialog from "./VoiceSearchDialog";

const Search = ({ className = "" }) => {
  const [textSearch, setTextSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const { t } = useTranslation("header");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
  };

  // Hàm debounce để tìm kiếm
  const debouncedSearch = useCallback(
    debounce(async (term) => {
      if (!term.trim()) {
        setSuggestions([]);
        return;
      }
      try {
        const response = await suggestionSearchProduct(term);
        if (response && response.status === 200) {
          const filteredSuggestions = response.metadata;
          setSuggestions(filteredSuggestions);
        } else {
          setSuggestions([]);
          toast.error(t("errorFetchingSuggestions"));
        }
      } catch (error) {
        setSuggestions([]);
        if (
          error.response?.status === 401 &&
          error.response?.data?.message?.includes("Unauthorized")
        ) {
          toast.error(t("sessionExpired"));
        } else {
          toast.error(
            error.response?.data?.message || t("errorFetchingSuggestions")
          );
        }
      }
    }, 300),
    [t]
  );

  const handleChange = (e) => {
    const value = e.target.value;
    setTextSearch(value);

    if (!value.trim()) {
      setShowDropdown(false);
      setSuggestions([]);
      return;
    }

    setShowDropdown(true);
    debouncedSearch(value);
  };

  const handleFocus = () => {
    if (textSearch.trim()) {
      setShowDropdown(true);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    setTextSearch(suggestion.name);
    setShowDropdown(false);
    navigate(`/tim-kiem?s=${suggestion.name}`);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && textSearch) {
      setShowDropdown(false);
      navigate(`/tim-kiem?s=${textSearch}`);
    }
  };

  const handleVoiceResult = (transcript) => {
    if (!transcript) {
      toast.warn("Không nhận diện được giọng nói");
      return;
    }
    setTextSearch(transcript);
    navigate(`/tim-kiem?s=${encodeURIComponent(transcript)}`);
  };

  return (
    <form
      className={`flex w-full flex-1 items-center ${className}`}
      onSubmit={handleSearch}
    >
      <div className="flex w-full items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <FaSearch className="absolute left-3 top-2.5 text-gray-500 dark:text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={textSearch}
            onChange={handleChange}
            placeholder={t("Enter the name of product you want to find")}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            className="w-full pl-10 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-400 transition-colors duration-300"
          />
          {showDropdown && textSearch.trim() && (
            <div
              ref={dropdownRef}
              className="absolute left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg dark:shadow-gray-700 z-10"
              id="suggest"
            >
              <ul className="py-2 text-sm text-gray-700 dark:text-gray-100">
                {suggestions.length > 0 ? (
                  suggestions.map((suggestion, index) => (
                    <li
                      key={index}
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors duration-300"
                      onClick={() => handleSelectSuggestion(suggestion)}
                    >
                      <Link
                        to={`/tim-kiem?s=${suggestion.name}`}
                        className="block cursor-pointer text-gray-700 dark:text-gray-100"
                      >
                        {suggestion.name}
                      </Link>
                    </li>
                  ))
                ) : textSearch.trim() ? (
                  <li className="px-4 py-2 text-gray-500 dark:text-gray-400">
                    {t("noResults")}
                  </li>
                ) : null}
              </ul>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsVoiceOpen(true)}
          className="flex items-center justify-center w-10 h-10 rounded-md border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title="Tìm kiếm bằng giọng nói"
        >
          <FaMicrophone />
        </button>
      </div>
      <VoiceSearchDialog
        open={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onResult={handleVoiceResult}
      />
    </form>
  );
};

export default memo(Search);
