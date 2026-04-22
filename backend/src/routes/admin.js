// ============================================================
// Admin Routes
// ============================================================

const express = require("express");
const { getAllIssues, updateIssue, getAnalytics, getWorkers, approveProof, rejectProof } = require("../controllers/adminController");
const { authenticate, requireAdmin } = require("../middleware/auth");
const { uploadProof } = require("../middleware/upload");

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// GET /api/admin/issues — Get all issues (with filters)
router.get("/issues", getAllIssues);

// PATCH /api/admin/issues/:id — Update an issue (status, priority, assignment)
router.patch("/issues/:id", updateIssue);

// GET /api/admin/workers — List all workers
router.get("/workers", getWorkers);

// POST /api/admin/issues/:id/approve — Approve proof and resolve issue
router.post("/issues/:id/approve", approveProof);

// POST /api/admin/issues/:id/reject — Reject proof and revert to IN_PROGRESS
router.post("/issues/:id/reject", rejectProof);

// GET /api/admin/analytics — Get dashboard analytics
router.get("/analytics", getAnalytics);

module.exports = router;
