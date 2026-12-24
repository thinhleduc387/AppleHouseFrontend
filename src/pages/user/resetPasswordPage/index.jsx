import { memo, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import FloatingInput from "../../../component/FloatingInput";
import { callResetPassword } from "../../../config/api";
import { ROUTERS } from "../../../utils/router";

const ResetPasswordPage = () => {
  const { t } = useTranslation("auth");
  const location = useLocation();
  const navigate = useNavigate();
  const token = useMemo(
    () => new URLSearchParams(location.search).get("token") || "",
    [location.search]
  );
  const [newPassword, setNewPassword] = useState("");
  const [reNewPassword, setReNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error(t("resetTokenMissing"));
      return;
    }
    if (newPassword !== reNewPassword) {
      toast.error(t("passwordMismatchError"));
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await callResetPassword(
        token,
        newPassword,
        reNewPassword
      );
      if (response?.status === 200) {
        toast.success(t("resetPasswordSuccess"));
        navigate(ROUTERS.USER.LOGIN);
      } else {
        toast.error(response?.message || t("resetPasswordError"));
      }
    } catch (error) {
      toast.error(error?.message || t("resetPasswordError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-950 text-slate-900 dark:text-white overflow-hidden">
      <div className="relative max-w-xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-20">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-white/5">
          <div className="h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-600"></div>
          <div className="p-8 sm:p-10">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.25em] font-semibold text-slate-500 dark:text-gray-400">
                {t("resetPasswordBadge")}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {t("resetPasswordTitle")}
              </h2>
              <p className="text-sm text-slate-600 dark:text-gray-300 mt-2">
                {t("resetPasswordSubtitle")}
              </p>
            </div>

            {!token && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
                {t("resetTokenMissing")}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              <FloatingInput
                label={t("newPasswordLabel")}
                type="password"
                id="newPassword"
                placeholder=" "
                required={true}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <FloatingInput
                label={t("confirmPasswordLabel")}
                type="password"
                id="reNewPassword"
                placeholder=" "
                required={true}
                value={reNewPassword}
                onChange={(e) => setReNewPassword(e.target.value)}
              />

              <button
                type="submit"
                disabled={isSubmitting || !token}
                className="w-full py-3 px-4 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-400 focus:ring-offset-white dark:focus:ring-offset-gray-900 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? t("processing") : t("resetPasswordButton")}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-gray-300">
              {t("rememberPasswordText")}{" "}
              <Link
                to={ROUTERS.USER.LOGIN}
                className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
              >
                {t("backToLogin")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(ResetPasswordPage);
