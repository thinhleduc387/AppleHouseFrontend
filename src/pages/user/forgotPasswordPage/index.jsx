import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import FloatingInput from "../../../component/FloatingInput";
import { callForgotPassword } from "../../../config/api";
import { ROUTERS } from "../../../utils/router";

const ForgotPasswordPage = () => {
  const { t } = useTranslation("auth");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await callForgotPassword(email);
      if (response?.status === 200) {
        toast.success(t("resetEmailSent"));
      } else {
        toast.error(response?.message || t("resetEmailError"));
      }
    } catch (error) {
      toast.error(error?.message || t("resetEmailError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-950 text-slate-900 dark:text-white overflow-hidden">
      <div className="relative max-w-xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-20">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-white/5">
          <div className="h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"></div>
          <div className="p-8 sm:p-10">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.25em] font-semibold text-slate-500 dark:text-gray-400">
                {t("forgotPasswordBadge")}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {t("forgotPasswordTitle")}
              </h2>
              <p className="text-sm text-slate-600 dark:text-gray-300 mt-2">
                {t("forgotPasswordSubtitle")}
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <FloatingInput
                label={t("emailLabel")}
                type="email"
                id="email"
                placeholder=" "
                required={true}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 shadow-lg shadow-orange-900/20 hover:shadow-orange-900/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 focus:ring-offset-white dark:focus:ring-offset-gray-900 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? t("processing") : t("sendResetLink")}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-gray-300">
              {t("rememberPasswordText")}{" "}
              <Link
                to={ROUTERS.USER.LOGIN}
                className="font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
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

export default memo(ForgotPasswordPage);
