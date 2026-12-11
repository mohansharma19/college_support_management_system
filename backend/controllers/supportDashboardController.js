
const prisma = require("../config/prisma");

// UUID validation
const isValidUUID = (id) => {
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    return typeof id === "string" && uuidRegex.test(id);
};

// ==========================================
// 1. SUPPORT DASHBOARD
// ==========================================

const getSupportDashboard = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const supportId = req.user.id;

        const [
            totalTickets,
            pendingTickets,
            inProgressTickets,
            resolvedTickets,
            myAssignedTickets
        ] = await Promise.all([
            prisma.ticket.count(),

            prisma.ticket.count({
                where: {
                    status: {
                        in: ["open", "pending"]
                    }
                }
            }),

            prisma.ticket.count({
                where: {
                    status: "inprogress"
                }
            }),

            prisma.ticket.count({
                where: {
                    status: "resolved"
                }
            }),

            prisma.ticket.count({
                where: { supportId }
            })
        ]);

        return res.status(200).json({
            success: true,
            message: "Support dashboard fetched successfully",
            stats: {
                totalTickets,
                pendingTickets,
                inProgressTickets,
                resolvedTickets,
                myAssignedTickets
            }
        });

    } catch (error) {
        console.error("Support Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch support dashboard",
            error: error.message
        });
    }
};


// ==========================================
// 2. GET ALL TICKETS
// ==========================================

const getAllTickets = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const tickets = await prisma.ticket.findMany({
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        profileImage: true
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
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            total: tickets.length,
            tickets
        });

    } catch (error) {
        console.error("Get All Tickets Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch tickets",
            error: error.message
        });
    }
};


// ==========================================
// 3. GET MY ASSIGNED TICKETS
// ==========================================

const getMyTickets = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const supportId = req.user.id;

        const tickets = await prisma.ticket.findMany({
            where: { supportId },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        profileImage: true
                    }
                },
                developer: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            total: tickets.length,
            tickets
        });

    } catch (error) {
        console.error("Get My Tickets Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch assigned tickets",
            error: error.message
        });
    }
};


// ==========================================
// 4. GET TICKET DETAILS
// ==========================================

const getTicketDetails = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid or missing ticket ID",
                receivedId: id || null
            });
        }

        const ticket = await prisma.ticket.findUnique({
            where: { id },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        profileImage: true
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
                },
                messages: {
                    orderBy: {
                        createdAt: "asc"
                    },
                    include: {
                        sender: {
                            select: {
                                id: true,
                                name: true,
                                role: true,
                                profileImage: true
                            }
                        }
                    }
                }
            }
        });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Ticket details fetched successfully",
            ticket
        });

    } catch (error) {
        console.error("Ticket Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch ticket details",
            error: error.message,
            code: error.code || null
        });
    }
};


// ==========================================
// 5. UPDATE TICKET STATUS + NOTIFICATION
// ==========================================

const updateTicketStatus = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "open",
            "pending",
            "inprogress",
            "resolved"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket status",
                allowedStatuses
            });
        }

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid or missing ticket ID"
            });
        }

        const existingTicket = await prisma.ticket.findUnique({
            where: { id }
        });

        if (!existingTicket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        const updatedTicket = await prisma.$transaction(async (tx) => {
            const ticket = await tx.ticket.update({
                where: { id },
                data: { status }
            });

            if (
                existingTicket.developerId &&
                existingTicket.status !== status
            ) {
                await tx.notification.create({
                    data: {
                        userId: existingTicket.developerId,
                        ticketId: existingTicket.id,
                        title: "Ticket Status Updated",
                        message: `Support team changed ticket "${existingTicket.title}" status to ${status}.`,
                        type: "ticket"
                    }
                });
            }

            return ticket;
        });

        return res.status(200).json({
            success: true,
            message: "Ticket status updated successfully",
            ticket: updatedTicket
        });

    } catch (error) {
        console.error("Update Ticket Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update ticket status",
            error: error.message
        });
    }
};


// ==========================================
// 6. GET ALL DEVELOPERS
// ==========================================

const getSupportDevelopers = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const developers = await prisma.user.findMany({
            where: {
                role: "developer"
            },
            select: {
                id: true,
                name: true,
                email: true
            },
            orderBy: {
                name: "asc"
            }
        });

        return res.status(200).json({
            success: true,
            total: developers.length,
            developers
        });

    } catch (error) {
        console.error("Get Developers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch developers",
            error: error.message
        });
    }
};


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    getSupportDashboard,
    getAllTickets,
    getMyTickets,
    getTicketDetails,
    updateTicketStatus,
    getSupportDevelopers
};
