const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});

const prisma = new PrismaClient({
    adapter
});

console.log("Ticket:", typeof prisma.ticket);
console.log("Message:", typeof prisma.message);

module.exports = prisma;