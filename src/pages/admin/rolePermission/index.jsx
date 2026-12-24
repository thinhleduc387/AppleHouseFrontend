import React, { useEffect, useState } from "react";
import { Shield, Users, Lock, Eye } from "lucide-react";
import { createRole, deleteRole, getAllRole } from "../../../config/api";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

// Import all components and hooks from centralized location
import {
  PageHeader,
  StatCard,
  SearchFilterBar,
  RoleCard,
  RoleModal,
  DeleteConfirmModal,
  EmptyState,
  RoleDetailsPanel,
  useRoleStats,
  useFilteredRoles,
} from "../../../component/admin/rolePermission";

const RBACManager = () => {
  const { t } = useTranslation("rolePermission");
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("all"); // all, hasPermissions, noPermissions
  const [newRole, setNewRole] = useState({
    name: "",
    description: "",
    grants: [],
  });

  const handleGetALLRole = async () => {
    const response = await getAllRole();
    const roleMap = response.metadata.map((role) => {
      return {
        id: role._id,
        name: role.rol_name,
        slug: role.rol_slug,
        description: role.rol_description,
        grants: role.rol_grants,
      };
    });
    setRoles(roleMap);
  };

  useEffect(() => {
    handleGetALLRole();
  }, []);

  const addRole = async () => {
    const response = await createRole({ ...newRole });
    if (response.status === 200) {
      toast.success(t("toast.createSuccess"));
      await handleGetALLRole();
      setShowRoleModal(false);
      setNewRole({ name: "", description: "", grants: [] });
    } else {
      toast.error(t("toast.createError"));
    }
  };

  const handleDeleteClick = (roleId, roleName) => {
    setRoleToDelete({ id: roleId, name: roleName });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    const response = await deleteRole(roleToDelete.id);
    if (response.status === 200) {
      toast.success(t("toast.deleteSuccess"));
      handleGetALLRole();
      setShowDeleteModal(false);
      setRoleToDelete(null);
    } else {
      toast.error(response.message || t("toast.createError"));
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilterBy("all");
  };

  const handleToggleRole = (slug) => {
    setSelectedRole(selectedRole === slug ? null : slug);
  };

  // Use custom hooks
  const stats = useRoleStats(roles);
  const filteredRoles = useFilteredRoles(roles, searchQuery, filterBy);

  return (
    <div className="min-h-screen theme-surface transition-colors duration-200">
      <div className="max-w-9xl mx-auto space-y-6 px-4 sm:px-6 py-4 sm:py-6">
        {/* Header Section */}
        <PageHeader onCreateRole={() => setShowRoleModal(true)} t={t} />

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={t("stats.totalRoles")}
            value={stats.totalRoles}
            icon={Shield}
            bgColor="bg-blue-100 dark:bg-blue-900/40"
            iconColor="text-blue-600 dark:text-blue-300"
          />
          <StatCard
            title={t("stats.totalPermissions")}
            value={stats.totalPermissions}
            icon={Lock}
            bgColor="bg-green-100 dark:bg-green-900/40"
            iconColor="text-green-600 dark:text-green-300"
          />
          <StatCard
            title={t("stats.avgPermissions")}
            value={stats.avgPermissions}
            icon={Users}
            bgColor="bg-purple-100 dark:bg-purple-900/40"
            iconColor="text-purple-600 dark:text-purple-300"
          />
          <StatCard
            title={t("stats.rolesWithPermissions")}
            value={stats.rolesWithPermissions}
            icon={Eye}
            bgColor="bg-orange-100 dark:bg-orange-900/40"
            iconColor="text-orange-600 dark:text-orange-300"
          />
        </div>

        {/* Search and Filter Section */}
        <SearchFilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterBy={filterBy}
          setFilterBy={setFilterBy}
          totalRoles={roles.length}
          activeRoles={stats.rolesWithPermissions}
          filteredCount={filteredRoles.length}
          showClearButton={!!searchQuery}
          onClearFilters={handleClearFilters}
          t={t}
        />

        {/* Main Content */}
        <div className="theme-card rounded-2xl shadow-lg border theme-border overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 sm:p-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {t("roleSection.title")}
                </h2>
                <p className="text-blue-100 text-xs sm:text-sm mt-1">
                  {t("roleSection.subtitle")}
                </p>
              </div>
            </div>
          </div>

          <div className="p-4">
            {roles.length === 0 ? (
              <EmptyState
                type="no-roles"
                onCreateRole={() => setShowRoleModal(true)}
                t={t}
              />
            ) : filteredRoles.length === 0 ? (
              <EmptyState
                type="no-results"
                onClearFilters={handleClearFilters}
                t={t}
              />
            ) : (
              <div className="space-y-3">
                {filteredRoles.map((role) => (
                  <RoleCard
                    key={role.slug}
                    role={role}
                    isSelected={selectedRole === role.slug}
                    onToggle={() => handleToggleRole(role.slug)}
                    onDelete={handleDeleteClick}
                    t={t}
                  >
                    <RoleDetailsPanel
                      role={role}
                      roles={roles}
                      setRoles={setRoles}
                      t={t}
                    />
                  </RoleCard>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        <RoleModal
          isOpen={showRoleModal}
          onClose={() => setShowRoleModal(false)}
          onSubmit={addRole}
          roleData={newRole}
          setRoleData={setNewRole}
          t={t}
        />

        <DeleteConfirmModal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setRoleToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          roleName={roleToDelete?.name}
          t={t}
        />
      </div>
    </div>
  );
};

export default RBACManager;
