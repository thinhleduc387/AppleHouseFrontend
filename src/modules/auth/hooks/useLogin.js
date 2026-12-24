import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { callLogin } from "../api";
import { addToCartFromLocal } from "../../../config/api";
import { getErrorInfo } from "../../../config/axios_custom";
import { setUserLoginInfo } from "../../../redux/slices/accountSlice";
import { clearLocalCart, fetchCart } from "../../../redux/slices/cartSlice";
import { registerUser } from "../../../socket";

// Toàn bộ logic của form đăng nhập; LoginPage chỉ lo phần giao diện.
const useLogin = () => {
  const { t } = useTranslation("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const localCartItems =
    useSelector((state) => state.cart?.localCartItems) || [];
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    let user;
    try {
      // Token được backend set vào cookie HttpOnly, FE không cần lưu.
      user = await callLogin(email, password);
    } catch (error) {
      const { status, message } = getErrorInfo(error);
      toast.error(status ? message : t("loginError"));
      console.error("Login error:", error);
      return;
    }

    toast.success(t("loginSuccess"));
    localStorage.setItem("user_id", user._id);
    dispatch(setUserLoginInfo(user));
    registerUser(user._id);

    if (localCartItems.length > 0) {
      try {
        const response = await addToCartFromLocal({
          userId: user._id,
          carts: localCartItems,
        });
        dispatch(fetchCart(user._id));
        if (response.status === 200) {
          dispatch(clearLocalCart());
        }
      } catch (error) {
        console.error("Sync local cart error:", error);
      }
    }

    navigate("/");
  };

  const handleLoginGG = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/api/v1/auth/google`;
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    handleSubmit,
    handleLoginGG,
  };
};

export default useLogin;
