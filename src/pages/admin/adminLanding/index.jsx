import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { ROUTERS } from "../../../utils/router";
import Loading from "../../../component/Loading";
import {
  checkPermission,
  fetchUserRole,
  selectRbacLoading,
  selectUserRole,
} from "../../../redux/slices/rbacSlice";

const getFirstAllowedPath = (state) => {
  for (const route of ROUTERS.ADMIN) {
    if (route.links && Array.isArray(route.links)) {
      const allowedLink = route.links.find((link) => {
        if (!link.permission) return false;
        return checkPermission(
          state,
          link.permission.resourceId,
          link.permission.action
        );
      });
      if (allowedLink?.path) return allowedLink.path;
      continue;
    }

    if (!route.permission) {
      return route.path;
    }

    if (
      checkPermission(state, route.permission.resourceId, route.permission.action)
    ) {
      return route.path;
    }
  }

  return null;
};

const AdminLanding = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const state = useSelector((store) => store);
  const userRole = useSelector(selectUserRole);
  const rbacLoading = useSelector(selectRbacLoading);
  const isAuthenticated = useSelector((store) => store.account.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated || rbacLoading || userRole) {
      return;
    }
    dispatch(fetchUserRole());
  }, [dispatch, isAuthenticated, rbacLoading, userRole]);

  const targetPath = useMemo(() => getFirstAllowedPath(state), [state]);

  if (rbacLoading || !userRole) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loading />
      </div>
    );
  }

  return (
    <Navigate
      to={targetPath || "/access-denied"}
      replace
      state={{ from: location }}
    />
  );
};

export default AdminLanding;
