import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddSPUInfo from "../../../component/admin/addProduct/AddSPUInfo";
import AddVariationsInfo from "../../../component/admin/addProduct/AddVariationsInfo";
import AddAttributesInfo from "../../../component/admin/addProduct/AddAttributesInfo";
import { toast } from "react-toastify";
import {
  getProduct,
  creatNewProduct,
  editNewProduct,
} from "../../../config/api";
import { useTranslation } from "react-i18next";

const AddProductPage = () => {
  const { t } = useTranslation("addProduct");
  const { id } = useParams();
  const navigate = useNavigate(); // Hook for navigation
  const [isLoading, setIsLoading] = useState(false);
  const [productData, setProductData] = useState({
    name: "",
    category: [],
    description: "",
    tags: [],
    thumb: null,
    variations: [],
    sku_list: [],
    attributes: [],
    more_imgs: [],
  });
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      handleGetProduct(id).finally(() => setIsLoading(false));
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateAttributes = (updatedAttributes) => {
    setProductData((prev) => ({
      ...prev,
      attributes: updatedAttributes,
    }));
  };

  const handleUpdateVariations = (updatedVariations) => {
    setProductData((prev) => ({
      ...prev,
      variations: updatedVariations,
    }));
  };

  const handleUpdateSkuList = (updatedSkuList) => {
    setProductData((prev) => ({
      ...prev,
      sku_list: updatedSkuList,
    }));
  };

  const handleGetProduct = async (spu_id) => {
    try {
      const response = await getProduct(spu_id);
      if (response && response.metadata) {
        const product = response.metadata;
        const spu_info = product.spu_info;
        console.log("🚀 ~ handleGetProduct ~ spu_info:", spu_info.product_attributes)
        const sku_list = product.sku_list;

        const cleanedSkuList = sku_list.map((sku) => ({
          sku_index: sku.sku_index,
          sku_price: sku.sku_price.originalPrice,
          sku_stock: +sku.sku_stock,
        }));

        setProductData({
          ...productData,
          name: spu_info.product_name || "",
          category: spu_info.product_category || [],
          description: spu_info.product_description || "",
          tags: spu_info.product_tags || [],
          thumb: spu_info.product_thumb || null,
          variations: spu_info.product_variations || [],
          sku_list: cleanedSkuList,
          attributes: spu_info.product_attributes || [],
          more_imgs: spu_info.product_more_imgs || [],
        });
      }
    } catch (error) {
      console.error("Error fetching product data:", error);
    }
  };

  const handleConfirm = () => {
    const requiredFields = [
      { key: "name", label: t("requiredName") },
      { key: "category", label: t("requiredCategory") },
      { key: "description", label: t("requiredDescription") },
    ];

    for (const field of requiredFields) {
      if (
        !productData[field.key] ||
        (Array.isArray(productData[field.key]) &&
          productData[field.key].length === 0) ||
        (typeof productData[field.key] === "string" &&
          productData[field.key].trim() === "")
      ) {
        toast.error(field.label);
        return;
      }
    }

    setShowDialog(true);
  };

  const handleCreateNew = async () => {
    try {
      const response = await creatNewProduct(productData);
      if (response && response.status === 200) {
        toast.success(t("createSuccess"));
        navigate("/admin/stock"); // Redirect to "Kho hàng"
      } else {
        throw new Error(t("createError"));
      }
    } catch (error) {
      console.error("Error creating product:", error.message);
      toast.error(t("createError"));
    } finally {
      setShowDialog(false);
    }
  };

  const handleEdit = async () => {
    try {
      console.log("🚀 ~ handleEdit ~ productData:", productData);
      const response = await editNewProduct(productData, id);
      if (response && response.status === 200) {
        toast.success(t("updateSuccess"));
        navigate("/admin/stock"); // Redirect to "Kho hàng"
      } else {
        throw new Error(t("updateError"));
      }
    } catch (error) {
      console.error("Error updating product:", error.message);
      toast.error(t("updateError"));
    } finally {
      setShowDialog(false);
    }
  };
  const handleSubmit = (event) => {
    event.preventDefault(); // Chặn hành vi mặc định của form
    console.log("Form submitted");
  };
  return (
    <div className="max-w-screen-2xl mx-auto px-4 py-6 md:px-6 lg:px-8 space-y-10">
      {isLoading ? (
        <div className="text-center text-gray-500 dark:text-gray-300">
          {t("loading")}
        </div>
      ) : (
        <>
          <AddSPUInfo
            productData={productData}
            handleChange={handleChange}
            setProductData={setProductData}
            handleSubmit={handleSubmit}
            isEdit={!!id}
          />

          <div className="mt-10">
            <AddVariationsInfo
              productData={productData}
              onUpdateVariations={handleUpdateVariations}
              onUpdateSkuList={handleUpdateSkuList}
              isEdit={!!id}
            />
          </div>

          <div className="mt-10">
            <AddAttributesInfo
              category={productData.category}
              productData={productData}
              onUpdateAttributes={handleUpdateAttributes}
            />
          </div>

          <div className="flex justify-end mt-5">
            <button
              className="bg-mainColor text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
              onClick={handleConfirm}
            >
              {id ? t("update") : t("create")}
            </button>
          </div>

          {showDialog && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
              <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-lg w-96 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
                  {t("confirmTitle")}
                </h2>
                <p className="mb-6 text-gray-700 dark:text-gray-200">
                  {id ? t("confirmMessageUpdate") : t("confirmMessageCreate")}
                </p>
                <div className="flex justify-end gap-4">
                  <button
                    className="bg-gray-300 dark:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 rounded"
                    onClick={() => setShowDialog(false)}
                  >
                    {t("cancel")}
                  </button>
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                    onClick={id ? handleEdit : handleCreateNew}
                  >
                    {t("confirm")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AddProductPage;
