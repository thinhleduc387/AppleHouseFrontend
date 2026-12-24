import React, { useState, useEffect } from "react";
import { AiOutlineEdit, AiOutlineCheck, AiOutlineDelete } from "react-icons/ai";
import {
  iphoneAttributes,
  ipadAttributes,
  macbookAttributes,
  applewatchAttributes,
  earphonesAttributes,
} from "./AttributesData"; // Import các bộ thuộc tính
import { getCategoryById } from "../../../config/api";
import { useTranslation } from "react-i18next";

const AddAttributesInfo = ({ category, productData, onUpdateAttributes }) => {
  const { t } = useTranslation("addProduct");
  console.log("🚀 ~ AddAttributesInfo ~ productData:", productData)
  const [attributes, setAttributes] = useState([]); // Danh sách bộ attributes
  console.log("🚀 ~ AddAttributesInfo ~ attributes:", attributes)
  const [expandedGroups, setExpandedGroups] = useState([]); // Nhóm đang mở
  const [defaultLength, setDefaultLength] = useState(0); // Số nhóm cố định
  const [editingGroup, setEditingGroup] = useState(null); // Trạng thái chỉnh sửa tên nhóm
  const [editingPropertyName, setEditingPropertyName] = useState({
    groupIndex: null,
    propertyIndex: null,
  }); // Trạng thái chỉnh sửa thuộc tính

  // Cập nhật attributes và đồng bộ với component cha
  const setAttributesWithCallback = (updatedAttributes) => {
    setAttributes(updatedAttributes);
    if (onUpdateAttributes) {
      onUpdateAttributes(updatedAttributes); // Gửi dữ liệu lên component cha
    }
  };

  // Lấy thông tin category và cập nhật attributes dựa trên category_name
  const handleGetCategory = async () => {
    try {
      if (category[0]) {
        const response = await getCategoryById(category[0]);

        if (response && response.status === 200 && response.metadata) {
          const categoryName = response.metadata.category_name.toLowerCase(); // Chuyển thành chữ thường

          let initialAttributes = [];
          if (categoryName.includes("iphone")) {
            initialAttributes = iphoneAttributes;
          } else if (categoryName.includes("ipad")) {
            initialAttributes = ipadAttributes;
          } else if (categoryName.includes("mac")) {
            initialAttributes = macbookAttributes;
          } else if (categoryName.includes("watch")) {
            initialAttributes = applewatchAttributes;
          } else if (
            categoryName.includes("tai nghe") ||
            categoryName.includes("earphone")
          ) {
            initialAttributes = earphonesAttributes;
          } else {
            initialAttributes = []; // Không khớp với danh mục nào
          }

          // Chuyển đổi structure attributes
          const updatedAttributes = initialAttributes.map((group) => ({
            groupName: group.groupName,
            attributes: group.propertiesName.map((property) => ({
              displayName: property,
              value: "",
            })),
          }));

          setAttributesWithCallback(updatedAttributes);
          setDefaultLength(updatedAttributes.length);
        }
      }
    } catch (error) {
      console.error("🚀 ~ Lỗi khi lấy danh mục:", error);
    }
  };

  useEffect(() => {
    // Nếu đã có productData.attributes từ API (khi edit), ưu tiên dùng nó
    if (productData.attributes && productData.attributes.length > 0) {
      console.log("🚀 ~ Setting product attributes from productData...");
      setAttributes(productData.attributes);
      setDefaultLength(0);
      return; // Dừng lại, không gọi handleGetCategory
    }

    // Chỉ gọi handleGetCategory khi chưa có attributes (tạo mới)
    if (category && category.length > 0) {
      console.log("🚀 ~ Calling handleGetCategory...");
      handleGetCategory();
    }
  }, [category, productData.attributes]); // Thêm productData.attributes vào dependency

  const handleToggleGroup = (groupName) => {
    setExpandedGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((name) => name !== groupName)
        : [...prev, groupName]
    );
  };

  const handleAddNewGroup = () => {
    const newGroupName = `Nhóm mới ${attributes.length + 1}`;
    const newGroupData = {
      groupName: newGroupName,
      attributes: [{ displayName: "Thuộc tính 1", value: "" }],
    };
    setAttributesWithCallback([...attributes, newGroupData]);
    setExpandedGroups([...expandedGroups, newGroupName]);
  };

  const handleAddProperty = (groupIndex) => {
    const updatedAttributes = [...attributes];
    updatedAttributes[groupIndex].attributes.push({
      displayName: `Thuộc tính ${
        updatedAttributes[groupIndex].attributes.length + 1
      }`,
      value: "",
    });
    setAttributesWithCallback(updatedAttributes);
  };

  const handleDeleteGroup = (groupIndex) => {
    const updatedAttributes = attributes.filter(
      (_, index) => index !== groupIndex
    );
    setAttributesWithCallback(updatedAttributes);
  };

  const handleDeleteProperty = (groupIndex, propertyIndex) => {
    const updatedAttributes = [...attributes];
    updatedAttributes[groupIndex].attributes.splice(propertyIndex, 1);
    setAttributesWithCallback(updatedAttributes);
  };

  const handleSaveGroupName = () => setEditingGroup(null);

  const handleSavePropertyName = () => {
    setEditingPropertyName({ groupIndex: null, propertyIndex: null });
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-md dark:shadow-gray-800 rounded-lg transition-colors duration-200">
      <h2 className="text-xl font-bold mb-4">{t("attributesTitle")}</h2>

      {attributes.map((group, groupIndex) => (
        <div
          key={groupIndex}
          className="mb-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
        >
          {/* Header Group */}
          <div className="cursor-pointer bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex justify-between items-center px-4 py-3 rounded-md">
            {editingGroup === groupIndex ? (
              <div className="flex items-center gap-2 w-full">
                <input
                  type="text"
                  value={group.groupName}
                  onChange={(e) => {
                    const updatedAttributes = [...attributes];
                    updatedAttributes[groupIndex].groupName = e.target.value;
                    setAttributesWithCallback(updatedAttributes);
                  }}
                  className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              </div>
            ) : (
              <h3
                className="text-lg font-semibold flex-1"
                onClick={() => handleToggleGroup(group.groupName)}
              >
                {group.groupName}
              </h3>
            )}

            {groupIndex >= defaultLength && (
              <div className="flex gap-2">
                {editingGroup === groupIndex ? (
                  <AiOutlineCheck
                    onClick={handleSaveGroupName}
                    className="text-green-500 cursor-pointer"
                  />
                ) : (
                  <AiOutlineEdit
                    onClick={() => setEditingGroup(groupIndex)}
                    className="text-blue-500 cursor-pointer"
                  />
                )}
                <AiOutlineDelete
                  onClick={() => handleDeleteGroup(groupIndex)}
                  className="text-red-500 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Content */}
          {expandedGroups.includes(group.groupName) && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800/60 border-t border-gray-200 dark:border-gray-700">
              {group.attributes.map((property, propertyIndex) => (
                <div
                  key={propertyIndex}
                  className="grid gap-2 md:grid-cols-[minmax(0,0.35fr)_minmax(0,0.55fr)_auto] items-center mb-4"
                >
                  <div className="min-w-0">
                    {groupIndex >= defaultLength &&
                    editingPropertyName.groupIndex === groupIndex &&
                    editingPropertyName.propertyIndex === propertyIndex ? (
                      <input
                        type="text"
                        value={property.displayName}
                        onChange={(e) => {
                          const updatedAttributes = [...attributes];
                          updatedAttributes[groupIndex].attributes[
                            propertyIndex
                          ].displayName = e.target.value;
                          setAttributesWithCallback(updatedAttributes);
                        }}
                        className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {property.displayName}
                      </span>
                    )}
                  </div>

                  {/* Input Value */}
                  <div className="min-w-0">
                    <input
                      type="text"
                      value={property.value}
                      onChange={(e) => {
                        const updatedAttributes = [...attributes];
                        updatedAttributes[groupIndex].attributes[
                          propertyIndex
                        ].value = e.target.value;
                        setAttributesWithCallback(updatedAttributes);
                      }}
                      className="border border-gray-300 dark:border-gray-700 rounded-md px-2 py-1 w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    />
                  </div>

                  {/* Edit and Delete Icons */}
                  {groupIndex >= defaultLength && (
                    <div className="flex gap-2 justify-start md:justify-end">
                      {editingPropertyName.groupIndex === groupIndex &&
                      editingPropertyName.propertyIndex === propertyIndex ? (
                        <AiOutlineCheck
                          onClick={handleSavePropertyName}
                          className="text-green-500 cursor-pointer"
                        />
                      ) : (
                        <AiOutlineEdit
                          onClick={() =>
                            setEditingPropertyName({
                              groupIndex,
                              propertyIndex,
                            })
                          }
                          className="text-blue-500 cursor-pointer"
                        />
                      )}
                      <AiOutlineDelete
                        onClick={() =>
                          handleDeleteProperty(groupIndex, propertyIndex)
                        }
                        className="text-red-500 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              ))}

              {/* Add Property */}
              {groupIndex >= defaultLength && (
                <button
                  onClick={() => handleAddProperty(groupIndex)}
                  className="text-blue-500 border border-blue-500 px-2 py-1 rounded-md hover:bg-blue-500 hover:text-white"
                >
                  + {t("addAttribute")}
                </button>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Thêm nhóm mới */}
      <div className="mt-4">
        <button
          onClick={handleAddNewGroup}
          className="bg-green-500 text-white px-3 py-2 rounded-md hover:bg-green-600"
        >
          {t("addAttribute")}
        </button>
      </div>
    </div>
  );
};

export default AddAttributesInfo;
