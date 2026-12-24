import { useState, memo } from "react";
import { useNavigate } from "react-router-dom";
import { MdImageSearch } from "react-icons/md";
import { toast } from "react-toastify";
import ImageSearchDialog from "./ImageSearchDialog";
import { ROUTERS } from "../utils/router";

const ImageSearchTrigger = ({ className = "" }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();

  const handleImageSearchSubmit = (entry) => {
    if (!entry?.src) {
      toast.error("Vui lòng chọn hình ảnh hợp lệ.");
      return;
    }

    setIsDialogOpen(false);
    navigate(ROUTERS.USER.SEARCH_BY_IMAGE, {
      state: { imageSearch: entry },
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md border border-gray-300 text-gray-600 transition hover:border-blue-500 hover:text-blue-600 dark:border-gray-600 dark:text-gray-200 dark:hover:border-blue-400 ${className}`}
        aria-label="Search by image"
      >
        <MdImageSearch className="h-5 w-5" />
      </button>
      <ImageSearchDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSearch={handleImageSearchSubmit}
      />
    </>
  );
};

export default memo(ImageSearchTrigger);
