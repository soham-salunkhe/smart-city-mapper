// ============================================================
// Express Server — Smart City Mapper API
// ============================================================
// Entry point for the backend. Configures middleware,
// mounts routes, and starts the HTTP server.
// ============================================================

require("dotenv").config();
console.log("Loaded JWT_SECRET:", process.env.JWT_SECRET ? "Yes" : "No");
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────

// Enable CORS for frontend (Vite dev server runs on :5173)
app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "http://localhost:3000",
            "https://smart-city-mapper.vercel.app",
            process.env.FRONTEND_URL
        ].filter(Boolean),
        credentials: true,
    })
);

// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files as static assets
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ─── Routes ─────────────────────────────────────────────────

app.use("/api/auth", require("./routes/auth"));
app.use("/api/issues", require("./routes/issues"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/worker", require("./routes/worker"));

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Error Handling ─────────────────────────────────────────

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: "Route not found." });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error." });
});

// ─── Start Server ───────────────────────────────────────────

app.listen(PORT, () => {
    console.log(`\n🏙️  Smart City Mapper API`);
    console.log(`   Server running on http://localhost:${PORT}`);
    console.log(`   Health check:     http://localhost:${PORT}/api/health\n`);
});
