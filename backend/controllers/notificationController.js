
const prisma = require("../config/prisma");

// GET MY NOTIFICATIONS
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: {
                userId: req.user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications"
        });
    }
};


// MARK ONE NOTIFICATION AS READ
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        const notification = await prisma.notification.updateMany({
            where: {
                id,
                userId: req.user.id
            },
            data: {
                isRead: true
            }
        });

        if (notification.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });

    } catch (error) {
        console.error("Mark Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification"
        });
    }
};


// MARK ALL AS READ
const markAllAsRead = async (req, res) => {
    try {
        await prisma.notification.updateMany({
            where: {
                userId: req.user.id,
                isRead: false
            },
            data: {
                isRead: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        console.error("Mark All Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications"
        });
    }
};


// DELETE NOTIFICATION
const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await prisma.notification.deleteMany({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (deleted.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {
        console.error("Delete Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete notification"
        });
    }
};

module.exports = {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
};
