
const prisma = require("../config/prisma");

// ================= GET SUPPORT PROFILE =================
const getSupportProfile = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Support team only."
            });
        }

        const user = await prisma.user.findUnique({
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
                createdAt: true,
                supportProfile: {
                    select: {
                        id: true,
                        department: true,
                        designation: true,
                        isAvailable: true
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Support user not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Support profile fetched successfully",
            profile: user
        });

    } catch (error) {
        console.error("Get Support Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch support profile"
        });
    }
};


// ================= UPDATE SUPPORT PROFILE =================
const updateSupportProfile = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Support team only."
            });
        }

        const {
            name,
            phone,
            profileImage,
            department,
            designation,
            isAvailable
        } = req.body;

        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Support user not found"
            });
        }

        // Update User details
        const updatedUser = await prisma.user.update({
            where: {
                id: req.user.id
            },
            data: {
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(profileImage !== undefined && { profileImage })
            }
        });

        // Create or update Support profile
        const updatedSupport = await prisma.support.upsert({
            where: {
                userId: req.user.id
            },
            update: {
                ...(department !== undefined && { department }),
                ...(designation !== undefined && { designation }),
                ...(isAvailable !== undefined && { isAvailable })
            },
            create: {
                userId: req.user.id,
                department: department || null,
                designation: designation || null,
                isAvailable: isAvailable !== undefined
                    ? isAvailable
                    : true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Support profile updated successfully",
            profile: {
                id: updatedUser.id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                profileImage: updatedUser.profileImage,
                role: updatedUser.role,
                department: updatedSupport.department,
                designation: updatedSupport.designation,
                isAvailable: updatedSupport.isAvailable
            }
        });

    } catch (error) {
        console.error("Update Support Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update support profile"
        });
    }
};


module.exports = {
    getSupportProfile,
    updateSupportProfile
};
