
import React, { useEffect, useState } from "react";
import {
    Bell,
    Ticket,
    CheckCircle,
    MessageCircle,
    AlertCircle,
    Trash2,
    Check,
    CheckCheck,
    Filter
} from "lucide-react";

import API from "../../services/api";

const Notification = () => {
    const [filter, setFilter] = useState("All");
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    // Fetch notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/notifications");

            setNotifications(
                response.data.notifications || []
            );
        } catch (err) {
            console.error("Fetch Notifications Error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load notifications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    // Format date
    const formatTime = (date) => {
        if (!date) return "";

        const notificationDate = new Date(date);

        if (Number.isNaN(notificationDate.getTime())) {
            return "";
        }

        return notificationDate.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // Icons
    const getIcon = (type) => {
        switch (type) {
            case "ticket":
                return <Ticket size={20} />;
            case "progress":
                return <AlertCircle size={20} />;
            case "success":
                return <CheckCircle size={20} />;
            case "message":
                return <MessageCircle size={20} />;
            case "warning":
                return <Bell size={20} />;
            default:
                return <Bell size={20} />;
        }
    };

    // Icon styles
    const getIconStyle = (type) => {
        switch (type) {
            case "ticket":
                return "bg-blue-100 text-blue-600";
            case "progress":
                return "bg-purple-100 text-purple-600";
            case "success":
                return "bg-green-100 text-green-600";
            case "message":
                return "bg-indigo-100 text-indigo-600";
            case "warning":
                return "bg-yellow-100 text-yellow-600";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    // Mark one notification as read
    const markAsRead = async (id) => {
        try {
            await API.put(`/notifications/${id}/read`);

            setNotifications((prev) =>
                prev.map((item) =>
                    item.id === id
                        ? { ...item, isRead: true }
                        : item
                )
            );
        } catch (err) {
            console.error("Mark As Read Error:", err);
            alert(
                err.response?.data?.message ||
                "Unable to mark notification as read."
            );
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            setActionLoading(true);

            await API.put("/notifications/mark-all-read");

            setNotifications((prev) =>
                prev.map((item) => ({
                    ...item,
                    isRead: true
                }))
            );
        } catch (err) {
            console.error("Mark All As Read Error:", err);
            alert(
                err.response?.data?.message ||
                "Unable to mark all notifications as read."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // Delete notification
    const deleteNotification = async (id) => {
        try {
            await API.delete(`/notifications/${id}`);

            setNotifications((prev) =>
                prev.filter((item) => item.id !== id)
            );
        } catch (err) {
            console.error("Delete Notification Error:", err);
            alert(
                err.response?.data?.message ||
                "Unable to delete notification."
            );
        }
    };

    // Counts
    const unreadCount = notifications.filter(
        (item) => !item.isRead
    ).length;

    const readCount = notifications.length - unreadCount;

    // Filter notifications
    const filteredNotifications = notifications.filter((item) => {
        if (filter === "Unread") return !item.isRead;
        if (filter === "Read") return item.isRead;
        return true;
    });

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-3 rounded-xl">
                        <Bell className="text-blue-600" size={26} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            Notifications
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Stay updated with your support requests.
                        </p>
                    </div>
                </div>

                <button
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0 || actionLoading}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                    <CheckCheck size={18} />
                    {actionLoading ? "Please wait..." : "Mark all as read"}
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Notifications
                    </p>
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">
                        {notifications.length}
                    </h2>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm text-gray-500">Unread</p>
                    <h2 className="text-2xl font-bold text-blue-600 mt-2">
                        {unreadCount}
                    </h2>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-sm text-gray-500">Read</p>
                    <h2 className="text-2xl font-bold text-green-600 mt-2">
                        {readCount}
                    </h2>
                </div>

            </div>

            {/* Notification List */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm">

                <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            All Notifications
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Your latest updates and alerts.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Filter size={18} className="text-gray-400" />

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="All">All</option>
                            <option value="Unread">Unread</option>
                            <option value="Read">Read</option>
                        </select>
                    </div>
                </div>

                <div>
                    {loading ? (
                        <div className="p-12 text-center text-gray-500">
                            Loading notifications...
                        </div>
                    ) : error ? (
                        <div className="p-12 text-center">
                            <p className="text-red-500 mb-3">{error}</p>

                            <button
                                onClick={fetchNotifications}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filteredNotifications.length > 0 ? (
                        filteredNotifications.map((item) => (
                            <div
                                key={item.id}
                                className={`p-5 border-b border-gray-100 flex gap-4 transition hover:bg-gray-50 ${!item.isRead
                                        ? "bg-blue-50/40"
                                        : "bg-white"
                                    }`}
                            >
                                {/* Icon */}
                                <div
                                    className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${getIconStyle(item.type)}`}
                                >
                                    {getIcon(item.type)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-semibold text-gray-800">
                                            {item.title}
                                        </h3>

                                        {!item.isRead && (
                                            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                                        )}
                                    </div>

                                    <p className="text-sm text-gray-600 mt-1">
                                        {item.message}
                                    </p>

                                    <p className="text-xs text-gray-400 mt-2">
                                        {formatTime(item.createdAt)}
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex items-start gap-2 shrink-0">
                                    {!item.isRead && (
                                        <button
                                            onClick={() => markAsRead(item.id)}
                                            title="Mark as read"
                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}

                                    <button
                                        onClick={() => deleteNotification(item.id)}
                                        title="Delete notification"
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-12 text-center">
                            <Bell
                                size={35}
                                className="mx-auto text-gray-300 mb-3"
                            />

                            <h3 className="font-semibold text-gray-700">
                                No notifications found
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                You are all caught up!
                            </p>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default Notification;
