// ============================================================
// Auth Controller
// ============================================================
// Handles user registration, login, and profile retrieval.
// Passwords are hashed with bcrypt. Auth uses JWT tokens.
// ============================================================

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const prisma = require("../config/db");

/**
 * POST /api/auth/register
 * Register a new citizen account.
 */
const register = async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, password, role } = req.body;

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "Email already registered." });
        }

        // Hash password
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Determine user role (defaults to CITIZEN if not specified, but allows ADMIN and WORKER)
        const validRoles = ["ADMIN", "WORKER"];
        const userRole = validRoles.includes(role) ? role : "CITIZEN";

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: userRole,
            },
            select: { id: true, name: true, email: true, role: true, createdAt: true },
        });

        // Generate JWT
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d",
        });

        res.status(201).json({
            message: "Registration successful!",
            token,
            user,
        });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ error: "Server error during registration." });
    }
};

/**
 * POST /api/auth/login
 * Login with email and password, returns JWT.
 */
const login = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        // Generate JWT
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d",
        });

        res.json({
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Server error during login." });
    }
};

/**
 * GET /api/auth/me
 * Get the currently authenticated user's profile.
 */
const getProfile = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                _count: { select: { issues: true } },
            },
        });

        res.json({ user });
    } catch (error) {
        console.error("Profile error:", error);
        res.status(500).json({ error: "Server error." });
    }
};

module.exports = { register, login, getProfile };
