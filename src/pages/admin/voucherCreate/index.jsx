import { useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import VoucherBasicInfo from "../../../component/admin/voucher/VoucherBasicInfo";
import VoucherDiscountSetup from "../../../component/admin/voucher/VoucherDiscountSetup";
import VoucherVisibilitySetup from "../../../component/admin/voucher/VoucherVisibilitySetup";
import { createNewVoucher, editVoucher } from "../../../config/api";
import { useTranslation } from "react-i18next";

const VoucherCreate = () => {
  const { type, id } = useParams();
  const [showDialog, setShowDialog] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation("voucher");

  const initialVoucherData = location.state?.voucherData
    ? {
        name: location.state.voucherData.discount_name,
        description: location.state.voucherData.discount_description,
        type: location.state.voucherData.discount_type,
        value: location.state.voucherData.discount_value,
        code: location.state.voucherData.discount_code,
        start_date: location.state.voucherData.discount_start,
        end_date: location.state.voucherData.discount_end,
        max_uses: location.state.voucherData.discount_max_uses,
        max_uses_per_user:
          location.state.voucherData.discount_max_uses_per_user,
        min_order_value: location.state.voucherData.discount_min_order_value,
        is_active: location.state.voucherData.discount_is_active,
        applies_to: location.state.voucherData.discount_applies_to,
        product_ids: location.state.voucherData.discount_product_ids || [],
        isPublic: location.state.voucherData.discount_isPublic, // Thêm trường isPublic với giá trị mặc định là true
      }
    : {
        name: "",
        description: "",
        type: "",
        value: 0,
        code: "",
        start_date: "",
        end_date: "",
        max_uses: 0,
        max_uses_per_user: 0,
        min_order_value: 0,
        is_active: true,
        applies_to: type === "all" ? "all" : "specific",
        product_ids: [],
        isPublic: true, // Giá trị mặc định cho trường isPublic
      };

  const [voucherData, setVoucherData] = useState(initialVoucherData);

  const handleConfirmCreate = () => {
    const requiredFields = [
      { key: "name", labelKey: "basic.nameLabel" },
      { key: "description", labelKey: "basic.descriptionLabel" },
      { key: "type", labelKey: "discount.typeLabel" },
      { key: "value", labelKey: "discount.valuePlaceholder" },
      { key: "code", labelKey: "basic.codeLabel" },
      { key: "start_date", labelKey: "basic.startDate" },
      { key: "end_date", labelKey: "basic.endDate" },
    ];

    for (const field of requiredFields) {
      if (
        !voucherData[field.key] ||
        voucherData[field.key].toString().trim() === ""
      ) {
        toast.error(
          t("editor.requiredField", { field: t(field.labelKey) })
        );
        return;
      }
    }

    setConfirmDialog(true);
  };
  const handleEdit = async () => {
    const requiredFields = [
      { key: "name", labelKey: "basic.nameLabel" },
      { key: "description", labelKey: "basic.descriptionLabel" },
      { key: "type", labelKey: "discount.typeLabel" },
      { key: "value", labelKey: "discount.valuePlaceholder" },
      { key: "code", labelKey: "basic.codeLabel" },
      { key: "start_date", labelKey: "basic.startDate" },
      { key: "end_date", labelKey: "basic.endDate" },
    ];

    for (const field of requiredFields) {
      if (
        !voucherData[field.key] ||
        voucherData[field.key].toString().trim() === ""
      ) {
        toast.error(
          t("editor.requiredField", { field: t(field.labelKey) })
        );
        return;
      }
    }

    try {
      const response = await editVoucher(voucherData, id);
      if (response.status === 200) {
        toast.success(t("editor.toastUpdateSuccess"));
        navigate("/admin/voucher");
      } else {
        toast.error(response.message || t("editor.toastError"));
      }
    } catch (error) {
      console.error("Error updating voucher:", error);
      toast.error(t("editor.toastError"));
    }
  };

  const handleCreate = async () => {
    try {
      const response = await createNewVoucher(voucherData);
      if (response.status === 200) {
        toast.success(
          id ? t("editor.toastUpdateSuccess") : t("editor.toastCreateSuccess")
        );
        navigate("/admin/voucher");
      } else {
        toast.error(response.message || t("editor.toastError"));
      }
    } catch (error) {
      console.error("Error creating/updating voucher:", error);
      toast.error(t("editor.toastError"));
    }
  };

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="theme-card rounded-2xl border theme-border shadow p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-300">
                {t("editor.pageSubtitle")}
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                {id ? t("editor.pageTitleUpdate") : t("editor.pageTitleCreate")}
              </h1>
            </div>
          </div>
        </div>

        <div className="theme-card rounded-2xl border theme-border shadow p-6 md:p-8">
          <VoucherBasicInfo
            voucherData={voucherData}
            setVoucherData={setVoucherData}
            type={type}
          />
        </div>

        <div className="theme-card rounded-2xl border theme-border shadow p-6 md:p-8">
          <VoucherDiscountSetup
            voucherData={voucherData}
            setVoucherData={setVoucherData}
          />
        </div>

        <div className="theme-card rounded-2xl border theme-border shadow p-6 md:p-8">
          <VoucherVisibilitySetup
            voucherData={voucherData}
            setVoucherData={setVoucherData}
            type={voucherData.applies_to}
          />
        </div>

        <div className="flex justify-end gap-4">
          <button
            className="px-6 py-3 rounded-lg font-semibold bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-100 border theme-border hover:bg-gray-300 dark:hover:bg-gray-700 transition"
            onClick={() => setShowDialog(true)}
          >
            {t("editor.cancel")}
          </button>

          <button
            className="px-6 py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow"
            onClick={handleConfirmCreate}
          >
            {id ? t("editor.update") : t("editor.create")}
          </button>
        </div>
      </div>

      {showDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 px-4">
          <div className="theme-card w-full max-w-md rounded-xl shadow-lg p-6 border theme-border">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">
              {t("editor.unsavedTitle")}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {t("editor.unsavedMessage")}
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded-lg font-medium bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-100 border theme-border hover:bg-gray-300 dark:hover:bg-gray-700 transition"
                onClick={() => setShowDialog(false)}
              >
                {t("editor.back")}
              </button>
              <button
                className="px-4 py-2 rounded-lg font-medium text-white bg-red-500 hover:bg-red-600 transition"
                onClick={() => navigate("/admin/voucher")}
              >
                {t("editor.exit")}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 px-4">
          <div className="theme-card w-full max-w-md rounded-xl shadow-lg p-6 border theme-border">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">
              {t("editor.confirmTitle")}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {id ? t("editor.confirmUpdate") : t("editor.confirmCreate")}
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded-lg font-medium bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-100 border theme-border hover:bg-gray-300 dark:hover:bg-gray-700 transition"
                onClick={() => setConfirmDialog(false)}
              >
                {t("editor.cancel")}
              </button>
              <button
                className="px-4 py-2 rounded-lg font-medium text-white bg-mainColor hover:bg-blue-700 transition"
                onClick={() => {
                  setConfirmDialog(false);
                  if (id) {
                    handleEdit();
                  } else {
                    handleCreate();
                  }
                }}
              >
                {t("editor.confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoucherCreate;
