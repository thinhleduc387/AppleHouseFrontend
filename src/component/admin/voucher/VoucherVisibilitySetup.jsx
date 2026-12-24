import React, { useState, useEffect } from "react";
import { getAdminAllProduct } from "../../../config/api";
import { FaTrashAlt } from "react-icons/fa"; // Import biểu tượng thùng rác
import ProductSelectionModalForVoucher from "./ProductSelectionModalForVoucher";
import { useTranslation } from "react-i18next";

const VoucherVisibilitySetup = ({ voucherData, setVoucherData, type }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState(
    voucherData.product_ids || []
  );
  const [productDetails, setProductDetails] = useState([]);
  const { t } = useTranslation("voucher");

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (selectedProducts.length > 0) {
        try {
          const response = await getAdminAllProduct(selectedProducts);
          setProductDetails(response.metadata || []);
        } catch (error) {
          console.error("Error fetching product details:", error);
        }
      } else {
        setProductDetails([]);
      }
    };

    fetchProductDetails();
  }, [selectedProducts]);

  const handleVisibilityChange = (value) => {
    setVoucherData({ ...voucherData, isPublic: value });
  };

  const handleAddProducts = (selected) => {
    setSelectedProducts(selected);
    setVoucherData({ ...voucherData, product_ids: selected });
    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-y-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        {t("visibility.title")}
      </h2>

      <div className="flex flex-col md:flex-row md:items-center mb-8 gap-4">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4">
          {t("visibility.visibilityLabel")}
        </label>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex items-center gap-2">
            <input
              type="radio"
              id="public"
              name="visibility"
              className="w-5 h-5 text-mainColor focus:ring-mainColor border theme-border bg-white dark:bg-gray-900"
              checked={voucherData.isPublic}
              onChange={() => handleVisibilityChange(true)}
            />
            <label htmlFor="public" className="text-gray-700 dark:text-gray-200">
              {t("visibility.public")}
            </label>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="radio"
              id="private"
              name="visibility"
              className="w-5 h-5 text-mainColor focus:ring-mainColor border theme-border bg-white dark:bg-gray-900"
              checked={!voucherData.isPublic}
              onChange={() => handleVisibilityChange(false)}
            />
            <label htmlFor="private" className="text-gray-700 dark:text-gray-200">
              {t("visibility.private")}
            </label>
          </div>
        </div>
      </div>

      {!voucherData.isPublic && type !== "all" && (
        <p className="text-sm text-gray-500 dark:text-gray-300 mb-6">
          {t("visibility.privateNote")}
        </p>
      )}

      <div className="flex flex-col md:flex-row md:items-center mb-6 gap-4">
        <label className="font-bold text-gray-900 dark:text-gray-100 w-full md:w-1/4">
          {t("visibility.productLabel")}
        </label>
        {type === "all" ? (
          <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-200 font-semibold px-4 py-2 rounded-lg">
            {t("visibility.allProducts")}
          </div>
        ) : (
          <button
            className={`flex items-center gap-2 border px-4 py-2 rounded-lg transition font-semibold ${
              voucherData.start_date && voucherData.end_date
                ? "border-mainColor text-mainColor hover:bg-mainColor hover:text-white"
                : "border-gray-300 dark:border-gray-700 text-gray-400 cursor-not-allowed"
            }`}
            onClick={() => setIsModalOpen(true)}
            disabled={!voucherData.start_date || !voucherData.end_date}
          >
            <span className="text-xl">+</span> {t("visibility.addProducts")}
          </button>
        )}
      </div>

      {productDetails.length > 0 && (
        <div className="overflow-x-auto rounded-xl border theme-border">
          <table className="w-full text-sm md:text-base">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-medium">
                <th className="px-4 py-3 text-left">
                  {t("visibility.table.product")}
                </th>
                <th className="px-4 py-3 text-left">
                  {t("visibility.table.price")}
                </th>
                <th className="px-4 py-3 text-center">
                  {t("visibility.table.stock")}
                </th>
                <th className="px-4 py-3 text-center">
                  {t("visibility.table.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900">
              {productDetails.map((product) => (
                <tr
                  key={product.spu_info._id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <td className="px-4 py-3 border-b theme-border flex items-center gap-4">
                    <img
                      src={product.spu_info.product_thumb}
                      alt={product.spu_info.product_name}
                      className="w-12 h-12 rounded-md object-cover"
                    />
                    <span className="font-semibold text-gray-700 dark:text-gray-200">
                      {product.spu_info.product_name}
                    </span>
                  </td>
                  <td className="px-4 py-3 border-b theme-border text-gray-600 dark:text-gray-300">
                    {product.spu_info.product_price}
                  </td>
                  <td className="px-4 py-3 border-b theme-border text-gray-600 dark:text-gray-300 text-center">
                    {product.spu_info.product_quantity}
                  </td>
                  <td className="px-4 py-3 border-b theme-border text-center">
                    <button
                      className="text-red-500 hover:text-red-700"
                      onClick={() =>
                        handleAddProducts(
                          selectedProducts.filter(
                            (id) => id !== product.spu_info._id
                          )
                        )
                      }
                    >
                      <FaTrashAlt size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Selection Modal */}
      <ProductSelectionModalForVoucher
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAddProducts}
        productList={[]}
        setProductList={() => {}}
        selectedProducts={selectedProducts}
        setSelectedProducts={setSelectedProducts}
        flashSaleData={{
          startTime: voucherData.start_date,
          endTime: voucherData.end_date,
        }}
      />
    </div>
  );
};

export default VoucherVisibilitySetup;
