// ============================================================
// Admin Controller
// ============================================================
// Admin-only endpoints for managing all issues,
// updating status/assignments, and generating analytics.
// ============================================================

const prisma = require("../config/db");

/**
 * GET /api/admin/issues
 * Get all issues with optional filters.
 * Query params: status, category, priority, search, page, limit
 * Excludes seed data (issues from citizen@example.com).
 */
const getAllIssues = async (req, res) => {
    try {
        const {
            status,
            category,
            priority,
            search,
            page = 1,
            limit = 20,
        } = req.query;

        // Find the seeded citizen user to exclude their issues
        const seededCitizen = await prisma.user.findUnique({
            where: { email: "citizen@example.com" },
        });

        // Build dynamic filter (exclude seed data)
        const where = {};
        
        // Exclude seed data (issues from citizen@example.com)
        if (seededCitizen) {
            where.userId = { not: seededCitizen.id };
        }
        
        // Add other filters (Prisma will AND them together)
        if (status) where.status = status;
        if (category) where.category = category;
        if (priority) where.priority = priority;
        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
                { address: { contains: search } },
            ];
        }

        const [issues, total] = await Promise.all([
            prisma.issue.findMany({
                where,
                include: {
                    user: {
                        select: { id: true, name: true, email: true },
                    },
                },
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
        console.error("Admin get issues error:", error);
        res.status(500).json({ error: "Failed to fetch issues." });
    }
};

const updateIssue = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, priority, assignedTo, adminNotes, workerId } = req.body;

        // Check issue exists
        const existing = await prisma.issue.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ error: "Issue not found." });
        }

        // Prevent admin from manually resolving via generic update
        if (status === "RESOLVED" && existing.status !== "RESOLVED") {
            return res.status(400).json({ error: "Cannot mark as resolved directly. Approve the proof instead." });
        }

        // ── Build update payload ─────────────────────────────────────────
        const data = {};
        if (status) data.status = status;
        if (priority) data.priority = priority;
        if (assignedTo !== undefined) data.assignedTo = assignedTo;
        if (adminNotes !== undefined) data.adminNotes = adminNotes;
        if (workerId !== undefined) {
            data.workerId = workerId === "" ? null : workerId;
        }

        const issue = await prisma.issue.update({
            where: { id },
            data,
            include: {
                user: {
                    select: { id: true, name: true, email: true },
                },
            },
        });

        res.json({
            message: "Issue updated successfully.",
            issue,
        });
    } catch (error) {
        console.error("Admin update issue error:", error);
        res.status(500).json({ error: "Failed to update issue." });
    }
};

/**
 * GET /api/admin/workers
 * List all users with the WORKER role.
 */
const getWorkers = async (req, res) => {
    try {
        const workers = await prisma.user.findMany({
            where: { role: "WORKER" },
            select: { id: true, name: true, email: true }
        });
        res.json({ workers });
    } catch (error) {
        console.error("Admin get workers error:", error);
        res.status(500).json({ error: "Failed to fetch workers." });
    }
};

/**
 * POST /api/admin/issues/:id/approve
 * Approve a proof and resolve the issue.
 */
const approveProof = async (req, res) => {
    try {
        const { id } = req.params;
        
        const existing = await prisma.issue.findUnique({ where: { id } });
        if (!existing || existing.status !== "PROOF_SUBMITTED") {
            return res.status(400).json({ error: "Issue must be in PROOF_SUBMITTED status to be approved." });
        }

        const issue = await prisma.issue.update({
            where: { id },
            data: { 
                status: "RESOLVED",
                resolvedAt: new Date(),
                resolvedBy: req.user.name
            },
            include: {
                user: { select: { id: true, name: true, email: true } },
            },
        });

        res.json({ message: "Proof approved successfully.", issue });
    } catch (error) {
        console.error("Approve proof error:", error);
        res.status(500).json({ error: "Failed to approve proof." });
    }
};

/**
 * POST /api/admin/issues/:id/reject
 * Reject a proof and send the issue back to IN_PROGRESS.
 */
const rejectProof = async (req, res) => {
    try {
        const { id } = req.params;
        
        const existing = await prisma.issue.findUnique({ where: { id } });
        if (!existing || existing.status !== "PROOF_SUBMITTED") {
            return res.status(400).json({ error: "Issue must be in PROOF_SUBMITTED status to be rejected." });
        }

        const issue = await prisma.issue.update({
            where: { id },
            data: { 
                status: "IN_PROGRESS",
                proofImageUrl: null,
                proofVideoUrl: null,
                proofNote: null,
            },
            include: {
                user: { select: { id: true, name: true, email: true } },
            },
        });

        res.json({ message: "Proof rejected. Issue is moved back to In Progress.", issue });
    } catch (error) {
        console.error("Reject proof error:", error);
        res.status(500).json({ error: "Failed to reject proof." });
    }
};

/**
 * GET /api/admin/analytics
 * Get aggregated statistics for the admin dashboard.
 * Returns: total issues, counts by status/category/priority, recent issues.
 * Excludes seed data (issues from citizen@example.com).
 */
const getAnalytics = async (req, res) => {
    try {
        // Find the seeded citizen user to exclude their issues
        const seededCitizen = await prisma.user.findUnique({
            where: { email: "citizen@example.com" },
        });

        // Filter to exclude seed data (only show real citizen issues)
        const whereFilter = seededCitizen
            ? { userId: { not: seededCitizen.id } }
            : {};

        // Run all queries in parallel for speed
        const [
            totalIssues,
            byStatus,
            byCategory,
            byPriority,
            recentIssues,
            todayCount,
            thisWeekCount,
        ] = await Promise.all([
            // Total count (excluding seed data)
            prisma.issue.count({ where: whereFilter }),

            // Group by status (excluding seed data)
            prisma.issue.groupBy({
                by: ["status"],
                where: whereFilter,
                _count: { status: true },
            }),

            // Group by category (excluding seed data)
            prisma.issue.groupBy({
                by: ["category"],
                where: whereFilter,
                _count: { category: true },
            }),

            // Group by priority (excluding seed data)
            prisma.issue.groupBy({
                by: ["priority"],
                where: whereFilter,
                _count: { priority: true },
            }),

            // Last 5 issues (excluding seed data)
            prisma.issue.findMany({
                where: whereFilter,
                take: 5,
                orderBy: { createdAt: "desc" },
                include: {
                    user: { select: { name: true } },
                },
            }),

            // Issues reported today (excluding seed data)
            prisma.issue.count({
                where: {
                    ...whereFilter,
                    createdAt: {
                        gte: new Date(new Date().setHours(0, 0, 0, 0)),
                    },
                },
            }),

            // Issues reported this week (excluding seed data)
            prisma.issue.count({
                where: {
                    ...whereFilter,
                    createdAt: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                    },
                },
            }),
        ]);

        // Calculate resolution rate
        const resolvedCount =
            byStatus.find((s) => s.status === "RESOLVED")?._count?.status || 0;
        const resolutionRate =
            totalIssues > 0 ? ((resolvedCount / totalIssues) * 100).toFixed(1) : 0;

        res.json({
            overview: {
                totalIssues,
                todayCount,
                thisWeekCount,
                resolutionRate: `${resolutionRate}%`,
            },
            byStatus: byStatus.map((s) => ({
                status: s.status,
                count: s._count.status,
            })),
            byCategory: byCategory.map((c) => ({
                category: c.category,
                count: c._count.category,
            })),
            byPriority: byPriority.map((p) => ({
                priority: p.priority,
                count: p._count.priority,
            })),
            recentIssues,
        });
    } catch (error) {
        console.error("Analytics error:", error);
        res.status(500).json({ error: "Failed to generate analytics." });
    }
};

module.exports = { getAllIssues, updateIssue, getAnalytics, getWorkers, approveProof, rejectProof };
