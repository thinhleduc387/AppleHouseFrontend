import axios from "axios";

// Địa chỉ backend. Vite: import.meta.env.VITE_API_URL, Next.js: process.env.NEXT_PUBLIC_API_URL
const BASE_URL = "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // bắt buộc để trình duyệt gửi cookie HttpOnly sang backend
  timeout: 15000,
});

// ---- Xử lý khi phiên đăng nhập hết hạn hẳn (refresh cũng thất bại) ----
let onSessionExpired = null;
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler; // ví dụ: () => router.push('/login')
}

// ---- Chỉ cho phép MỘT lần refresh tại một thời điểm ----
let refreshPromise = null;

function refreshSession() {
  // Dùng axios trần, không dùng `api`, để lần gọi này không đi qua interceptor bên dưới
  refreshPromise ??= axios
    .post(`${BASE_URL}/api/auth/refresh`, null, { withCredentials: true })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

// ---- Response interceptor: gặp 401 thì refresh rồi thử lại ----
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error;

    const shouldNotRefresh =
      !response || // lỗi mạng, không có response
      response.status !== 401 || // chỉ xử lý 401
      !config ||
      config._retry || // request này đã thử lại một lần rồi
      config.url?.includes("/api/auth/"); // login, refresh, logout: không refresh

    if (shouldNotRefresh) {
      return Promise.reject(error);
    }

    config._retry = true;

    try {
      await refreshSession(); // nhiều request cùng 401 sẽ cùng chờ một lần refresh này
      return api(config); // gửi lại request ban đầu
    } catch {
      onSessionExpired?.();
      return Promise.reject(error);
    }
  },
);

// ---- Lấy thông tin lỗi theo khuôn ApiError của backend ----
export function getErrorInfo(error) {
  const data = error.response?.data;
  return {
    status: error.response?.status ?? null,
    message: data?.message ?? "Không kết nối được máy chủ",
    fieldErrors: data?.fieldErrors ?? {},
  };
}

// ---- Client cho Java category API (/api/categories) ----
// Đường dẫn tương đối: khi dev, Vite proxy /api/categories sang Java (xem vite.config.js).
// Trả nguyên response; api.jsx tự đọc response.data và bọc lại thành envelope cũ.
export const categoryAxios = axios.create({
  baseURL: `${import.meta.env.VITE_CATEGORY_API_URL || ""}/api/categories`,
  withCredentials: true,
  timeout: 15000,
});

categoryAxios.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error?.response?.data || error),
);

// ---- Client cho Java auth API (/api/auth) ----
// Khi dev, Vite proxy /api/auth sang Java nên cookie HttpOnly là same-origin.
// Trả nguyên response; lỗi giữ nguyên để dùng getErrorInfo(error).
export const authAxios = axios.create({
  baseURL: `${import.meta.env.VITE_AUTH_API_URL || import.meta.env.VITE_CATEGORY_API_URL || ""}/api/auth`,
  withCredentials: true,
  timeout: 15000,
});

export default api;
