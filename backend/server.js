
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");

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

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        console.log("Connecting to MongoDB...");

        await connectDB();

        console.log("Database connected. Starting server...");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.log("Startup Error:", error.message);
    }
};

startServer();
