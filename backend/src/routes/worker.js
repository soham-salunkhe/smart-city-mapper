// ============================================================
// Worker Routes
// ============================================================

const express = require("express");
const { getAssignedIssues, submitProof } = require("../controllers/workerController");
const { authenticate, requireWorker } = require("../middleware/auth");
const { uploadProof } = require("../middleware/upload");

const router = express.Router();

// All worker routes require authentication + WORKER role
router.use(authenticate, requireWorker);

// GET /api/worker/issues — Get issues assigned to the logged in worker
router.get("/issues", getAssignedIssues);

// PATCH /api/worker/issues/:id/proof — Upload proof image/video and description
router.patch(
    "/issues/:id/proof",
    uploadProof.fields([
        { name: "proofImage", maxCount: 1 },
        { name: "proofVideo", maxCount: 1 },
    ]),
    submitProof
);

module.exports = router;
