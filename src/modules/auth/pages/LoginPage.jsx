import { memo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import FloatingInput from "../../../component/FloatingInput";
import { ROUTERS } from "../../../utils/router";
import SignUpDialog from "../components/SignUpDialog";
import useLogin from "../hooks/useLogin";

const LoginPage = () => {
  const { t } = useTranslation("auth");
  const { email, setEmail, password, setPassword, handleSubmit, handleLoginGG } =
    useLogin();
  const [isSignUpDialogOpen, setSignUpDialogOpen] = useState(false);
  const isAuthenticated = useSelector((state) => state.account.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-950 text-slate-900 dark:text-white overflow-hidden">
      <div className="relative max-w-xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-20">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-white/5">
          <div className="h-1.5 bg-gradient-to-r from-sky-500 via-cyan-400 to-blue-600"></div>
          <div className="p-8 sm:p-10">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.25em] font-semibold text-slate-500 dark:text-gray-400">
                {t("loginBadge")}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {t("signInTitle")}
              </h2>
              <p className="text-sm text-slate-600 dark:text-gray-300 mt-2">
                {t("signInSubtitle")}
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

              <FloatingInput
                label={t("passwordLabel")}
                type="password"
                id="password"
                placeholder=" "
                required={true}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <div className="flex justify-end">
                <Link
                  to={ROUTERS.USER.FORGOT_PASSWORD}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                >
                  {t("forgotPasswordLink")}
                </Link>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 shadow-lg shadow-blue-900/20 hover:shadow-blue-900/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-400 focus:ring-offset-white dark:focus:ring-offset-gray-900"
              >
                {t("signInButton")}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-gray-300">
              {t("noAccountText")}{" "}
              <button
                type="button"
                onClick={() => setSignUpDialogOpen(true)}
                className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                {t("signUpLink")}
              </button>
            </p>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-gray-900 text-slate-500 dark:text-gray-300">
                    {t("orContinueWith")}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3">
                <button
                  type="button"
                  onClick={handleLoginGG}
                  className="w-full flex items-center justify-center gap-3 py-3 border border-slate-200 dark:border-gray-700 rounded-xl shadow-sm text-sm font-semibold text-slate-800 dark:text-gray-200 bg-white dark:bg-gray-800 hover:-translate-y-0.5 transition-transform duration-150 hover:shadow-md"
                >
                  <img
                    className="h-5 w-5"
                    src="https://www.svgrepo.com/show/303108/google-icon-logo.svg"
                    alt="Google"
                  />
                  <span>{t("googleButton")}</span>
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-slate-500 dark:text-gray-400">
              <span>{t("supportFooter")}</span>
              <span className="font-semibold text-slate-700 dark:text-white">
                support@aurora.store
              </span>
            </div>
          </div>
        </div>
        <SignUpDialog
          isOpen={isSignUpDialogOpen}
          onClose={() => setSignUpDialogOpen(false)}
        />
      </div>
    </div>
  );
};

export default memo(LoginPage);
