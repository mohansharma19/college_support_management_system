
const prisma = require("../config/prisma");

// ================= GET DEVELOPER NOTIFICATIONS =================
const getDeveloperNotifications = async (req, res) => {
    try {
        const developerId = req.user.id;

        const notifications = await prisma.notification.findMany({
            where: {
                userId: developerId
            },
            include: {
                ticket: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        priority: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        const unreadCount = await prisma.notification.count({
            where: {
                userId: developerId,
                isRead: false
            }
        });

        return res.status(200).json({
            success: true,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error("Get Developer Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications"
        });
    }
};

// ================= MARK ONE NOTIFICATION AS READ =================
const markNotificationAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        const notification = await prisma.notification.findFirst({
            where: {
                id,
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
            where: { id },
            data: { isRead: true }
        });

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification: updatedNotification
        });

    } catch (error) {
        console.error("Mark Notification Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification"
        });
    }
};

// ================= MARK ALL NOTIFICATIONS AS READ =================
const markAllNotificationsAsRead = async (req, res) => {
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
        console.error("Mark All Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications"
        });
    }
};

module.exports = {
    getDeveloperNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
};
