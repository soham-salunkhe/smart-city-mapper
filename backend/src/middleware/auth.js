// ============================================================
// JWT Authentication Middleware
// ============================================================
// Verifies the JWT token from the Authorization header.
// Usage:
//   router.get("/protected", authenticate, handler);
//   router.get("/admin-only", authenticate, requireAdmin, handler);
// ============================================================

const jwt = require("jsonwebtoken");
const prisma = require("../config/db");

/**
 * Verify JWT token and attach user to request.
 * Expects header: Authorization: Bearer <token>
 */
const authenticate = async (req, res, next) => {
    try {
        // 1. Extract token from header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Access denied. No token provided." });
        }

        const token = authHeader.split(" ")[1];

        // 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Find user in database
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true, name: true, email: true, role: true },
        });

        if (!user) {
            return res.status(401).json({ error: "User not found." });
        }

        // 4. Attach user to request object
        req.user = user;
        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ error: "Invalid token." });
        }
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Token expired." });
        }
        return res.status(500).json({ error: "Authentication failed." });
    }
};

/**
 * Require the authenticated user to have ADMIN role.
 * Must be used AFTER the `authenticate` middleware.
 */
const requireAdmin = (req, res, next) => {
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({ error: "Admin access required." });
    }
    next();
};

/**
 * Require the authenticated user to have WORKER role.
 * Must be used AFTER the `authenticate` middleware.
 */
const requireWorker = (req, res, next) => {
    if (req.user.role !== "WORKER") {
        return res.status(403).json({ error: "Worker access required." });
    }
    next();
};

module.exports = { authenticate, requireAdmin, requireWorker };
