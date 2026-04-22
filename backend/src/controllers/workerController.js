// ============================================================
// Worker Controller
// ============================================================

const prisma = require("../config/db");

/**
 * GET /api/worker/issues
 * Get all issues assigned to the current worker.
 */
const getAssignedIssues = async (req, res) => {
    try {
        const issues = await prisma.issue.findMany({
            where: { workerId: req.user.id },
            include: {
                user: { select: { name: true } },
            },
            orderBy: { updatedAt: "desc" },
        });

        res.json({ issues });
    } catch (error) {
        console.error("Worker get issues error:", error);
        res.status(500).json({ error: "Failed to fetch assigned issues." });
    }
};

/**
 * PATCH /api/worker/issues/:id/proof
 * Submit proof for an assigned issue.
 * Transition status from IN_PROGRESS -> PROOF_SUBMITTED
 */
const submitProof = async (req, res) => {
    try {
        const { id } = req.params;
        const { proofNote } = req.body;

        // Check issue exists & is assigned to this worker
        const existing = await prisma.issue.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({ error: "Issue not found." });
        }
        if (existing.workerId !== req.user.id) {
            return res.status(403).json({ error: "Not authorized to submit proof for this issue." });
        }

        // Require proof image
        if (!req.files || !req.files.proofImage || req.files.proofImage.length === 0) {
            return res.status(400).json({ error: "Proof image is required." });
        }

        // Block overwriting if already submitted
        if (existing.status === "PROOF_SUBMITTED" || existing.status === "RESOLVED") {
            return res.status(400).json({ error: "Proof already submitted or issue resolved." });
        }

        // Build data
        const data = {
            status: "PROOF_SUBMITTED",
            proofImageUrl: `/uploads/${req.files.proofImage[0].filename}`,
        };

        if (req.files?.proofVideo?.length > 0) {
            data.proofVideoUrl = `/uploads/${req.files.proofVideo[0].filename}`;
        }
        if (proofNote) {
            data.proofNote = proofNote;
        }

        const issue = await prisma.issue.update({
            where: { id },
            data,
        });

        res.json({
            message: "Proof submitted successfully. Waiting for admin approval.",
            issue,
        });
    } catch (error) {
        console.error("Submit proof error:", error);
        res.status(500).json({ error: "Failed to submit proof." });
    }
};

module.exports = { getAssignedIssues, submitProof };
