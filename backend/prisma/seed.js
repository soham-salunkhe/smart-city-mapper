// ============================================================
// Database Seed Script
// ============================================================
// Creates a default admin user and sample issues for testing.
// Run: npm run db:seed  (or:  node prisma/seed.js)
// ============================================================

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// Sample issues around a default location (Mumbai, India)
const sampleIssues = [
    {
        title: "Large pothole on Main Street",
        description: "A dangerous pothole has formed near the intersection of Main St and 5th Ave. Multiple vehicles have been damaged.",
        category: "POTHOLE",
        latitude: 19.076,
        longitude: 72.8777,
        address: "Main Street & 5th Ave, Mumbai",
        priority: "HIGH",
    },
    {
        title: "Overflowing garbage bin at Central Park",
        description: "The garbage bin near the central park entrance has been overflowing for 3 days. Attracting stray animals.",
        category: "GARBAGE",
        latitude: 19.082,
        longitude: 72.881,
        address: "Central Park Entrance, Mumbai",
        priority: "MEDIUM",
    },
    {
        title: "Street light not working - Elm Street",
        description: "The street light at the corner of Elm St has been off for a week. Area is very dark and unsafe at night.",
        category: "BROKEN_LIGHT",
        latitude: 19.07,
        longitude: 72.87,
        address: "Elm Street Corner, Mumbai",
        priority: "HIGH",
    },
    {
        title: "Water pipe leak on Oak Avenue",
        description: "There is a visible water leak from an underground pipe. Water is flowing onto the road causing slippery conditions.",
        category: "WATER_LEAK",
        latitude: 19.085,
        longitude: 72.89,
        address: "Oak Avenue, Mumbai",
        priority: "CRITICAL",
    },
    {
        title: "Cracked road surface near school zone",
        description: "The road near City Public School has multiple cracks and uneven surfaces. Dangerous for children walking to school.",
        category: "ROAD_DAMAGE",
        latitude: 19.075,
        longitude: 72.865,
        address: "Near City Public School, Mumbai",
        priority: "HIGH",
        status: "IN_PROGRESS",
        assignedTo: "Roads Department",
    },
    {
        title: "Illegal construction noise at midnight",
        description: "Construction work happening between 11 PM and 4 AM near residential area. Violating noise pollution norms.",
        category: "NOISE",
        latitude: 19.09,
        longitude: 72.875,
        address: "Residential Block C, Mumbai",
        priority: "MEDIUM",
    },
    {
        title: "Manhole cover missing on Park Road",
        description: "A manhole cover is missing on Park Road. Very dangerous for pedestrians and vehicles, especially at night.",
        category: "OTHER",
        latitude: 19.068,
        longitude: 72.883,
        address: "Park Road, Mumbai",
        priority: "CRITICAL",
        status: "IN_PROGRESS",
        assignedTo: "Maintenance Department",
    },
    {
        title: "Garbage dump near water supply",
        description: "Garbage is being dumped near the main water supply pipeline. Health hazard for the entire neighborhood.",
        category: "GARBAGE",
        latitude: 19.078,
        longitude: 72.895,
        address: "Water Supply Zone, Mumbai",
        priority: "CRITICAL",
        status: "RESOLVED",
    },
    {
        title: "Flickering street lights on MG Road",
        description: "Multiple street lights on MG Road are flickering intermittently, reducing visibility for drivers.",
        category: "BROKEN_LIGHT",
        latitude: 19.073,
        longitude: 72.872,
        address: "MG Road, Mumbai",
        priority: "LOW",
    },
    {
        title: "Small pothole forming near bus stop",
        description: "A small pothole is starting to form near the central bus stop. Needs repair before it gets worse.",
        category: "POTHOLE",
        latitude: 19.088,
        longitude: 72.868,
        address: "Central Bus Stop, Mumbai",
        priority: "LOW",
        status: "RESOLVED",
    },
];

async function main() {
    console.log("🌱 Seeding database...\n");

    // 1. Create admin user
    const adminPassword = await bcrypt.hash("admin123", 12);
    const admin = await prisma.user.upsert({
        where: { email: "admin@smartcity.com" },
        update: {},
        create: {
            name: "City Admin",
            email: "admin@smartcity.com",
            password: adminPassword,
            role: "ADMIN",
        },
    });
    console.log(`✅ Admin user created: ${admin.email} (password: admin123)`);

    // 2. Create citizen user
    const citizenPassword = await bcrypt.hash("citizen123", 12);
    const citizen = await prisma.user.upsert({
        where: { email: "citizen@example.com" },
        update: {},
        create: {
            name: "John Citizen",
            email: "citizen@example.com",
            password: citizenPassword,
            role: "CITIZEN",
        },
    });
    console.log(`✅ Citizen user created: ${citizen.email} (password: citizen123)`);

    // 3. Create sample issues
    for (const issueData of sampleIssues) {
        await prisma.issue.create({
            data: {
                ...issueData,
                status: issueData.status || "PENDING",
                userId: citizen.id,
            },
        });
    }
    console.log(`✅ Created ${sampleIssues.length} sample issues\n`);

    console.log("🎉 Seed completed! You can now login with:");
    console.log("   Admin:   admin@smartcity.com / admin123");
    console.log("   Citizen: citizen@example.com / citizen123\n");
}

main()
    .catch((e) => {
        console.error("❌ Seed error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
