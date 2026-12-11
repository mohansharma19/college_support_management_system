
const prisma = require("../config/prisma");

// GET MY TICKETS
const getMyTickets = async (req, res) => {
    try {
        const tickets = await prisma.ticket.findMany({
            where: {
                studentId: req.user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets
        });

    } catch (error) {
        console.error("Get My Tickets Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch tickets",
            error: error.message
        });
    }
};

module.exports = { getMyTickets };
