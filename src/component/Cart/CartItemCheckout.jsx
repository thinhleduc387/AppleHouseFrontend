import { useEffect, useState } from "react";

const CartItemCheckout = ({ cartItem }) => {
  const product = {
    skuId: cartItem.skuId,
    spuId: cartItem.spuId,
    name: cartItem.name,
    imageUrl: cartItem.thumb,
    price: cartItem.priceAfterDiscount,
    discountPrice: cartItem.originalPrice,
    loyalPoint: cartItem.loyalPoint,
    quantity: cartItem.quantity,
  };

  const [quantity, setQuantity] = useState(product.quantity);

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-4 bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="md:col-span-2 flex items-start gap-3 sm:gap-4 min-w-0">
        <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-gray-50 dark:bg-gray-900 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
          <img
            src={product.imageUrl}
            className="w-full h-full object-contain"
            alt={product.name}
          />
        </div>

        <div className="flex flex-col justify-between min-w-0 flex-1">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800 dark:text-gray-100 break-words">
            {product.name}
          </h3>
        </div>
      </div>

      <div className="md:col-span-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6 w-full md:w-auto md:ml-auto">
        <div className="flex flex-col items-start md:items-end">
          <span className="text-sm sm:text-base font-bold text-red-500 dark:text-red-400">
            {product.price.toLocaleString("vi-VN", {
              style: "currency",
              currency: "VND",
            })}
          </span>

          {product?.discountPrice && (
            <span className="text-xs text-gray-500 dark:text-gray-400 line-through">
              {product.discountPrice.toLocaleString("vi-VN", {
                style: "currency",
                currency: "VND",
              })}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <span className="text-sm sm:text-base font-semibold text-gray-800 dark:text-gray-100 w-6 text-center">
              x{quantity}
            </span>
          </div>
          {/* Nút xóa */}
        </div>
      </div>
    </div>
  );
};

export default CartItemCheckout;
