// src/component/admin/addproduct/ProductForm.js

import React from "react";
import AddProductForm from "./AddProductForm";
import CategorySelect from "./CategorySelect";
import TagInput from "./TagInput";
import ThumbnailUpload from "./ThumbnailUpload";
import MoreImagesUpload from "./MoreImagesUpload";
import { useTranslation } from "react-i18next";

const AddSPUInfo = ({
  productData,
  handleChange,
  setProductData,
  handleSubmit,
  isEdit = false,
}) => {
  const { t } = useTranslation("addProduct");
  return (
    <div className="w-full bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg shadow-md dark:shadow-gray-800 p-6 md:p-8 transition-colors duration-200">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <h2 className="text-xl font-bold mb-4">
            {isEdit ? t("pageTitleUpdate") : t("pageTitleCreate")}
          </h2>

          <AddProductForm
            productData={productData}
            handleChange={handleChange}
            setProductData={setProductData}
          />

          <CategorySelect
            productData={productData}
            handleChange={handleChange}
            setProductData={setProductData}
          />

          <TagInput productData={productData} setProductData={setProductData} />
          <MoreImagesUpload
            productData={productData}
            setProductData={setProductData}
          />
        </form>

        <div className="w-full lg:sticky lg:top-12">
          <ThumbnailUpload
            productData={productData}
            setProductData={setProductData}
          />
        </div>
      </div>
    </div>
  );
};

export default AddSPUInfo;
