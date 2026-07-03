const ROLES = {
  CUSTOMER: 'CUSTOMER',
  SUPERVISOR: 'SUPERVISOR',
  ANALYST: 'ANALYST',
  ADMIN: 'ADMIN',
};

const PRIVILEGED_ROLES = [ROLES.ADMIN, ROLES.ANALYST, ROLES.SUPERVISOR];

const INTERNAL_ROLES = [ROLES.ADMIN, ROLES.ANALYST, ROLES.SUPERVISOR];

function isPrivilegedRole(role) {
  return PRIVILEGED_ROLES.includes(role);
}

function isInternalRole(role) {
  return INTERNAL_ROLES.includes(role);
}

module.exports = {
  ROLES,
  PRIVILEGED_ROLES,
  INTERNAL_ROLES,
  isPrivilegedRole,
  isInternalRole,
};
