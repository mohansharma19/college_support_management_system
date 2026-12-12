
const prisma = require("../config/prisma");

// UUID validation
const isValidUUID = (id) => {
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    return typeof id === "string" && uuidRegex.test(id);
};

// ==========================================
// ASSIGN TICKET TO DEVELOPER
// ==========================================

const assignTicket = async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { developerId } = req.body;

        // Check support role
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Only support team can assign tickets"
            });
        }

        // Validate IDs
        if (!isValidUUID(ticketId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID"
            });
        }

        if (!isValidUUID(developerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid developer ID"
            });
        }

        // Check ticket exists
        const ticket = await prisma.ticket.findUnique({
            where: {
                id: ticketId
            }
        });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        // Check developer exists
        const developer = await prisma.user.findUnique({
            where: {
                id: developerId
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });

        if (!developer || developer.role !== "developer") {
            return res.status(404).json({
                success: false,
                message: "Valid developer not found"
            });
        }

        // Update ticket assignment
        const updatedTicket = await prisma.ticket.update({
            where: {
                id: ticketId
            },
            data: {
                supportId: req.user.id,
                developerId: developerId
            },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                support: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                developer: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        // CREATE DEVELOPER NOTIFICATION
        const notification = await prisma.notification.create({
            data: {
                userId: developerId,
                ticketId: updatedTicket.id,
                title: "New Ticket Assigned",
                message: `A new ticket "${updatedTicket.title}" has been assigned to you.`,
                type: "ticket",
                isRead: false
            }
        });

        console.log("Developer notification created:", notification);

        return res.status(200).json({
            success: true,
            message: "Ticket assigned to developer successfully",
            ticket: updatedTicket
        });

    } catch (error) {
        console.error("Assign Ticket Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to assign ticket",
            error: error.message
        });
    }
};

module.exports = {
    assignTicket
};
