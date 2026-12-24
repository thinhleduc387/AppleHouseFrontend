import React, { useState, useEffect } from "react";
import { AiOutlineDown, AiOutlineEdit, AiOutlineDelete } from "react-icons/ai";
import Loading from "../../../component/Loading";
import { deleteCategory, getAllCategory } from "../../../config/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next"; // Import hook for translation

const CategoryPage = () => {
  const { t } = useTranslation("category"); // Initialize translation hook
  const [categories, setCategories] = useState([]);
  console.log("🚀 ~ CategoryPage ~ categories:", categories);
  const [activeCollapse, setActiveCollapse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    categoryId: null,
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const response = await getAllCategory();
      setCategories(response?.metadata || []);
    } catch (error) {
      toast.error(t("fetchError"));
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCollapse = (categoryId) => {
    setActiveCollapse((prev) => (prev === categoryId ? null : categoryId));
  };

  const handleEdit = (categoryId) => {
    navigate(`/admin/category-edit/${categoryId}`);
  };

  const handleDelete = async (categoryId) => {
    setDeleteModal({ isOpen: true, categoryId });
  };

  const confirmDelete = async () => {
    try {
      await deleteCategory(deleteModal.categoryId);
      fetchCategories(); // Reload categories after deletion
      toast.success(t("deleteSuccess"));
    } catch (error) {
      toast.error(t("deleteError"));
      console.error("Error deleting category:", error);
    } finally {
      setDeleteModal({ isOpen: false, categoryId: null });
    }
  };

  const handleCreate = () => {
    navigate("/admin/category-create");
  };

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-gray-900 px-4 sm:px-6 py-5 sm:py-8 rounded-lg shadow-md dark:shadow-gray-800 mb-6">
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-gray-700 dark:text-gray-100">
          {t("listTitle")}
        </h1>
        <button
          onClick={handleCreate}
          className="w-full sm:w-auto bg-green-500 text-white px-4 py-2 rounded hover:bg-green-700 shadow-md text-sm sm:text-base"
        >
          + {t("CreateCategory")}
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center min-h-[300px]">
          <Loading />
        </div>
      ) : (
        <div>
          {categories.map((category) => (
            <div
              key={category._id}
              className="bg-white dark:bg-gray-900 shadow rounded-lg mb-4 p-6 overflow-hidden transition-all duration-500 ease-in-out border border-gray-200 dark:border-gray-700"
              style={{
                maxHeight: activeCollapse === category._id ? "1200px" : "240px",
              }}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start sm:items-center gap-4 sm:gap-6 flex-1 min-w-0">
                  {category.category_img ? (
                    <img
                      src={category.category_img}
                      alt={category.category_name || "Category Image"}
                      className="h-16 w-16 sm:h-20 sm:w-20 rounded object-cover border border-gray-200 dark:border-gray-700"
                    />
                  ) : (
                    <div className="h-16 w-16 sm:h-20 sm:w-20 bg-gray-200 dark:bg-gray-800 rounded"></div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-lg sm:text-2xl text-gray-700 dark:text-gray-100 break-words">
                      {category.category_name || t("unnamedCategory")}
                    </p>
                    {category.category_description && (
                      <p className="text-sm sm:text-lg text-gray-500 dark:text-gray-300 break-words">
                        {category.category_description}
                      </p>
                    )}
                  </div>
                </div>
                <AiOutlineDown
                  className={`text-gray-500 dark:text-gray-300 cursor-pointer transition-transform duration-500 ease-in-out text-xl sm:text-2xl self-end sm:self-auto ${
                    activeCollapse === category._id ? "rotate-180" : ""
                  }`}
                  onClick={() => toggleCollapse(category._id)}
                />
              </div>

              {activeCollapse === category._id && (
                <div className="mt-4 p-3 sm:p-4 rounded-lg">
                  <div className="w-full overflow-x-auto">
                    <table className="min-w-[640px] w-full bg-white dark:bg-gray-900 table-auto shadow-md rounded-lg border border-gray-200 dark:border-gray-700 text-sm sm:text-base">
                      <thead>
                        <tr className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
                          <th className="p-3 sm:p-5 text-left rounded-tl-lg">
                            {t("Image")}
                          </th>
                          <th className="p-3 sm:p-5 text-left">
                            {t("CategoryName")}
                          </th>
                          <th className="p-3 sm:p-5 text-left">
                            {t("Description")}
                          </th>
                          <th className="p-3 sm:p-5 text-center rounded-tr-lg">
                            {t("Actions")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {category.children.map((sub) => (
                          <tr
                            key={sub._id}
                            className="hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-100"
                          >
                            <td className="p-3 sm:p-5 border-b border-gray-200 dark:border-gray-700">
                              {sub.category_img ? (
                                <img
                                  src={sub.category_img}
                                  alt={sub.category_name || "Subcategory Image"}
                                  className="h-12 w-12 sm:h-16 sm:w-16 rounded object-cover border border-gray-200 dark:border-gray-700"
                                />
                              ) : (
                                <div className="h-12 w-12 sm:h-16 sm:w-16 bg-gray-200 dark:bg-gray-800 rounded"></div>
                              )}
                            </td>
                            <td className="p-3 sm:p-5 border-b border-gray-200 dark:border-gray-700 text-mainColor font-semibold">
                              {sub.category_name || t("unnamedCategory")}
                            </td>
                            <td className="p-3 sm:p-5 border-b border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200">
                              {sub.category_description || t("noDescription")}
                            </td>
                            <td className="p-3 sm:p-5 border-b border-gray-200 dark:border-gray-700 text-center">
                              <div className="flex justify-center items-center gap-x-4">
                                <AiOutlineEdit
                                  className="text-blue-500 cursor-pointer hover:text-blue-700"
                                  onClick={() => handleEdit(sub._id)}
                                />
                                <AiOutlineDelete
                                  className="text-red-500 cursor-pointer hover:text-red-700"
                                  onClick={() => handleDelete(sub._id)}
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 w-[90%] sm:w-2/3 lg:w-1/3 shadow-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {t("confirmDeleteTitle")}
            </h3>
            <p className="mt-4 text-gray-700 dark:text-gray-200">
              {t("confirmDeleteMessage")}
            </p>
            <div className="flex justify-end mt-6">
              <button
                onClick={() =>
                  setDeleteModal({ isOpen: false, categoryId: null })
                }
                className="mr-4 text-gray-600 dark:text-gray-200 bg-gray-200 dark:bg-gray-800 px-4 py-2 rounded hover:bg-gray-300 dark:hover:bg-gray-700"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={confirmDelete}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
