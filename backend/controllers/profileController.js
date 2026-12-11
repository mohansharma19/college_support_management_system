
const prisma = require("../config/prisma");

// GET LOGGED-IN STUDENT PROFILE
const getMyProfile = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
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

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Profile not found"
            });
        }

        if (user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can access this profile"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        console.error("Get Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
};


// UPDATE LOGGED-IN STUDENT PROFILE
const updateMyProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name is required"
            });
        }

        const existingUser = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, role: true }
        });

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (existingUser.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can update this profile"
            });
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                name: name.trim(),
                phone: phone?.trim() || null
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

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });
    } catch (error) {
        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile
};
