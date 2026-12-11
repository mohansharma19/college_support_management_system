
require("dotenv").config();

const prisma = require("./config/prisma");

async function testConnection() {
    try {
        await prisma.$connect();
        console.log("PostgreSQL Connected Successfully");
    } catch (error) {
        console.error("Database Connection Failed:", error.message);
    } finally {
        await prisma.$disconnect();
    }
}

testConnection();
