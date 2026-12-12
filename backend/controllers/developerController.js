
const prisma = require("../config/prisma");
const bcrypt = require("bcrypt");

// UUID validation
const isValidUUID = (id) => {
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    return typeof id === "string" && uuidRegex.test(id);
};

// Allowed developer statuses
const ALLOWED_STATUSES = ["pending", "inprogress", "resolved"];


// ==========================================
// 1. DEVELOPER DASHBOARD
// ==========================================

const getDeveloperDashboard = async (req, res) => {
    try {
        const developerId = req.user.id;

        const [
            totalAssignedTickets,
            pendingTickets,
            inProgressTickets,
            resolvedTickets,
            highPriorityTickets
        ] = await Promise.all([
            prisma.ticket.count({
                where: { developerId }
            }),

            prisma.ticket.count({
                where: {
                    developerId,
                    status: { in: ["open", "pending"] }
                }
            }),

            prisma.ticket.count({
                where: {
                    developerId,
                    status: "inprogress"
                }
            }),

            prisma.ticket.count({
                where: {
                    developerId,
                    status: "resolved"
                }
            }),

            prisma.ticket.count({
                where: {
                    developerId,
                    priority: "high",
                    status: { not: "resolved" }
                }
            })
        ]);

        const recentTickets = await prisma.ticket.findMany({
            where: { developerId },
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
                        name: true
                    }
                }
            },
            orderBy: {
                updatedAt: "desc"
            },
            take: 5
        });

        return res.status(200).json({
            success: true,
            message: "Developer dashboard fetched successfully",
            stats: {
                totalAssignedTickets,
                pendingTickets,
                inProgressTickets,
                resolvedTickets,
                fixedTickets: resolvedTickets,
                highPriorityTickets
            },
            recentTickets
        });

    } catch (error) {
        console.error("Developer Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch developer dashboard"
        });
    }
};


// ==========================================
// 2. GET ASSIGNED TICKETS
// ==========================================

const getAssignedTickets = async (req, res) => {
    try {
        const developerId = req.user.id;

        const tickets = await prisma.ticket.findMany({
            where: { developerId },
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
        console.error("Assigned Tickets Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch assigned tickets"
        });
    }
};


// ==========================================
// 3. GET TICKET DETAILS
// ==========================================

const getDeveloperTicketDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const developerId = req.user.id;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID"
            });
        }

        const ticket = await prisma.ticket.findFirst({
            where: {
                id,
                developerId
            },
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
                message: "Ticket not found or not assigned to you"
            });
        }

        return res.status(200).json({
            success: true,
            ticket
        });

    } catch (error) {
        console.error("Developer Ticket Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch ticket details"
        });
    }
};


// ==========================================
// 4. UPDATE DEVELOPER TICKET STATUS
// ==========================================

const updateDeveloperTicketStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const developerId = req.user.id;

        // Validate ticket ID
        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID"
            });
        }

        // Validate status
        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Allowed statuses: pending, inprogress, resolved"
            });
        }

        // Find assigned ticket
        const existingTicket = await prisma.ticket.findFirst({
            where: {
                id,
                developerId
            }
        });

        if (!existingTicket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found or not assigned to you"
            });
        }

        // Already resolved
        if (existingTicket.status === "resolved") {
            return res.status(400).json({
                success: false,
                message: "This ticket is already resolved"
            });
        }

        // Same status
        if (existingTicket.status === status) {
            return res.status(200).json({
                success: true,
                message: "Ticket already has this status",
                ticket: existingTicket
            });
        }

        // Update ticket and create notifications together
        const result = await prisma.$transaction(async (tx) => {

            // Update ticket
            const updatedTicket = await tx.ticket.update({
                where: { id },
                data: { status },
                include: {
                    student: {
                        select: {
                            id: true,
                            name: true
                        }
                    },
                    support: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            });

            // ==================================
            // STUDENT NOTIFICATION
            // ==================================

            if (updatedTicket.student?.id) {
                await tx.notification.create({
                    data: {
                        userId: updatedTicket.student.id,
                        ticketId: updatedTicket.id,
                        title: "Ticket Status Updated",
                        message: `Your ticket "${updatedTicket.title}" status has been updated to ${status}.`,
                        type: "ticket",
                        isRead: false
                    }
                });
            }

            // ==================================
            // SUPPORT NOTIFICATION
            // ==================================

            if (
                status === "resolved" &&
                existingTicket.supportId
            ) {
                await tx.notification.create({
                    data: {
                        userId: existingTicket.supportId,
                        ticketId: existingTicket.id,
                        title: "Ticket Resolved Successfully",
                        message: `Developer has resolved ticket: ${existingTicket.title}`,
                        type: "ticket",
                        isRead: false
                    }
                });
            }

            return updatedTicket;
        });

        return res.status(200).json({
            success: true,
            message: `Ticket status updated to ${status}`,
            ticket: result
        });

    } catch (error) {
        console.error("Developer Status Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update ticket status"
        });
    }
};


// ==========================================
// 5. ADD TECHNICAL COMMENT
// ==========================================

const addDeveloperComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { message } = req.body;
        const developerId = req.user.id;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID"
            });
        }

        if (
            !message ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment is required"
            });
        }

        const ticket = await prisma.ticket.findFirst({
            where: {
                id,
                developerId
            }
        });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found or not assigned to you"
            });
        }

        const newMessage = await prisma.message.create({
            data: {
                ticketId: id,
                senderId: developerId,
                message: message.trim()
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
        });

        // Notify support about new developer comment
        if (ticket.supportId) {
            await prisma.notification.create({
                data: {
                    userId: ticket.supportId,
                    ticketId: ticket.id,
                    title: "New Developer Comment",
                    message: `New comment on ticket: ${ticket.title}`,
                    type: "ticket"
                }
            });
        }

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: newMessage
        });

    } catch (error) {
        console.error("Developer Comment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add comment"
        });
    }
};


// ==========================================
// 6. GET DEVELOPER PROFILE
// ==========================================

const getDeveloperProfile = async (req, res) => {
    try {
        const developer = await prisma.user.findUnique({
            where: {
                id: req.user.id
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                profileImage: true,
                role: true,
                createdAt: true
            }
        });

        if (!developer) {
            return res.status(404).json({
                success: false,
                message: "Developer not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: developer
        });

    } catch (error) {
        console.error("Developer Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch developer profile"
        });
    }
};


// ==========================================
// 7. UPDATE DEVELOPER PROFILE
// ==========================================

const updateDeveloperProfile = async (req, res) => {
    try {
        const { name, phone, profileImage } = req.body;
        const data = {};

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !name.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Valid name is required"
                });
            }

            data.name = name.trim();
        }

        if (phone !== undefined) {
            data.phone = phone;
        }

        if (profileImage !== undefined) {
            data.profileImage = profileImage;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No profile data provided"
            });
        }

        const updatedDeveloper = await prisma.user.update({
            where: {
                id: req.user.id
            },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                profileImage: true,
                role: true,
                createdAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedDeveloper
        });

    } catch (error) {
        console.error("Update Developer Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};


// ==========================================
// 8. CHANGE DEVELOPER PASSWORD
// ==========================================

const changeDeveloperPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 6
        ) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters"
            });
        }

        const developer = await prisma.user.findUnique({
            where: {
                id: req.user.id
            }
        });

        if (!developer) {
            return res.status(404).json({
                success: false,
                message: "Developer not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            developer.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const hashedPassword = await bcrypt.hash(
            newPassword,
            10
        );

        await prisma.user.update({
            where: {
                id: req.user.id
            },
            data: {
                password: hashedPassword
            }
        });

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Developer Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to change password"
        });
    }
};


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    getDeveloperDashboard,
    getAssignedTickets,
    getDeveloperTicketDetails,
    updateDeveloperTicketStatus,
    addDeveloperComment,
    getDeveloperProfile,
    updateDeveloperProfile,
    changeDeveloperPassword
};
