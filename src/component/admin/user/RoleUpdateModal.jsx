import React, { useState, useEffect } from "react";
import ConfirmationModal from "./ConfirmationModal";
import { getAllRole } from "../../../config/api";
import { useTranslation } from "react-i18next";

const RoleUpdateModal = ({ user, onClose, onSave }) => {
  const { t } = useTranslation("userManagement");
  console.log("🚀 ~ RoleUpdateModal ~ user:", user);
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(user.usr_role._id);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await getAllRole();
        if (response.status === 200) {
          setRoles(response.metadata);
        }
      } catch (error) {
        console.error("Failed to fetch roles:", error);
      }
    };

    fetchRoles();
  }, []);

  const handleSave = () => {
    setShowConfirmation(true);
  };

  const handleConfirmSave = () => {
    setShowConfirmation(false);
    onSave(user._id, selectedRole);
  };
  console.log("🚀 ~ handleConfirmSave ~ user._id:", user._id);

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="theme-card border theme-border p-6 rounded-lg shadow-md w-96">
          <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
            {t("updateRoleTitle", { name: user.usr_name })}
          </h3>
          <div className="space-y-4">
            <label className="block text-gray-700 dark:text-gray-200 font-medium">
              {t("selectRole")}
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full border theme-border rounded-md p-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200"
            >
              {roles.map((role) => (
                <option key={role._id} value={role._id}>
                  {role.rol_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-200 bg-gray-200 dark:bg-gray-800 rounded-md hover:bg-gray-300 dark:hover:bg-gray-700"
            >
              {t("cancel")}
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 ml-2"
            >
              {t("save")}
            </button>
          </div>
        </div>
      </div>

      {showConfirmation && (
        <ConfirmationModal
          message={t("confirmUpdateRoleMessage")}
          onConfirm={handleConfirmSave}
          onCancel={() => setShowConfirmation(false)}
        />
      )}
    </>
  );
};

export default RoleUpdateModal;
