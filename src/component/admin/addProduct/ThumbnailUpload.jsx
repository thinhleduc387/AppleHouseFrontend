import React, { useState } from "react";
import { FaUpload, FaTrash, FaCloudUploadAlt, FaLink } from "react-icons/fa";
import { getImageLink } from "../../../config/api";
import Loading from "../../../component/Loading";
import { useTranslation } from "react-i18next";

const ThumbnailUpload = ({ productData, setProductData }) => {
  const { t } = useTranslation("category");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const fileURL = URL.createObjectURL(file); // Tạo URL tạm thời cho file
      setPreviewUrl(fileURL); // Gán URL tạm thời vào previewUrl

      const formData = new FormData();
      formData.append("file", file);

      setIsLoading(true); // Bắt đầu trạng thái tải lên
      try {
        const response = await getImageLink(formData);
        console.log("🚀 ~ handleFileChange ~ response:", response);

        // Cập nhật thông tin ảnh vào productData
        setProductData({
          ...productData, // Duy trì các thuộc tính hiện có
          thumb: response.metadata.image_url, // Cập nhật thumb bằng URL từ API
        });
      } catch (error) {
        console.error("Lỗi khi tải hình ảnh lên:", error);
      } finally {
        setIsLoading(false); // Kết thúc trạng thái tải lên
      }
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null); // Xóa URL xem trước
    setProductData({
      ...productData,
      thumb: null, // Xóa thumb trong productData
    });
  };

  const handleUrlUpload = async () => {
    if (!imageUrl.trim()) return;
    setIsLoading(true);
    try {
      setPreviewUrl(imageUrl);
      setProductData({
        ...productData,
        thumb: imageUrl,
      });
      setImageUrl("");
      setShowOptions(false);
    } catch (error) {
      console.error("Error uploading image from URL:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-auto">
      {isLoading && (
        <div className="flex justify-center items-center h-full">
          <Loading />
        </div>
      )}
      {!isLoading && (
        <>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              {t("thumbnailTitle", "Ảnh thumbnail")}
            </h2>
            {(previewUrl || productData.thumb) && (
              <button
                onClick={handleRemoveImage}
                className="bg-red-500 text-white rounded-full p-2 hover:bg-red-600 w-8 h-8"
              >
                <FaTrash />
              </button>
            )}
          </div>

          <div className="relative">
            <div
              onClick={() => setShowOptions(true)}
              className={`w-full max-w-[420px] mx-auto bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-300 font-semibold rounded-lg min-h-[220px] flex flex-col items-center justify-center cursor-pointer 
              ${
                previewUrl || productData.thumb
                  ? "border border-gray-200 dark:border-gray-700"
                  : "border-2 border-mainColor border-dashed"
              }
              font-[sans-serif] relative transition-colors p-6`}
            >
              {previewUrl || productData.thumb ? (
                <div className="relative w-full h-full flex items-center justify-center group">
                  <img
                    src={previewUrl || productData.thumb}
                    alt="Thumbnail Preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <FaUpload className="text-white text-3xl" />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col text-mainColor justify-center items-center p-20">
                  <FaUpload className="w-11 mb-2 text-mainColor" />
                  {t("uploadFile", "Upload file")}
                </div>
              )}
            </div>

            {/* Upload Options Modal */}
            {showOptions && (
              <div className="fixed inset-0 flex items-center justify-center z-50">
                <div
                  className="absolute inset-0 bg-black opacity-50"
                  onClick={() => setShowOptions(false)}
                ></div>
                <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl p-6 z-10 w-80 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
                    {t("chooseUploadMethod", "Chọn phương thức tải lên")}
                  </h3>

                  <div className="space-y-4">
                    {/* Local Upload Option */}
                    <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                      <FaCloudUploadAlt className="text-xl text-blue-500" />
                      <span className="text-gray-800 dark:text-gray-200">
                        {t("uploadFromDevice", "Upload từ máy")}
                      </span>
                      <input
                        type="file"
                        id="uploadFile1"
                        name="thumbnail"
                        accept="image/*"
                        onChange={(e) => {
                          handleFileChange(e);
                          setShowOptions(false);
                        }}
                        className="hidden"
                      />
                    </label>

                    {/* URL Upload Option */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <FaLink className="text-xl text-blue-500" />
                        <input
                          type="text"
                          placeholder={t("imageUrlPlaceholder", "Nhập URL hình ảnh")}
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="flex-1 outline-none text-sm bg-transparent text-gray-800 dark:text-gray-200"
                        />
                      </div>
                      <button
                        onClick={handleUrlUpload}
                        disabled={!imageUrl.trim()}
                        className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
                      >
                        {t("uploadNow", "Tải lên")}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowOptions(false)}
                    className="mt-4 w-full py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-800 dark:text-gray-200"
                  >
                    {t("cancel", "Hủy")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ThumbnailUpload;
