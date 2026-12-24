import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const ImageSlider = ({ images, selectedImage, onImageSelect }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imagesPerView, setImagesPerView] = useState(4);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setImagesPerView(3);
      } else {
        setImagesPerView(4);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!images.length) return;
    const maxStartIndex = Math.max(0, images.length - imagesPerView);
    if (currentIndex > maxStartIndex) {
      setCurrentIndex(maxStartIndex);
    }
  }, [currentIndex, images.length, imagesPerView]);

  const handleNext = () => {
    if (currentIndex + imagesPerView < images.length) {
      setCurrentIndex(currentIndex + imagesPerView);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(Math.max(0, currentIndex - imagesPerView));
    }
  };

  const visibleImages = images.slice(currentIndex, currentIndex + imagesPerView);

  return (
    <div className="w-full px-2 sm:px-4">
      <div className="relative flex items-center justify-center gap-2">
        {/* Previous Button */}
        {currentIndex > 0 && (
          <button
            onClick={handlePrev}
            className="absolute left-0 z-10 flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 bg-white dark:bg-gray-700 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 hover:scale-110"
            aria-label="Previous images"
          >
            <FaChevronLeft className="text-gray-600 dark:text-gray-300" size={12} />
          </button>
        )}

        {/* Image Thumbnails */}
        <div className="flex gap-2 sm:gap-3 mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
            {visibleImages.map((src, index) => {
              const actualIndex = currentIndex + index;
              return (
                <motion.div
                  key={actualIndex}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                  className={`w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg p-2 cursor-pointer transition-all duration-300 ${
                    selectedImage === src
                      ? "shadow-[0_4px_15px_-3px_rgba(6,81,237,0.8)] border-2 border-blue-500 dark:border-blue-400 scale-110 bg-blue-50 dark:bg-blue-900/30"
                      : "shadow-[0_2px_10px_-3px_rgba(6,81,237,0.3)] hover:shadow-[0_4px_12px_-3px_rgba(6,81,237,0.6)] hover:scale-105 bg-white dark:bg-gray-700"
                  }`}
                  onClick={() => onImageSelect(src)}
                >
                  <img
                    src={src}
                    alt={`Product thumbnail ${actualIndex + 1}`}
                    className="w-full h-full object-contain"
                    loading="eager"
                    style={{ imageRendering: "crisp-edges" }}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Next Button */}
        {currentIndex + imagesPerView < images.length && (
          <button
            onClick={handleNext}
            className="absolute right-0 z-10 flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 bg-white dark:bg-gray-700 rounded-full shadow-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200 hover:scale-110"
            aria-label="Next images"
          >
            <FaChevronRight className="text-gray-600 dark:text-gray-300" size={12} />
          </button>
        )}
      </div>

      {/* Dots Indicator */}
      {images.length > imagesPerView && (
        <div className="flex justify-center gap-1.5 mt-4">
          {Array.from({ length: Math.ceil(images.length / imagesPerView) }).map(
            (_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * imagesPerView)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  Math.floor(currentIndex / imagesPerView) === index
                    ? "w-6 bg-blue-500 dark:bg-blue-400"
                    : "w-1.5 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            )
          )}
        </div>
      )}
    </div>
  );
};

export default ImageSlider;
