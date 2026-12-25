
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Accès interdit. Vous n'avez pas les autorisations nécessaires."
            });
        }

        next();
    };
};

module.exports = roleMiddleware;
