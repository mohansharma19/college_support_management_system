
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    Ticket,
    AlertCircle,
    RefreshCw,
    Inbox
} from "lucide-react";

const API = "http://localhost:5000/api/support/notifications";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // Fetch Notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(API, { headers });

            setNotifications(response.data.notifications || []);
            setUnreadCount(response.data.unreadCount || 0);

        } catch (error) {
            console.error("Fetch Notifications:", error);
            setError(
                error.response?.data?.message ||
                "Failed to load notifications"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    // Mark Single Notification as Read
    const markAsRead = async (id) => {
        try {
            await axios.put(`${API}/${id}/read`, {}, { headers });

            setNotifications(prev =>
                prev.map(item =>
                    item.id === id ? { ...item, isRead: true } : item
                )
            );

            setUnreadCount(prev => Math.max(0, prev - 1));

        } catch (error) {
            console.error("Mark as read:", error);
            alert(error.response?.data?.message || "Failed to update notification");
        }
    };

    // Mark All as Read
    const markAllAsRead = async () => {
        try {
            await axios.put(`${API}/read-all`, {}, { headers });

            setNotifications(prev =>
                prev.map(item => ({ ...item, isRead: true }))
            );

            setUnreadCount(0);

        } catch (error) {
            console.error("Mark all as read:", error);
            alert(error.response?.data?.message || "Failed to update notifications");
        }
    };

    // Delete Notification
    const deleteNotification = async (id) => {
        if (!window.confirm("Are you sure you want to delete this notification?")) {
            return;
        }

        try {
            await axios.delete(`${API}/${id}`, { headers });

            const deleted = notifications.find(item => item.id === id);

            setNotifications(prev =>
                prev.filter(item => item.id !== id)
            );

            if (deleted && !deleted.isRead) {
                setUnreadCount(prev => Math.max(0, prev - 1));
            }

        } catch (error) {
            console.error("Delete Notification:", error);
            alert(error.response?.data?.message || "Failed to delete notification");
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case "ticket":
                return <Ticket size={20} />;

            case "alert":
                return <AlertCircle size={20} />;

            default:
                return <Bell size={20} />;
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Notifications
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Stay updated with your latest activities.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">

                    <button
                        onClick={fetchNotifications}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-100 text-sm"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                        >
                            <CheckCheck size={16} />
                            Mark All Read
                        </button>
                    )}

                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

                <div className="bg-white p-5 rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                Total Notifications
                            </p>

                            <h2 className="text-2xl font-bold mt-2">
                                {notifications.length}
                            </h2>
                        </div>

                        <Bell className="text-blue-600" size={28} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">
                                Unread Notifications
                            </p>

                            <h2 className="text-2xl font-bold mt-2">
                                {unreadCount}
                            </h2>
                        </div>

                        <Inbox className="text-orange-500" size={28} />
                    </div>
                </div>

            </div>

            {/* Notification List */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">

                <div className="p-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-800">
                        Recent Notifications
                    </h2>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-gray-500">
                        <RefreshCw className="animate-spin mx-auto mb-3" size={28} />
                        Loading notifications...
                    </div>

                ) : error ? (
                    <div className="p-10 text-center">
                        <p className="text-red-500 mb-3">{error}</p>

                        <button
                            onClick={fetchNotifications}
                            className="text-blue-600 font-medium"
                        >
                            Try Again
                        </button>
                    </div>

                ) : notifications.length === 0 ? (
                    <div className="p-12 text-center">
                        <Inbox size={45} className="mx-auto text-gray-300 mb-3" />

                        <h3 className="font-semibold text-gray-700">
                            No Notifications
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                            You're all caught up!
                        </p>
                    </div>

                ) : (
                    <div className="divide-y divide-gray-100">

                        {notifications.map(notification => (

                            <div
                                key={notification.id}
                                className={`p-4 flex flex-col sm:flex-row gap-4 sm:items-center justify-between hover:bg-gray-50 transition ${!notification.isRead ? "bg-blue-50/50" : ""
                                    }`}
                            >

                                <div className="flex gap-3 min-w-0">

                                    <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${notification.isRead
                                            ? "bg-gray-100 text-gray-500"
                                            : "bg-blue-100 text-blue-600"
                                        }`}>
                                        {getIcon(notification.type)}
                                    </div>

                                    <div className="min-w-0">

                                        <div className="flex flex-wrap items-center gap-2">

                                            <h3 className="font-semibold text-gray-800">
                                                {notification.title}
                                            </h3>

                                            {!notification.isRead && (
                                                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                                            )}

                                        </div>

                                        <p className="text-sm text-gray-600 mt-1 break-words">
                                            {notification.message}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-2">
                                            {formatDate(notification.createdAt)}
                                        </p>

                                    </div>
                                </div>

                                <div className="flex items-center gap-2 sm:justify-end shrink-0">

                                    {!notification.isRead && (
                                        <button
                                            onClick={() => markAsRead(notification.id)}
                                            title="Mark as read"
                                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-100"
                                        >
                                            <Check size={19} />
                                        </button>
                                    )}

                                    <button
                                        onClick={() => deleteNotification(notification.id)}
                                        title="Delete notification"
                                        className="p-2 rounded-lg text-red-500 hover:bg-red-100"
                                    >
                                        <Trash2 size={19} />
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>
                )}

            </div>

        </div>
    );
};

export default Notifications;
