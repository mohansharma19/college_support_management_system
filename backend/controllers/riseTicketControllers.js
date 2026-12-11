
const prisma = require("../config/prisma");

// ================= RAISE TICKET =================
const createTicket = async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;

        // Required fields validation
        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: "Title and description are required"
            });
        }

        // Only student can raise ticket
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can raise tickets"
            });
        }

        // Create ticket
        const ticket = await prisma.ticket.create({
            data: {
                title: title.trim(),
                description: description.trim(),
                category: category || null,
                priority: priority || "low",

                studentId: req.user.id
            },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        });

        return res.status(201).json({
            success: true,
            message: "Ticket raised successfully",
            ticket
        });

    } catch (error) {
        console.error("Create Ticket Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to raise ticket",
            error: error.message
        });
    }
};

module.exports = {
    createTicket
};
