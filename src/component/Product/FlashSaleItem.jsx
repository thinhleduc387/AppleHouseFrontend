import { formatVND } from "../../utils";

const FlashSaleItem = ({ product, isUpcoming, accentColor = "#ef4444" }) => {
  if (!product) {
    return (
      <div className="p-6 text-center text-gray-500">
        Sản phẩm không khả dụng
      </div>
    );
  }

  const calculateDiscount = () => {
    const { priceAfterDiscount, originalPrice } = product.product_price;
    const discount =
      ((originalPrice - priceAfterDiscount) / originalPrice) * 100;
    return Math.round(discount * 100) / 100;
  };

  return (
    <div
      className="rounded-lg border bg-white p-2 shadow-lg relative"
      style={{ borderColor: `${accentColor}55` }}
    >
      <div
        className="h-56 flex flex-col items-center justify-center border rounded-md p-2 bg-white"
        style={{ borderColor: `${accentColor}aa` }}
      >
        <img className="max-h-40" src={product.product_thumb} />
        <h3 className="text-lg font-bold text-gray-800 uppercase tracking-wide mt-2">
          {product?.product_name || ""}
        </h3>
      </div>
      <div className="pt-4 flex-grow">
        <div className="mt-4 flex items-center justify-center">
          <div
            className="flex items-center justify-center text-white w-full px-4 rounded-full"
            style={{ backgroundColor: accentColor }}
          >
            <span className="mr-2">🔥</span>
            <span className="font-medium">
              Đã bán {product.totalAppliedQuantity}/{product.totalQuantityLimit}{" "}
              suất
            </span>
          </div>
        </div>

        <div className="mt-4 relative min-h-[72px] col-span-2 flex flex-col items-center">
          <p
            className={`font-bold ${
              product.product_price.originalPrice !==
              product.product_price.priceAfterDiscount
                ? "text-lg text-red-600"
                : "text-2xl text-gray-900"
            }`}
          >
            {formatVND(product.product_price.priceAfterDiscount)}
          </p>

          {product.product_price.originalPrice !==
            product.product_price.priceAfterDiscount && (
            <div className="absolute top-7 mt-1 text-sm text-gray-500 flex items-center gap-2">
              <span className="line-through">
                {formatVND(product.product_price.originalPrice)}
              </span>
              <span className="font-medium text-[#c0792c] bg-[#fce68b] px-1 rounded">
                {calculateDiscount()}%
              </span>
            </div>
          )}

          <button
            type="button"
            className="mt-8 inline-flex items-center justify-center rounded-full px-3 py-1 text-xs sm:text-sm leading-none text-white whitespace-nowrap"
            style={{ backgroundColor: accentColor }}
          >
            {isUpcoming ? "Sắp diễn ra" : "Đang diễn ra"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlashSaleItem;
