const normalizeRoles = (roles) => {
  return [...new Set(roles.flat().filter(Boolean))];
};

const getUserRoles = (user) => {
  if (!user) return [];

  const tokenRoles = Array.isArray(user.roles) ? user.roles : [];
  const dbRoles = [user.global_role, user.role].filter(Boolean);

  return normalizeRoles([...tokenRoles, ...dbRoles]);
};

const requireRole = (...requiredRoles) => {
  const allowedRoles = normalizeRoles(requiredRoles);

  if (allowedRoles.length === 0) {
    throw new Error('requireRole requires at least one role');
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRoles = getUserRoles(req.user);
    const hasRequiredRole = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRequiredRole) {
      return res.status(403).json({
        message: 'Forbidden: insufficient permissions',
        requiredRoles: allowedRoles,
      });
    }

    next();
  };
};

export default requireRole;
