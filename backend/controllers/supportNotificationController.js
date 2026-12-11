
const prisma = require("../config/prisma");

// GET SUPPORT NOTIFICATIONS
const getSupportNotifications = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const notifications = await prisma.notification.findMany({
            where: {
                userId: req.user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        const unreadCount = notifications.filter(
            notification => !notification.isRead
        ).length;

        return res.status(200).json({
            success: true,
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error("Support Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications"
        });
    }
};


// MARK SINGLE NOTIFICATION AS READ
const markNotificationRead = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const notification = await prisma.notification.findFirst({
            where: {
                id: req.params.id,
                userId: req.user.id
            }
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        const updatedNotification = await prisma.notification.update({
            where: {
                id: notification.id
            },
            data: {
                isRead: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification: updatedNotification
        });

    } catch (error) {
        console.error("Mark Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification"
        });
    }
};


// MARK ALL NOTIFICATIONS AS READ
const markAllNotificationsRead = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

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
        console.error("Mark All Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications"
        });
    }
};


// DELETE NOTIFICATION
const deleteNotification = async (req, res) => {
    try {
        if (req.user.role !== "support") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        const notification = await prisma.notification.findFirst({
            where: {
                id: req.params.id,
                userId: req.user.id
            }
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        await prisma.notification.delete({
            where: {
                id: notification.id
            }
        });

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
    getSupportNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification
};
