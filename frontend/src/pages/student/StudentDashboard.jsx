
import React, { useEffect, useState } from "react";
import {
    Ticket,
    Clock,
    CheckCircle,
    AlertCircle,
    Plus,
    ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";

const StudentDashboard = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch tickets from backend
    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please login first.");
                    return;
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
                    throw new Error(data.message || "Failed to fetch tickets");
                }

                setTickets(data.tickets || []);

            } catch (err) {
                console.error("Dashboard Error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, []);

    // Convert backend status
    const getStatus = (status) => {
        const statusMap = {
            open: "Pending",
            pending: "Pending",
            in_progress: "In Progress",
            "in progress": "In Progress",
            resolved: "Resolved",
            closed: "Resolved"
        };

        return statusMap[status?.toLowerCase()] || status;
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Statistics from real tickets
    const stats = [
        {
            title: "Total Tickets",
            value: tickets.length,
            icon: Ticket,
            color: "blue"
        },
        {
            title: "Pending",
            value: tickets.filter(
                t => getStatus(t.status) === "Pending"
            ).length,
            icon: Clock,
            color: "yellow"
        },
        {
            title: "In Progress",
            value: tickets.filter(
                t => getStatus(t.status) === "In Progress"
            ).length,
            icon: AlertCircle,
            color: "purple"
        },
        {
            title: "Resolved",
            value: tickets.filter(
                t => getStatus(t.status) === "Resolved"
            ).length,
            icon: CheckCircle,
            color: "green"
        }
    ];

    const colors = {
        blue: "bg-blue-100 text-blue-600",
        yellow: "bg-yellow-100 text-yellow-600",
        purple: "bg-purple-100 text-purple-600",
        green: "bg-green-100 text-green-600"
    };

    const statusStyle = {
        Pending: "bg-yellow-100 text-yellow-700",
        "In Progress": "bg-blue-100 text-blue-700",
        Resolved: "bg-green-100 text-green-700"
    };

    // Latest 3 tickets
    const recentTickets = [...tickets]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    return (
        <div className="space-y-6">

            {/* Welcome Section */}
            <div className="bg-blue-600 rounded-2xl p-6 md:p-8 text-white flex flex-col md:flex-row justify-between gap-5 items-center">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold">
                        Welcome to Student Dashboard!
                    </h1>
                    <p className="text-blue-100 mt-2">
                        Track your support requests and get help whenever you need it.
                    </p>
                </div>

                <Link
                    to="/student/raise-ticket"
                    className="bg-white text-blue-600 px-5 py-3 rounded-lg font-semibold flex items-center gap-2 hover:bg-blue-50 transition"
                >
                    <Plus size={20} />
                    Raise New Ticket
                </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={index}
                            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-gray-500 text-sm">
                                        {item.title}
                                    </p>
                                    <h2 className="text-3xl font-bold text-gray-800 mt-2">
                                        {item.value}
                                    </h2>
                                </div>

                                <div className={`p-3 rounded-xl ${colors[item.color]}`}>
                                    <Icon size={25} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Tickets */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">

                <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">
                            Recent Tickets
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Your latest support requests
                        </p>
                    </div>

                    <Link
                        to="/student/my-tickets"
                        className="text-blue-600 text-sm font-semibold flex items-center gap-1"
                    >
                        View All <ArrowRight size={16} />
                    </Link>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">
                        Loading tickets...
                    </div>
                ) : error ? (
                    <div className="p-10 text-center text-red-600">
                        {error}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">
                                <tr>
                                    <th className="p-4">Ticket ID</th>
                                    <th className="p-4">Subject</th>
                                    <th className="p-4">Department</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentTickets.length > 0 ? (
                                    recentTickets.map((ticket) => {
                                        const status = getStatus(ticket.status);

                                        return (
                                            <tr
                                                key={ticket.id}
                                                className="border-t border-gray-100 hover:bg-gray-50"
                                            >
                                                <td className="p-4 font-medium text-blue-600">
                                                    {ticket.id.slice(0, 8)}
                                                </td>

                                                <td className="p-4 text-gray-700">
                                                    {ticket.title}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {ticket.category || "General"}
                                                </td>

                                                <td className="p-4 text-gray-500 text-sm whitespace-nowrap">
                                                    {formatDate(ticket.createdAt)}
                                                </td>

                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle[status] || "bg-gray-100 text-gray-700"}`}>
                                                        {status}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="text-center p-10 text-gray-500"
                                        >
                                            No tickets found. Raise your first ticket!
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                        </table>
                    </div>
                )}
            </div>

        </div>
    );
};

export default StudentDashboard;
