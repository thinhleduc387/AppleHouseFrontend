import React, { useState, useRef, useEffect } from "react";
import { AiOutlineCamera } from "react-icons/ai";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import {
  callLogout,
  updateProfile,
  getImageLink,
} from "../../../config/api";
import {
  setLogoutAction,
  fetchAccount,
} from "../../../redux/slices/accountSlice";
import { useNavigate } from "react-router-dom";
import Loading from "../../../component/Loading";
import { clearRoleData } from "../../../redux/slices/rbacSlice";
import { useTranslation } from "react-i18next";

const AdminProfilePage = () => {
  const { t } = useTranslation("profileAdmin");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.account?.user);
  const isLoading = useSelector((state) => state.account?.isLoading);
  const role = useSelector((state) => state?.rbac?.userRole?.name);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar || "https://via.placeholder.com/150"
  );
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);
  const genderOptions = [
    { value: "Nam", label: t("genderMale") },
    { value: "Nữ", label: t("genderFemale") },
  ];

  useEffect(() => {
    setAvatarPreview(user?.avatar || "https://via.placeholder.com/150");
    setFormData({
      usr_name: user?.name || t("defaultName"),
      usr_email: user?.email || t("defaultEmail"),
      usr_phone: user?.phone || t("defaultPhone"),
      usr_date_of_birth: user?.dataOfBirth || "1990-01-01",
      usr_sex: user?.sex || "",
      usr_img: user?.avatar || "",
    });
  }, [user, t]);

  const [formData, setFormData] = useState({
    usr_name: user?.name || t("defaultName"),
    usr_email: user?.email || t("defaultEmail"),
    usr_phone: user?.phone || t("defaultPhone"),
    usr_date_of_birth: user?.dataOfBirth || "1990-01-01",
    usr_sex: user?.sex || "",
    usr_img: user?.avatar || "",
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageFormData = new FormData();
      imageFormData.append("file", file);

      try {
        setIsUploading(true);
        const response = await getImageLink(imageFormData);
        const imageUrl = response.metadata.image_url;

        setAvatarPreview(URL.createObjectURL(file));
        setFormData((prev) => ({ ...prev, usr_img: imageUrl }));
      } catch (error) {
        console.error("Error uploading image:", error);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const response = await updateProfile({ ...formData });
      if (response.status === 200) {
        toast.success(t("updateSuccess"));
        dispatch(fetchAccount());
      } else {
        toast.error(t("updateFail"));
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(t("updateFail"));
    }
  };

  const handleLogOut = async () => {
    try {
      const response = await callLogout();
      if (response.status === 200 && response.metadata) {
        dispatch(setLogoutAction());
        dispatch(clearRoleData());
        navigate("/");
        toast.success(t("logoutSuccess"));
      } else {
        toast.error(response.message || t("logoutFail"));
      }
    } catch (error) {
      console.error("Logout error:", error);
      toast.error(t("logoutFail"));
    }
  };

  if (isLoading || isUploading) {
    return (
      <div className="flex items-center justify-center h-screen theme-surface">
        <Loading />
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-4 sm:py-6 min-h-screen theme-surface">
      {/* Header */}
      <div className="flex justify-between theme-card border theme-border px-4 sm:px-6 py-4 rounded-lg shadow-md items-center mb-6">
        <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">
          {t("settings")}
        </h1>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="theme-card border theme-border rounded-lg shadow-md p-4 sm:p-6 flex flex-col items-center">
            <div className="relative">
              <div
                className="relative group"
                onMouseEnter={() => setIsHoveringAvatar(true)}
                onMouseLeave={() => setIsHoveringAvatar(false)}
              >
                <img
                  src={avatarPreview}
                  alt={t("profileImageAlt")}
                  className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                />
                <button
                  onClick={handleAvatarClick}
                  className={`absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white transition-opacity
                  ${isHoveringAvatar ? "opacity-100" : "opacity-0"}`}
                >
                  <AiOutlineCamera className="h-6 w-6" />
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mt-4 text-center">
              {formData.usr_name}
            </h2>
            <span className="text-sm bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-200 px-2 py-1 rounded-full mt-2">
              {role}
            </span>
            <button
              onClick={handleLogOut}
              className="mt-6 w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 shadow-md transition text-sm"
            >
              {t("logout")}
            </button>
          </div>

          {/* Profile Details */}
          <div className="md:col-span-2 theme-card border theme-border rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              {t("myProfileDetails")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1 md:col-span-2">
                <label className="block text-gray-700 dark:text-gray-200">
                  {t("name")}
                </label>
                <input
                  type="text"
                  name="usr_name"
                  value={formData.usr_name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border theme-border rounded-md mt-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/40"
                />
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="block text-gray-700 dark:text-gray-200">
                  {t("email")}
                </label>
                <input
                  type="email"
                  name="usr_email"
                  value={formData.usr_email}
                  readOnly
                  className="w-full px-3 py-2 border theme-border rounded-md mt-1 bg-gray-100 dark:bg-gray-800 cursor-not-allowed text-gray-700 dark:text-gray-300"
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200">
                  {t("phoneNumber")}
                </label>
                <input
                  type="text"
                  name="usr_phone"
                  value={formData.usr_phone}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border theme-border rounded-md mt-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/40"
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-200">
                  {t("dateOfBirth")}
                </label>
                <input
                  type="date"
                  name="usr_date_of_birth"
                  value={formatDate(formData.usr_date_of_birth)}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border theme-border rounded-md mt-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/40"
                />
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="block text-gray-700 dark:text-gray-200">
                  {t("gender")}
                </label>
                <div className="mt-2 flex flex-wrap gap-4">
                  {genderOptions.map((gender) => (
                    <label key={gender.value} className="flex items-center">
                      <input
                        type="radio"
                        name="usr_sex"
                        value={gender.value}
                        checked={formData.usr_sex === gender.value}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                      />
                      <span className="ml-2 text-gray-700 dark:text-gray-200">
                        {gender.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={handleUpdateProfile}
              className="mt-6 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 shadow-md transition text-sm w-full sm:w-auto"
            >
              {t("updateProfile")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfilePage;
