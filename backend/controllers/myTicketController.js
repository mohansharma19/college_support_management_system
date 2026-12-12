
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

// UPDATE MY TICKET
const updateMyTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, priority } = req.body;

        // Find ticket belonging to logged-in student
        const existingTicket = await prisma.ticket.findFirst({
            where: {
                id: id,
                studentId: req.user.id
            }
        });

        if (!existingTicket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        // Resolved/closed tickets cannot be edited
        if (
            existingTicket.status?.toLowerCase() === "resolved" ||
            existingTicket.status?.toLowerCase() === "closed"
        ) {
            return res.status(400).json({
                success: false,
                message: "Resolved ticket cannot be edited"
            });
        }

        // Validate required fields
        if (!title || !description || !category || !priority) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Update database
        const updatedTicket = await prisma.ticket.update({
            where: {
                id: id
            },
            data: {
                title,
                description,
                category,
                priority
            }
        });

        return res.status(200).json({
            success: true,
            message: "Ticket updated successfully",
            ticket: updatedTicket
        });

    } catch (error) {
        console.error("Update Ticket Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update ticket",
            error: error.message
        });
    }
};

module.exports = {
    getMyTickets,
    updateMyTicket
};
