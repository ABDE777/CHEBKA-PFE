const normalizeRoles = (roles) => [...new Set(roles.flat().filter(Boolean))];

const collectUserRoles = (user) => {
  if (!user) return [];
  const tokenRoles = Array.isArray(user.roles) ? user.roles : [];
  const dbRoles = [user.global_role, user.role].filter(Boolean);
  return normalizeRoles([...tokenRoles, ...dbRoles]);
};

const requirePremiumOrRole = (...allowedRoles) => {
  const roles = normalizeRoles(allowedRoles);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const hasPremiumTier = ['premium', 'enterprise'].includes(req.user.subscription_tier);
    const userRoles = collectUserRoles(req.user);
    const hasAllowedRole = roles.some((role) => userRoles.includes(role));

    if (!hasPremiumTier && !hasAllowedRole) {
      return res.status(403).json({
        message: 'This feature requires a premium subscription or elevated role access.',
        required_tier: 'premium',
        required_roles: roles,
      });
    }

    next();
  };
};

export default requirePremiumOrRole;
