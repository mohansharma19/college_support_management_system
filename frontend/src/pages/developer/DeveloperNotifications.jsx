
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
  Ticket,
  Clock,
  AlertCircle,
  Inbox
} from "lucide-react";

const API_URL = "http://localhost:5000/api/developer";

const DeveloperNotifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // ================= FETCH NOTIFICATIONS =================
  const fetchNotifications = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/notifications`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch notifications"
        );
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // ================= INITIAL FETCH + AUTO REFRESH =================
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // ================= MARK ONE AS READ =================
  const markAsRead = async (notificationId) => {
    try {
      const response = await fetch(
        `${API_URL}/notifications/${notificationId}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to mark as read"
        );
      }

      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));

    } catch (err) {
      setError(err.message);
    }
  };

  // ================= MARK ALL AS READ =================
  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        `${API_URL}/notifications/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to mark all as read"
        );
      }

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );

      setUnreadCount(0);

    } catch (err) {
      setError(err.message);
    }
  };

  // ================= OPEN TICKET =================
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }

    if (notification.ticketId) {
      navigate(`/developer/tickets/${notification.ticketId}`);
    }
  };

  // ================= DATE FORMAT =================
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <RefreshCw className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Bell className="text-blue-600" />
            Notifications
          </h1>

          <p className="text-gray-500 text-sm mt-1">
            Stay updated with your assigned tickets.
          </p>
        </div>

        <div className="flex gap-2">

          <button
            onClick={fetchNotifications}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <CheckCheck size={17} />
            Mark all read
          </button>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">
                Total Notifications
              </p>

              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {notifications.length}
              </h2>
            </div>

            <div className="bg-blue-100 p-3 rounded-lg">
              <Bell className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">
                Unread Notifications
              </p>

              <h2 className="text-3xl font-bold text-orange-600 mt-2">
                {unreadCount}
              </h2>
            </div>

            <div className="bg-orange-100 p-3 rounded-lg">
              <AlertCircle className="text-orange-600" size={24} />
            </div>
          </div>
        </div>

      </div>

      {/* NOTIFICATIONS LIST */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold text-gray-800">
            Recent Notifications
          </h2>

          <span className="text-sm text-gray-500">
            {notifications.length} notifications
          </span>
        </div>

        {notifications.length === 0 ? (

          <div className="flex flex-col items-center justify-center py-16 text-center">

            <div className="bg-gray-100 p-5 rounded-full mb-4">
              <Inbox size={36} className="text-gray-400" />
            </div>

            <h3 className="text-lg font-semibold text-gray-700">
              No Notifications Yet
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              Your ticket updates will appear here.
            </p>

          </div>

        ) : (

          <div className="divide-y divide-gray-100">

            {notifications.map((notification) => (

              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`p-5 flex gap-4 items-start cursor-pointer transition hover:bg-gray-50 ${!notification.isRead
                    ? "bg-blue-50/60"
                    : "bg-white"
                  }`}
              >

                {/* ICON */}
                <div className={`p-3 rounded-full shrink-0 ${notification.isRead
                    ? "bg-gray-100"
                    : "bg-blue-100"
                  }`}>
                  <Ticket
                    size={21}
                    className={
                      notification.isRead
                        ? "text-gray-500"
                        : "text-blue-600"
                    }
                  />
                </div>

                {/* CONTENT */}
                <div className="flex-1 min-w-0">

                  <div className="flex flex-wrap items-center gap-2">

                    <h3 className="font-semibold text-gray-800">
                      {notification.title}
                    </h3>

                    {!notification.isRead && (
                      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    )}

                  </div>

                  <p className="text-sm text-gray-600 mt-1">
                    {notification.message}
                  </p>

                  {notification.ticket && (
                    <div className="mt-2 text-xs text-blue-600 font-medium">
                      Ticket: {notification.ticket.title}
                      {" "}• Status: {notification.ticket.status}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-gray-400 mt-3">
                    <Clock size={13} />
                    {formatDate(notification.createdAt)}
                  </div>

                </div>

                {/* ACTION */}
                {!notification.isRead && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification.id);
                    }}
                    title="Mark as read"
                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-100 transition"
                  >
                    <Check size={19} />
                  </button>
                )}

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
};

export default DeveloperNotifications;
