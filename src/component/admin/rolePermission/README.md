# RBAC Manager Components

Clean and modular components for Role-Based Access Control management.

## 📁 Component Structure

```
component/admin/rolePermission/
├── PageHeader.jsx          # Main header with title and create button
├── StatCard.jsx            # Statistics card component
├── SearchFilterBar.jsx     # Search and filter functionality
├── RoleCard.jsx            # Individual role card with expand/collapse
├── RoleModal.jsx           # Modal for creating new roles
├── DeleteConfirmModal.jsx  # Delete confirmation modal
├── EmptyState.jsx          # Empty states (no roles, no results)
├── RoleDetailsPanel.jsx    # Role details and permissions (existing)
└── hooks.js                # Custom hooks for logic separation
```

## 🧩 Components

### PageHeader
Main page header with gradient icon and create button.
```jsx
<PageHeader onCreateRole={() => setShowRoleModal(true)} />
```

### StatCard
Reusable statistics card with icon.
```jsx
<StatCard
  title="Total Roles"
  value={10}
  icon={Shield}
  bgColor="bg-blue-100"
  iconColor="text-blue-600"
/>
```

### SearchFilterBar
Search input and filter buttons with result count.
```jsx
<SearchFilterBar
  searchQuery={searchQuery}
  setSearchQuery={setSearchQuery}
  filterBy={filterBy}
  setFilterBy={setFilterBy}
  totalRoles={roles.length}
  activeRoles={activeRoles}
  filteredCount={filteredRoles.length}
  showClearButton={!!searchQuery}
  onClearFilters={handleClearFilters}
/>
```

### RoleCard
Card for displaying role information with expand/collapse functionality.
```jsx
<RoleCard
  role={role}
  isSelected={selectedRole === role.slug}
  onToggle={() => handleToggleRole(role.slug)}
  onDelete={handleDeleteClick}
>
  {/* Expanded content goes here */}
</RoleCard>
```

### RoleModal
Modal for creating new roles with form validation.
```jsx
<RoleModal
  isOpen={showRoleModal}
  onClose={() => setShowRoleModal(false)}
  onSubmit={addRole}
  roleData={newRole}
  setRoleData={setNewRole}
/>
```

### DeleteConfirmModal
Confirmation modal for delete actions.
```jsx
<DeleteConfirmModal
  isOpen={showDeleteModal}
  onClose={handleClose}
  onConfirm={handleConfirmDelete}
  roleName={roleToDelete?.name}
/>
```

### EmptyState
Displays appropriate empty states.
```jsx
<EmptyState
  type="no-roles" // or "no-results"
  onCreateRole={handleCreate}
  onClearFilters={handleClear}
/>
```

## 🪝 Custom Hooks

### useRoleStats
Calculates role statistics.
```jsx
const stats = useRoleStats(roles);
// Returns: { totalRoles, totalPermissions, avgPermissions, rolesWithPermissions }
```

### useFilteredRoles
Filters roles based on search and filter criteria.
```jsx
const filteredRoles = useFilteredRoles(roles, searchQuery, filterBy);
// Returns: filtered array of roles
```

## 🎨 Features

- ✅ **Modular Design**: Each component has a single responsibility
- ✅ **Reusable**: Components can be easily reused
- ✅ **Clean Code**: Separated logic from UI
- ✅ **Type Safety**: Clear prop interfaces
- ✅ **Performance**: Uses React hooks for optimization
- ✅ **Maintainable**: Easy to update and extend

## 🚀 Benefits

1. **Easier Testing**: Each component can be tested independently
2. **Better Organization**: Clear separation of concerns
3. **Improved Readability**: Main file is much shorter and clearer
4. **Reusability**: Components can be used in other parts of the app
5. **Maintainability**: Changes are isolated to specific components

## 📝 Usage Example

```jsx
import PageHeader from "../../../component/admin/rolePermission/PageHeader";
import StatCard from "../../../component/admin/rolePermission/StatCard";
import { useRoleStats } from "../../../component/admin/rolePermission/hooks";

const MyPage = () => {
  const [roles, setRoles] = useState([]);
  const stats = useRoleStats(roles);

  return (
    <div>
      <PageHeader onCreateRole={handleCreate} />
      <StatCard
        title="Total Roles"
        value={stats.totalRoles}
        icon={Shield}
        bgColor="bg-blue-100"
        iconColor="text-blue-600"
      />
    </div>
  );
};
```
