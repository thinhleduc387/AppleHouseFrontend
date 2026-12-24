import { useMemo } from "react";

/**
 * Custom hook for role statistics
 */
export const useRoleStats = (roles) => {
  return useMemo(() => {
    const totalRoles = roles.length;
    const totalPermissions = roles.reduce(
      (sum, role) => sum + role.grants.length,
      0
    );
    const avgPermissions =
      totalRoles > 0 ? (totalPermissions / totalRoles).toFixed(1) : 0;
    const rolesWithPermissions = roles.filter(
      (role) => role.grants.length > 0
    ).length;

    return {
      totalRoles,
      totalPermissions,
      avgPermissions,
      rolesWithPermissions,
    };
  }, [roles]);
};

/**
 * Custom hook for filtering and searching roles
 */
export const useFilteredRoles = (roles, searchQuery, filterBy) => {
  return useMemo(() => {
    let filtered = roles;

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(
        (role) =>
          role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          role.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply filter
    if (filterBy === "hasPermissions") {
      filtered = filtered.filter((role) => role.grants.length > 0);
    } else if (filterBy === "noPermissions") {
      filtered = filtered.filter((role) => role.grants.length === 0);
    }

    return filtered;
  }, [roles, searchQuery, filterBy]);
};
