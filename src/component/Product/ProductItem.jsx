import {
  AiOutlineEye,
  AiOutlineHeart,
  AiFillStar,
  AiOutlineShoppingCart,
  AiOutlineStar,
} from "react-icons/ai";
import { FaTruck, FaTag } from "react-icons/fa";
import React, { useState } from "react";
import { ROUTERS } from "../../utils/router";
import { formatVND } from "../../utils/format";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ProductItem = ({ product, isForShow }) => {
  console.log("🚀 ~ ProductItem ~ product:", product);
  const { t } = useTranslation("product");

  if (!product) {
    return (
      <div className="p-6 text-center text-gray-500 dark:text-gray-400">
        {t("productNotAvailable")}
      </div>
    );
  }

  const { id, imageSrc, link, name, productPrice, rating, tags } = product;

  const calculateDiscount = () => {
    const { priceAfterDiscount, originalPrice } = productPrice;
    const discount =
      ((originalPrice - priceAfterDiscount) / originalPrice) * 100;
    return Math.round(discount * 100) / 100;
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <AiFillStar
          key={`full-${i}`}
          className="text-yellow-400 h-3 w-3 sm:h-4 sm:w-4"
        />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <div key="half" className="relative h-4 w-4">
          <AiOutlineStar className="absolute text-yellow-400 h-3 w-3 sm:h-4 sm:w-4" />
          <div className="absolute overflow-hidden w-[50%]">
            <AiFillStar className="text-yellow-400 h-3 w-3 sm:h-4 sm:w-4" />
          </div>
        </div>
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <AiOutlineStar
          key={`empty-${i}`}
          className="text-gray-300 dark:text-gray-600 h-3 w-3 sm:h-4 sm:w-4"
        />
      );
    }

    return stars;
  };

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 sm:p-4 shadow-sm dark:shadow-gray-700 h-full flex flex-col transition-colors duration-300">
      <div className="h-44 sm:h-52 lg:h-56 w-full">
        <a href={ROUTERS.USER.PRODUCT_DETAIL(id)} className="cursor-default">
          <img
            className="mx-auto h-full w-full object-contain transition-transform duration-300 ease-in-out hover:scale-110"
            src={imageSrc}
            alt={name}
          />
        </a>
      </div>
      <div className="pt-4 sm:pt-6 flex flex-col flex-grow justify-around">
        <div className="text-center">
          <Link
            to={ROUTERS.USER.PRODUCT_DETAIL(id)}
            title={name}
            className="text-base sm:text-lg font-semibold leading-snug 
               text-gray-900 dark:text-gray-100 
               hover:underline cursor-pointer line-clamp-1"
          >
            {name}
          </Link>
        </div>

        <div className="flex items-center justify-center mt-2 space-x-1">
          {renderStars(rating)}
          <span className="ml-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            ({rating})
          </span>
        </div>
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1 mt-2">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 text-[10px] sm:text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className="relative mt-4 min-h-[40px] flex items-start justify-center">
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-gray-100">
            {formatVND(productPrice.priceAfterDiscount)}
          </p>

          {productPrice.originalPrice !== productPrice.priceAfterDiscount && (
            <div className="absolute top-7 mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              <span className="line-through">
                {formatVND(productPrice.originalPrice)}
              </span>
              <span className="ml-1 text-red-600 dark:text-red-400">
                -{calculateDiscount()}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(ProductItem);
