// Các API mà module auth dùng. Page/hook chỉ import từ đây.
import { authAxios } from "../../config/axios_custom";

export { callSignUp } from "../../config/api";

// Đổi UserResponse của Java ({ id, email, fullName, role }) sang shape cũ
// mà accountSlice.setUserLoginInfo đang đọc.
const mapUser = (user) => ({
  _id: String(user.id),
  usr_email: user.email,
  usr_name: user.fullName,
  usr_role: user.role,
});

// POST /api/auth/login: token nằm trong cookie HttpOnly, body chỉ có user.
export const callLogin = async (email, password) => {
  const response = await authAxios.post("/login", { email, password });
  return mapUser(response.data);
};
