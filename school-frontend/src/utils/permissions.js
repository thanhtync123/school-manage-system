// src/utils/permissions.js
export function hasRole(user, role) {
  if (!user) return false;
  return user.role === role;
}

export function hasAnyRole(user, roles = []) {
  if (!user) return false;
  return roles.includes(user.role);
}
