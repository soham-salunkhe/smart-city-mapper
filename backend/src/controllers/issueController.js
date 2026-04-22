// ============================================================
// Issue Controller (Citizen-Facing)
// ============================================================
// Handles creating issues, fetching user's own issues,
// and viewing single issue details.
// ============================================================

const { validationResult } = require("express-validator");
const prisma = require("../config/db");

/**
 * POST /api/issues
 * Create a new city issue report.
 * Accepts multipart form data with optional image uploads.
 */
const createIssue = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { title, description, category, latitude, longitude, address } = req.body;

        // Collect uploaded file paths as comma-separated string
        const images = req.files
            ? req.files.map((file) => `/uploads/${file.filename}`).join(',')
            : '';

        const issue = await prisma.issue.create({
            data: {
                title,
                description,
                category: category || "OTHER",
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                address: address || null,
                images,
                userId: req.user.id,
            },
            include: {
                user: {
                    select: { id: true, name: true, email: true },
                },
            },
        });

        res.status(201).json({
            message: "Issue reported successfully!",
            issue,
        });
    } catch (error) {
        console.error("Create issue error:", error);
        res.status(500).json({ error: "Failed to create issue." });
    }
};

/**
 * GET /api/issues/my
 * Get all issues reported by the currently logged-in user.
 */
const getMyIssues = async (req, res) => {
    try {
        const { status, category, page = 1, limit = 10 } = req.query;

        const where = { userId: req.user.id };
        if (status) where.status = status;
        if (category) where.category = category;

        const [issues, total] = await Promise.all([
            prisma.issue.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (parseInt(page) - 1) * parseInt(limit),
                take: parseInt(limit),
            }),
            prisma.issue.count({ where }),
        ]);

        res.json({
            issues,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    } catch (error) {
        console.error("Get my issues error:", error);
        res.status(500).json({ error: "Failed to fetch issues." });
    }
};

/**
 * GET /api/issues/:id
 * Get a single issue by ID (only the reporter or an admin can view).
 */
const getIssueById = async (req, res) => {
    try {
        const issue = await prisma.issue.findUnique({
            where: { id: req.params.id },
            include: {
                user: {
                    select: { id: true, name: true, email: true },
                },
            },
        });

        if (!issue) {
            return res.status(404).json({ error: "Issue not found." });
        }

        // Only allow the reporter or an admin to view
        if (issue.userId !== req.user.id && req.user.role !== "ADMIN") {
            return res.status(403).json({ error: "Access denied." });
        }

        res.json({ issue });
    } catch (error) {
        console.error("Get issue error:", error);
        res.status(500).json({ error: "Failed to fetch issue." });
    }
};

module.exports = { createIssue, getMyIssues, getIssueById };
