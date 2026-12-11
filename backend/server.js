
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const prisma = require("./config/prisma");
const authRoute = require("./routes/authRoute");
const riseTicketRoute = require("./routes/riseTicketRoute");
const myTicketRoute = require("./routes/myTicketRoute");

const profileRoute = require("./routes/profileRoute");
const notificationRoute = require("./routes/notificationRoute");
const supportDashboardRoute = require("./routes/supportDashboardRoute");
const supportProfileRoute = require("./routes/supportProfileRoute");
const supportStudentRoute = require("./routes/supportStudentRoute");
const supportNotificationRoute = require("./routes/supportNotificationRoute");
const developerRoute = require("./routes/developerRoute");
const ticketRoute = require("./routes/ticketRoute");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Root Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "College Support Management Backend is running"
    });
});

// Auth Routes
app.use("/api/auth", authRoute);
app.use("/api/ticket", riseTicketRoute);

app.use("/api/my-tickets", myTicketRoute);

app.use("/api/profile", profileRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/support", supportDashboardRoute);
app.use("/api/support/profile", supportProfileRoute);
app.use("/api/support", supportStudentRoute);
app.use("/api/support/notifications", supportNotificationRoute);
app.use("/api/developer", developerRoute);
app.use("/api/tickets", ticketRoute);

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        console.log("Connecting to PostgreSQL...");

        await prisma.$connect();

        console.log("PostgreSQL connected successfully.");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Startup Error:", error.message);
        process.exit(1);
    }
};

startServer();

// Graceful shutdown
process.on("SIGINT", async () => {
    await prisma.$disconnect();
    process.exit(0);
});

process.on("SIGTERM", async () => {
    await prisma.$disconnect();
    process.exit(0);
});
