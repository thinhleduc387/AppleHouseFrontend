import React, { useEffect, useState } from "react";
import {
  createCategory,
  getAllCategory,
  getCategoryById,
  updateCategory,
} from "../../../config/api";
import CustomSelect from "../../../component/CustomSelect";
import ThumbnailUpload from "../../../component/admin/addProduct/ThumbnailUpload";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";
import Loading from "../../../component/Loading";
import { useTranslation } from "react-i18next";

const CategoryCreate = () => {
  const { t } = useTranslation("category");
  const { id } = useParams();
  const navigate = useNavigate();
  const [allCategory, setAllCategory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    parentId: "",
    thumb: "",
  });
  console.log("🚀 ~ CategoryCreate ~ newCategory:", newCategory)

  useEffect(() => {
    handleGetCategory();
    if (id) {
      handleGetCategoryById();
    }
  }, [id]);

  const handleGetCategory = async () => {
    setIsLoading(true);
    try {
      const response = await getAllCategory();
      if (response && response.metadata) {
        setAllCategory(response.metadata);
      } else {
        toast.error(t("createFail"));
        console.error("Failed to fetch categories: Invalid response.");
      }
    } catch (error) {
      toast.error(t("createError"));
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetCategoryById = async () => {
    setIsLoading(true);
    try {
      const response = await getCategoryById(id);
      if (response && response.metadata) {
        const category = response.metadata;
        setNewCategory({
          name: category.category_name || "",
          description: category.category_description || "",
          parentId: category.category_parentId || "",
          thumb: category.category_img || "",
        });
      } else {
        toast.error("Failed to fetch category details!");
        console.error("Failed to fetch category details: Invalid response.");
      }
    } catch (error) {
      toast.error(t("updateError"));
      console.error("Error fetching category details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryChange = (field, value) => {
    setNewCategory((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      let response;
      if (id) {
        const updatedCategory = {
          name: newCategory.name,
          description: newCategory.description,
          parentId: newCategory.parentId || null,
          thumb: newCategory.thumb,
        };
        response = await updateCategory(id, updatedCategory);
      } else {
        response = await createCategory(newCategory);
      }

      if (response && [200, 201].includes(response.status)) {
        toast.success(
          id
            ? t("updateSuccess")
            : t("createSuccess")
        );
        navigate("/admin/category");
      } else {
        toast.error(
          id ? t("updateFail") : t("createFail")
        );
      }
    } catch (error) {
      toast.error(id ? t("updateError") : t("createError"));
      console.error(
        id ? "Error updating category:" : "Error creating category:",
        error
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col w-full mx-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg shadow-md dark:shadow-gray-800 p-8 transition-colors duration-200">
      <h1 className="text-3xl font-bold text-gray-700 dark:text-gray-100 text-center mb-6">
        {id ? t("updateTitle") : t("createTitle")}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Name Input */}
        <div>
          <label
            className="block text-gray-700 dark:text-gray-200 font-medium mb-2"
            htmlFor="categoryName"
          >
            {t("CategoryName")}
          </label>
          <input
            id="categoryName"
            type="text"
            placeholder={t("namePlaceholder")}
            value={newCategory.name}
            onChange={(e) => handleCategoryChange("name", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Parent Category Select */}
        <div>
          <label
            className="block text-gray-700 dark:text-gray-200 font-medium mb-2"
            htmlFor="parentCategory"
          >
            {t("parentCategory")}
          </label>
          <CustomSelect
            options={[
              { value: "", label: t("none") },
              ...allCategory.map((category) => ({
                value: category._id,
                label: category.category_name,
              })),
            ]}
            value={newCategory.parentId}
            onChange={(value) => handleCategoryChange("parentId", value)}
            placeholder={t("selectParent")}
          />
        </div>

        {/* Thumbnail Upload */}
        <div>
          <ThumbnailUpload
            productData={{ thumb: newCategory.thumb }}
            setProductData={(data) => handleCategoryChange("thumb", data.thumb)}
          />
        </div>

        {/* Description Input */}
        <div>
          <label
            className="block text-gray-700 dark:text-gray-200 font-medium mb-2"
            htmlFor="categoryDescription"
          >
            {t("Description")}
          </label>
          <textarea
            id="categoryDescription"
            value={newCategory.description}
            onChange={(e) => handleCategoryChange("description", e.target.value)}
            rows="5"
            placeholder={t("descriptionPlaceholder")}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          ></textarea>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-between mt-4">
          <button
            type="button"
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          >
            {id ? t("update") : t("create")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryCreate;
