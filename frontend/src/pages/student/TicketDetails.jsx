
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Ticket,
    Clock,
    CheckCircle,
    AlertCircle,
    MessageCircle,
    User,
    Calendar,
    Building2,
    Pencil
} from "lucide-react";

const TicketDetails = () => {
    const { id } = useParams();

    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch ticket details
    useEffect(() => {
        const fetchTicketDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please login first.");
                }

                const response = await fetch(
                    "http://localhost:5000/api/my-tickets",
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
                        data.message || "Failed to fetch ticket"
                    );
                }

                const foundTicket = (data.tickets || []).find(
                    item => String(item._id || item.id) === id
                );

                if (!foundTicket) {
                    throw new Error("Ticket not found.");
                }

                setTicket(foundTicket);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTicketDetails();
    }, [id]);

    // Status formatting
    const getStatus = (status) => {
        const statusMap = {
            open: "Pending",
            pending: "Pending",
            in_progress: "In Progress",
            "in progress": "In Progress",
            resolved: "Resolved",
            closed: "Resolved"
        };

        return statusMap[status?.toLowerCase()] || status || "Pending";
    };

    const getPriority = (priority) => {
        return priority
            ? priority.charAt(0).toUpperCase() +
            priority.slice(1).toLowerCase()
            : "Medium";
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const statusStyle = {
        Pending: "bg-yellow-100 text-yellow-700",
        "In Progress": "bg-blue-100 text-blue-700",
        Resolved: "bg-green-100 text-green-700"
    };

    const priorityStyle = {
        High: "bg-red-100 text-red-700",
        Medium: "bg-orange-100 text-orange-700",
        Low: "bg-green-100 text-green-700"
    };

    // Loading
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[300px]">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-gray-500 mt-3">
                        Loading ticket details...
                    </p>
                </div>
            </div>
        );
    }

    // Error
    if (error) {
        return (
            <div className="max-w-6xl mx-auto p-6">
                <Link
                    to="/student/my-tickets"
                    className="flex items-center gap-2 text-blue-600 mb-5"
                >
                    <ArrowLeft size={17} />
                    Back to My Tickets
                </Link>

                <div className="bg-red-50 text-red-600 p-6 rounded-xl text-center">
                    <AlertCircle size={30} className="mx-auto mb-2" />
                    <p className="font-semibold">{error}</p>
                </div>
            </div>
        );
    }

    if (!ticket) return null;

    const ticketId = ticket._id || ticket.id;
    const status = getStatus(ticket.status);
    const priority = getPriority(ticket.priority);

    // Dynamic activity
    const updates = [
        {
            id: 1,
            title: "Ticket Submitted",
            description: "Your support ticket has been submitted successfully.",
            date: ticket.createdAt,
            status: "completed"
        },
        {
            id: 2,
            title: "Ticket Assigned",
            description: "Your ticket has been assigned for support.",
            date: null,
            status: status === "Pending" ? "pending" : "completed"
        },
        {
            id: 3,
            title: "In Progress",
            description: "Support team is working on your issue.",
            date: null,
            status:
                status === "In Progress"
                    ? "current"
                    : status === "Resolved"
                        ? "completed"
                        : "pending"
        },
        {
            id: 4,
            title: "Resolved",
            description: "Your issue has been resolved.",
            date: ticket.resolvedAt || null,
            status: status === "Resolved" ? "completed" : "pending"
        }
    ];

    const studentName =
        ticket.student?.name ||
        ticket.user?.name ||
        ticket.studentName ||
        "Student";

    return (
        <div className="max-w-6xl mx-auto space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4">

                <div>
                    <Link
                        to="/student/my-tickets"
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 mb-3"
                    >
                        <ArrowLeft size={17} />
                        Back to My Tickets
                    </Link>

                    <h1 className="text-2xl font-bold text-gray-800">
                        Ticket Details
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        View complete information about your support request.
                    </p>
                </div>

                <span className={`h-fit px-4 py-2 rounded-full text-sm font-semibold ${statusStyle[status] || "bg-gray-100 text-gray-700"}`}>
                    {status}
                </span>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Details */}
                <div className="lg:col-span-2 space-y-6">

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

                        <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-gray-100 pb-5">

                            <div>
                                <p className="text-sm text-gray-500">
                                    Ticket ID
                                </p>

                                <h2 className="text-xl font-bold text-blue-600 mt-1">
                                    {String(ticketId).slice(0, 8)}
                                </h2>
                            </div>

                            <Ticket size={30} className="text-blue-500" />

                        </div>

                        <div className="py-5 space-y-4">

                            <div>
                                <p className="text-sm text-gray-500 mb-1">
                                    Subject
                                </p>

                                <h3 className="text-lg font-semibold text-gray-800">
                                    {ticket.title || "Untitled Ticket"}
                                </h3>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500 mb-2">
                                    Description
                                </p>

                                <p className="text-gray-700 leading-7 whitespace-pre-wrap">
                                    {ticket.description || "No description available."}
                                </p>
                            </div>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                            {/* Department */}
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <Building2 className="text-blue-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Department
                                    </p>

                                    <p className="font-medium text-gray-800">
                                        {ticket.category || "General"}
                                    </p>
                                </div>
                            </div>

                            {/* Priority */}
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-purple-50 rounded-lg">
                                    <AlertCircle className="text-purple-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Priority
                                    </p>

                                    <span className={`text-sm font-semibold px-2 py-1 rounded ${priorityStyle[priority] || "bg-gray-100 text-gray-700"}`}>
                                        {priority}
                                    </span>
                                </div>
                            </div>

                            {/* Created Date */}
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <Calendar className="text-green-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Created On
                                    </p>

                                    <p className="font-medium text-gray-800 text-sm">
                                        {formatDate(ticket.createdAt)}
                                    </p>
                                </div>
                            </div>

                            {/* Updated Date */}
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-orange-50 rounded-lg">
                                    <Clock className="text-orange-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Last Updated
                                    </p>

                                    <p className="font-medium text-gray-800 text-sm">
                                        {formatDate(ticket.updatedAt)}
                                    </p>
                                </div>
                            </div>

                        </div>

                        {/* Edit Button */}
                        {status !== "Resolved" && (
                            <div className="border-t border-gray-100 mt-5 pt-5">
                                <Link
                                    to={`/student/edit-ticket/${ticketId}`}
                                    className="inline-flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-lg hover:bg-orange-600 transition"
                                >
                                    <Pencil size={17} />
                                    Edit Ticket
                                </Link>
                            </div>
                        )}

                    </div>

                    {/* Ticket Updates */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

                        <h2 className="text-lg font-bold text-gray-800 mb-6">
                            Ticket Activity
                        </h2>

                        <div className="space-y-6">

                            {updates.map((item, index) => (
                                <div key={item.id} className="flex gap-4">

                                    <div className="flex flex-col items-center">

                                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${item.status === "completed"
                                                ? "bg-green-100 text-green-600"
                                                : item.status === "current"
                                                    ? "bg-blue-100 text-blue-600"
                                                    : "bg-gray-100 text-gray-400"
                                            }`}>
                                            {item.status === "completed"
                                                ? <CheckCircle size={19} />
                                                : item.status === "current"
                                                    ? <Clock size={19} />
                                                    : <AlertCircle size={19} />
                                            }
                                        </div>

                                        {index !== updates.length - 1 && (
                                            <div className="w-0.5 h-12 bg-gray-200 mt-2"></div>
                                        )}

                                    </div>

                                    <div className="pb-2">

                                        <h3 className="font-semibold text-gray-800">
                                            {item.title}
                                        </h3>

                                        <p className="text-sm text-gray-500 mt-1">
                                            {item.description}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-2">
                                            {item.date
                                                ? formatDate(item.date)
                                                : "Waiting for update"}
                                        </p>

                                    </div>

                                </div>
                            ))}

                        </div>
                    </div>

                </div>

                {/* Sidebar */}
                <div className="space-y-6">

                    {/* Student Information */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">

                        <h2 className="font-bold text-gray-800 mb-4">
                            Student Information
                        </h2>

                        <div className="flex items-center gap-3 mb-4">

                            <div className="w-11 h-11 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="text-blue-600" />
                            </div>

                            <div>
                                <p className="font-semibold text-gray-800">
                                    {studentName}
                                </p>

                                <p className="text-xs text-gray-500">
                                    Student
                                </p>
                            </div>

                        </div>

                        <div className="border-t border-gray-100 pt-4">
                            <p className="text-xs text-gray-500">
                                Ticket Number
                            </p>

                            <p className="font-semibold text-gray-800 mt-1 break-all">
                                {ticketId}
                            </p>
                        </div>

                    </div>

                    {/* Chat Support */}
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">

                        <div className="flex items-center gap-2 text-blue-700 mb-2">
                            <MessageCircle size={20} />

                            <h3 className="font-semibold">
                                Need More Help?
                            </h3>
                        </div>

                        <p className="text-sm text-blue-700 mb-4">
                            Contact the support team if you have additional information about this issue.
                        </p>

                        <Link
                            to={`/student/chat/${ticketId}`}
                            className="block text-center bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                        >
                            Chat with Support
                        </Link>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default TicketDetails;
