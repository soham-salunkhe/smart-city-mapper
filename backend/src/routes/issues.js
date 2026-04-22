// ============================================================
// Issue Routes (Citizen-Facing)
// ============================================================

const express = require("express");
const { body } = require("express-validator");
const { createIssue, getMyIssues, getIssueById } = require("../controllers/issueController");
const { authenticate } = require("../middleware/auth");
const upload = require("../middleware/upload").upload;

const router = express.Router();

// All issue routes require authentication
router.use(authenticate);

// POST /api/issues — Create a new issue (with optional image uploads)
router.post(
    "/",
    upload.array("images", 5),
    [
        body("title").trim().notEmpty().withMessage("Title is required."),
        body("description").trim().notEmpty().withMessage("Description is required."),
        body("latitude").isFloat().withMessage("Valid latitude is required."),
        body("longitude").isFloat().withMessage("Valid longitude is required."),
    ],
    createIssue
);

// GET /api/issues/my — Get current user's issues
router.get("/my", getMyIssues);

// GET /api/issues/:id — Get a specific issue
router.get("/:id", getIssueById);

module.exports = router;
