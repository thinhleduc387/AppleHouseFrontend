import React from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import Loading from "../Loading";
import { ROUTERS } from "../../utils/router";

const RequireAuth = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useSelector((state) => state.account);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loading />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate to={ROUTERS.USER.LOGIN} replace state={{ from: location }} />
    );
  }

  return children;
};

export default RequireAuth;
