const prisma = require("../config/prisma");

// GET ALL STUDENTS
const getAllStudents = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const students = await prisma.user.findMany({
            where: {
                role: "student"
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                profileImage: true,
                isActive: true,
                createdAt: true,
                studentTickets: {
                    select: {
                        id: true,
                        status: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        const formattedStudents = students.map((student) => {
            const totalTickets = student.studentTickets.length;

            const activeTickets = student.studentTickets.filter(
                (ticket) =>
                    ticket.status !== "resolved" &&
                    ticket.status !== "closed"
            ).length;

            return {
                ...student,
                totalTickets,
                activeTickets
            };
        });

        res.status(200).json({
            success: true,
            count: formattedStudents.length,
            students: formattedStudents
        });

    } catch (error) {
        console.error("Get Students Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch students"
        });
    }
};


// GET STUDENT DETAILS
const getStudentDetails = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const student = await prisma.user.findFirst({
            where: {
                id: req.params.id,
                role: "student"
            },
            include: {
                studentTickets: {
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const { password, ...studentData } = student;

        res.status(200).json({
            success: true,
            student: studentData
        });

    } catch (error) {
        console.error("Get Student Details Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch student details"
        });
    }
};


module.exports = {
    getAllStudents,
    getStudentDetails
};