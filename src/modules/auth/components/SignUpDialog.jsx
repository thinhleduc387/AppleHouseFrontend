import { useState } from "react";
import { Loader2 } from "lucide-react";
import { callSignUp } from "../api";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const SignUpDialog = ({ isOpen, onClose }) => {
  const { t } = useTranslation("auth");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await callSignUp(email);

      if (response.status === 200 && response.metadata) {
        toast.success(t("signUpSuccess"));
        onClose();
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error(t("signUpError"));
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      tabIndex="-1"
      aria-hidden="true"
      className="fixed inset-0 z-50 flex justify-center items-center bg-slate-950/40 backdrop-blur"
    >
      <div className="relative w-full max-w-lg px-4">
        <div className="overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-slate-100 dark:border-white/5">
          <div className="h-1.5 bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400"></div>
          <div className="flex items-start justify-between px-6 pt-6">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] font-semibold text-slate-500 dark:text-gray-400">
                {t("loginBadge")}
              </p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                {t("signUpTitle")}
              </h3>
              <p className="text-sm text-slate-600 dark:text-gray-300 mt-1">
                {t("signInSubtitle")}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="text-slate-400 hover:text-slate-600 dark:text-gray-300 dark:hover:text-white transition-colors disabled:opacity-50"
            >
              <span className="sr-only">{t("closeModal")}</span>
              <svg
                className="w-4 h-4"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 14"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                />
              </svg>
            </button>
          </div>

          <div className="px-6 pb-6 pt-4">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  className="block px-3.5 pb-2.5 pt-5 w-full text-sm text-slate-900 dark:text-white bg-transparent rounded-xl border border-slate-200 dark:border-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent dark:focus:ring-sky-400 peer transition"
                  placeholder=" "
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
                <label
                  htmlFor="email"
                  className="absolute text-sm text-slate-500 dark:text-gray-300 duration-300 transform -translate-y-4 scale-75 top-3.5 z-10 origin-[0] bg-white dark:bg-gray-900 px-2 peer-focus:px-2 peer-focus:text-blue-600 dark:peer-focus:text-blue-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-3.5 peer-focus:scale-75 peer-focus:-translate-y-4 left-3"
                >
                  {t("emailLabel")}
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 shadow-lg shadow-blue-900/20 hover:shadow-blue-900/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-400 focus:ring-offset-white dark:focus:ring-offset-gray-900 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin h-4 w-4 dark:text-white" />
                    {t("processing")}
                  </div>
                ) : (
                  t("continueButton")
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpDialog;
