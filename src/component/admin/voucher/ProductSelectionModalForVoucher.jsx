import React, { useState, useEffect } from "react";
import { filterProductForVoucher } from "../../../config/api";
import { formatVND } from "../../../utils/format";
import CategorySelect from "../../CategorySelect";
import { useTranslation } from "react-i18next";

const ProductSelectionModalForVoucher = ({
  isOpen,
  onClose,
  onConfirm,
  productList,
  setProductList,
  selectedProducts,
  setSelectedProducts,
  flashSaleData,
}) => {
  const { t, i18n } = useTranslation("voucher");
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [productPool, setProductPool] = useState(productList || []);
  const [filteredProducts, setFilteredProducts] = useState([]); // Filtered product list
  const [filterCategory, setFilterCategory] = useState(""); // Category filter
  const [filterName, setFilterName] = useState("");
  // Fetch products when the modal opens
  const handleGetAllProduct = async () => {
    try {
      const response = await filterProductForVoucher(
        flashSaleData.startTime,
        flashSaleData.endTime
      );
      const products = response.metadata || [];
      setProductList(products);
      setProductPool(products);
      setFilteredProducts(products); // Initialize filteredProducts
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      handleGetAllProduct();
    }
  }, [isOpen]);

  useEffect(() => {
    setIsAllSelected(
      filteredProducts.length > 0 &&
        filteredProducts.every((product) =>
          selectedProducts.includes(product._id)
        )
    );
  }, [filteredProducts, selectedProducts]);

  // Handle filtering logic
  const handleFilter = async () => {
    if (!filterCategory && !filterName) {
      setFilteredProducts(productPool);
      return;
    }

    const response = await filterProductForVoucher(
      flashSaleData.startTime,
      flashSaleData.endTime,
      filterCategory,
      filterName
    );
    setFilteredProducts(response.metadata || []);
  };

  const handleSelectAll = (e) => {
    const checked = e.target.checked;
    setIsAllSelected(checked);
    if (checked) {
      setSelectedProducts(filteredProducts.map((product) => product._id));
    } else {
      setSelectedProducts([]);
    }
  };

  const handleSelectProduct = (e, productId) => {
    const checked = e.target.checked;
    let updatedSelectedProducts = [];

    if (checked) {
      updatedSelectedProducts = [...selectedProducts, productId];
    } else {
      updatedSelectedProducts = selectedProducts.filter(
        (id) => id !== productId
      );
    }

    setSelectedProducts(updatedSelectedProducts);

    // Update isAllSelected state
    setIsAllSelected(
      updatedSelectedProducts.length === filteredProducts.length
    );
  };

  return (
    isOpen && (
      <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center px-4">
        <div className="theme-card w-full md:w-5/6 lg:w-3/4 max-w-5xl rounded-2xl shadow-lg p-6 relative border theme-border animate-scaleIn">
          <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
            {t("productPicker.title")}
          </h2>

          <div className="flex justify-between items-center gap-4 mb-4 flex-col md:flex-row">
            <CategorySelect setFilterCategory={setFilterCategory} />
            <div className="flex items-center gap-4 w-full md:w-2/3">
              <input
                type="text"
                placeholder={t("productPicker.searchPlaceholder")}
                className="border rounded-md px-3 py-2 w-full theme-border bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
              />
              <button
                className="bg-mainColor text-white px-4 py-2 rounded-md hover:bg-blue-700"
                onClick={handleFilter}
              >
                {t("productPicker.filter")}
              </button>
            </div>
          </div>

          <div className="overflow-y-auto max-h-[60vh] rounded-xl border theme-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                  <th className="px-4 py-2 border-b theme-border">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="text-left px-4 py-2 border-b theme-border">
                    {t("productPicker.product")}
                  </th>
                  <th className="text-left px-4 py-2 border-b theme-border">
                    {t("productPicker.price")}
                  </th>
                  <th className="text-left px-4 py-2 border-b theme-border">
                    {t("productPicker.stock")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                      <td className="p-5 py-2 border-b theme-border">
                        <input
                          type="checkbox"
                          checked={selectedProducts.includes(product._id)}
                          onChange={(e) => handleSelectProduct(e, product._id)}
                        />
                      </td>
                      <td className="p-5 border-b theme-border flex items-center space-x-4 text-gray-900 dark:text-gray-100">
                        <img
                          src={product.product_thumb}
                          alt={product.product_name}
                          className="w-10 h-10 rounded-md object-cover"
                        />
                        <span>{product.product_name}</span>
                      </td>
                      <td className="p-5 border-b theme-border text-gray-700 dark:text-gray-200">
                        {formatVND(product.product_price, i18n.language)}
                      </td>
                      <td className="p-5 border-b theme-border text-gray-700 dark:text-gray-200">
                        {product.product_quantity}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      className="p-5 border-b theme-border text-center text-gray-600 dark:text-gray-300"
                      colSpan="4"
                    >
                      {t("productPicker.empty")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end mt-4 gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg font-medium bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-100 border theme-border hover:bg-gray-300 dark:hover:bg-gray-700 transition"
            >
              {t("productPicker.cancel")}
            </button>
            <button
              onClick={() => onConfirm(selectedProducts)}
              className="px-4 py-2 rounded-lg font-medium text-white bg-mainColor hover:bg-blue-700 transition"
            >
              {t("productPicker.confirm")}
            </button>
          </div>
        </div>
      </div>
    )
  );
};

export default ProductSelectionModalForVoucher;
