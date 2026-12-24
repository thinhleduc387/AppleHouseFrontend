import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Pencil, Info as InfoIcon } from "lucide-react";
import EditInfo from "../EditInfo";
import LevelModal from "../LevelModal";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import {
  getLevelBenefitDescriptions,
  getLevelByUser,
  getNextLevel,
} from "../../../config/api";
import { TfiCup, TfiMedall, TfiCrown, TfiStar, TfiGift } from "react-icons/tfi";
const iconOptions = [
  { value: "cup", label: "Cup", Icon: TfiCup },
  { value: "medal", label: "Medal", Icon: TfiMedall },
  { value: "crown", label: "Crown", Icon: TfiCrown },
  { value: "star", label: "Star", Icon: TfiStar },
  { value: "gift", label: "Gift", Icon: TfiGift },
];
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toISOString().split("T")[0]; // Chỉ lấy phần `YYYY-MM-DD`
};
const getIconComponent = (iconName) => {
  const found = iconOptions.find((item) => item.value === iconName);
  return found ? found.Icon : null;
};

const Info = () => {
  const { t } = useTranslation("profile");
  const [isEditing, setIsEditing] = useState(false);
  const user = useSelector((state) => state.account?.user);
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [level, setLevel] = useState({});
  const [isLevelModalOpen, setIsLevelModalOpen] = useState(false);
  const [nextLevel, setNextLevel] = useState(null);
  const [levelBenefitDescriptions, setLevelBenefitDescriptions] =
    useState(null);

  const handleOpenLevelModal = async () => {
    try {
      if (level?.current_level?.level_number) {
        const response = await getNextLevel(level.current_level.level_number);
        setNextLevel(response.metadata);
        const benefitResponse = await getLevelBenefitDescriptions(
          level.current_level._id
        );
        setLevelBenefitDescriptions(benefitResponse.metadata);
      }
    } catch (error) {
      console.error("Error fetching next level:", error);
      setNextLevel(null);
    }
    setIsLevelModalOpen(true);
  };

  if (!user) {
    return (
      <div className="text-center text-lg text-gray-600 dark:text-gray-300">
        {t("noUserData")}
      </div>
    );
  }

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleSaveClick = (formData) => {
    setIsEditing(false);
  };

  const handleAvatarChange = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const fetchLevelData = async () => {
      try {
        const response = await getLevelByUser(user._id);
        const data = response.metadata;
        setLevel(data[0]);
      } catch (error) {
        console.error("Error fetching level data:", error);
      }
    };
    if (user?._id) {
      fetchLevelData();
    }
  }, [user]);
  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t("personalInformation")}
        </h3>
        {!isEditing && (
          <button
            onClick={handleEditClick}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 dark:bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-300 w-full sm:w-auto"
          >
            <Pencil className="h-4 w-4" />
            {t("editProfile")}
          </button>
        )}
      </div>
      <div className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow dark:shadow-gray-700 transition-colors duration-300">
        <div className="p-4 sm:p-6">
          {isEditing ? (
            <EditInfo
              onSave={handleSaveClick}
              userName={user.name}
              userEmail={user.email}
              userAvatar={user.avatar}
              userPhone={user.phone}
              userGenderv={user.sex}
              userDOB={user.dataOfBirth}
              onAvatarChange={handleAvatarChange}
            />
          ) : (
            <div className="flex flex-col items-center">
              <div className="mb-6">
                <img
                  src={avatar || user.avatar || "/default-avatar.png"} // Thêm fallback
                  alt="Profile"
                  className="h-24 w-24 sm:h-32 sm:w-32 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-600"
                />
              </div>
              <div className="w-full max-w-md space-y-4">
                {[
                  { label: t("fullName"), value: user.name || "" },
                  { label: t("email"), value: user.email || "" }, // Sửa lỗi cú pháp
                  {
                    label: t("level"),
                    value:
                      level?.current_level?.display_name || "Chưa xếp hạng",
                    color: level?.current_level?.color || "text-gray-500",
                    icon: level?.current_level?.icon || "",
                    hasInfo: true,
                  },
                  {
                    label: t("dateOfBirth"),
                    value: user.dataOfBirth ? formatDate(user.dataOfBirth) : "",
                  },
                  { label: t("phoneNumber"), value: user.phone || "" },
                  { label: t("gender"), value: user.sex || "" },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-1 border-b border-gray-200 dark:border-gray-600 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {item.label}
                    </span>
                    <span
                      className="font-medium dark:text-gray-100 flex items-center gap-1 text-sm sm:text-base"
                      style={item?.color ? { color: item.color } : undefined}
                    >
                      {item.icon &&
                        (() => {
                          const IconComponent = getIconComponent(item.icon);
                          return IconComponent ? (
                            <IconComponent className="inline-block  text-xl" />
                          ) : null;
                        })()}

                      {item.value}
                      {item.hasInfo && (
                        <button
                          onClick={handleOpenLevelModal}
                          className="ml-2 text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                          title="Xem chi tiết level"
                        >
                          <InfoIcon className="h-4 w-4" />
                        </button>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <LevelModal
        isOpen={isLevelModalOpen}
        onClose={() => setIsLevelModalOpen(false)}
        level={level}
        nextLevel={nextLevel}
        levelBenefitDescriptions={levelBenefitDescriptions}
      />
    </div>
  );
};

export default React.memo(Info);
