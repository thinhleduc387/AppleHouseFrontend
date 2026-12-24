/**
 * Constants for RBAC Manager
 */

// Filter types
export const FILTER_TYPES = {
  ALL: "all",
  HAS_PERMISSIONS: "hasPermissions",
  NO_PERMISSIONS: "noPermissions",
};

// Empty state types
export const EMPTY_STATE_TYPES = {
  NO_ROLES: "no-roles",
  NO_RESULTS: "no-results",
};

// Statistics configuration
export const STAT_CARDS_CONFIG = [
  {
    key: "totalRoles",
    bgColor: "bg-blue-100 dark:bg-blue-900/40",
    iconColor: "text-blue-600 dark:text-blue-300",
  },
  {
    key: "totalPermissions",
    bgColor: "bg-green-100 dark:bg-green-900/40",
    iconColor: "text-green-600 dark:text-green-300",
  },
  {
    key: "avgPermissions",
    bgColor: "bg-purple-100 dark:bg-purple-900/40",
    iconColor: "text-purple-600 dark:text-purple-300",
  },
  {
    key: "rolesWithPermissions",
    bgColor: "bg-orange-100 dark:bg-orange-900/40",
    iconColor: "text-orange-600 dark:text-orange-300",
  },
];

// Toast messages
export const TOAST_MESSAGES = {};

// Form validation
export const VALIDATION = {
  ROLE_NAME_MIN_LENGTH: 2,
  ROLE_NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 200,
};
