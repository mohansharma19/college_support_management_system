
import React, { useEffect, useState } from "react";
import {
    Search,
    Ticket,
    Clock,
    CheckCircle,
    AlertCircle,
    Eye,
    MessageCircle
} from "lucide-react";
import { Link } from "react-router-dom";

const MyTicket = () => {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch logged-in student's tickets
    useEffect(() => {
        const fetchMyTickets = async () => {
            try {
                setLoading(true);
                setError("");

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
                    throw new Error(
                        data.message || "Failed to fetch tickets"
                    );
                }

                setTickets(data.tickets || []);

            } catch (err) {
                console.error("My Tickets Error:", err);
                setError(err.message || "Something went wrong");
            } finally {
                setLoading(false);
            }
        };

        fetchMyTickets();
    }, []);

    // Backend status to frontend status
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

    const getPriority = (priority) => {
        return priority
            ? priority.charAt(0).toUpperCase() +
            priority.slice(1).toLowerCase()
            : "Medium";
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Search and filter
    const filteredTickets = tickets.filter((ticket) => {
        const subject = ticket.title || "";
        const id = ticket.id || "";
        const status = getStatus(ticket.status);

        const matchesSearch =
            subject.toLowerCase().includes(search.toLowerCase()) ||
            id.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" || status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const statusStyle = {
        Pending: "bg-yellow-100 text-yellow-700",
        "In Progress": "bg-blue-100 text-blue-700",
        Resolved: "bg-green-100 text-green-700"
    };

    const priorityStyle = {
        High: "text-red-600",
        Medium: "text-orange-500",
        Low: "text-green-600"
    };

    // Statistics
    const stats = [
        {
            title: "Total Tickets",
            value: tickets.length,
            icon: Ticket,
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            title: "Pending",
            value: tickets.filter(
                t => getStatus(t.status) === "Pending"
            ).length,
            icon: Clock,
            color: "text-yellow-600",
            bg: "bg-yellow-100"
        },
        {
            title: "In Progress",
            value: tickets.filter(
                t => getStatus(t.status) === "In Progress"
            ).length,
            icon: AlertCircle,
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            title: "Resolved",
            value: tickets.filter(
                t => getStatus(t.status) === "Resolved"
            ).length,
            icon: CheckCircle,
            color: "text-green-600",
            bg: "bg-green-100"
        }
    ];

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        My Tickets
                    </h1>

                    <p className="text-gray-500 text-sm mt-1">
                        Track and manage all your support requests.
                    </p>
                </div>

                <Link
                    to="/student/raise-ticket"
                    className="bg-blue-600 text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition"
                >
                    <Ticket size={18} />
                    Raise Ticket
                </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between"
                        >
                            <div>
                                <p className="text-sm text-gray-500">
                                    {item.title}
                                </p>

                                <h2 className="text-2xl font-bold text-gray-800 mt-2">
                                    {item.value}
                                </h2>
                            </div>

                            <div className={`p-3 rounded-xl ${item.bg}`}>
                                <Icon size={24} className={item.color} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Ticket List */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm">

                <div className="p-5 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">
                        All Support Tickets
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        View the status of your submitted tickets.
                    </p>
                </div>

                {/* Search and Filter */}
                <div className="p-5 flex flex-col md:flex-row gap-4">

                    <div className="relative flex-1">
                        <Search
                            size={19}
                            className="absolute left-3 top-3.5 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search by ticket ID or subject..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="All">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="p-10 text-center text-gray-500">
                        Loading your tickets...
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="p-10 text-center text-red-600">
                        {error}
                    </div>
                )}

                {/* Table */}
                {!loading && !error && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-500 text-sm">
                                <tr>
                                    <th className="p-4">Ticket ID</th>
                                    <th className="p-4">Subject</th>
                                    <th className="p-4">Department</th>
                                    <th className="p-4">Priority</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTickets.length > 0 ? (
                                    filteredTickets.map((ticket) => {
                                        const status = getStatus(ticket.status);
                                        const priority = getPriority(ticket.priority);

                                        return (
                                            <tr
                                                key={ticket.id}
                                                className="border-t border-gray-100 hover:bg-gray-50"
                                            >
                                                <td className="p-4 text-blue-600 font-semibold text-sm">
                                                    {ticket.id.slice(0, 8)}
                                                </td>

                                                <td className="p-4 text-gray-700 text-sm font-medium">
                                                    {ticket.title}
                                                </td>

                                                <td className="p-4 text-gray-600 text-sm">
                                                    {ticket.category || "General"}
                                                </td>

                                                <td className={`p-4 text-sm font-semibold ${priorityStyle[priority] || "text-gray-600"}`}>
                                                    {priority}
                                                </td>

                                                <td className="p-4 text-gray-500 text-sm whitespace-nowrap">
                                                    {formatDate(ticket.createdAt)}
                                                </td>

                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusStyle[status] || "bg-gray-100 text-gray-700"}`}>
                                                        {status}
                                                    </span>
                                                </td>

                                                {/* Actions */}
                                                <td className="p-4">
                                                    <div className="flex items-center gap-2">

                                                        {/* View Ticket */}
                                                        <button
                                                            type="button"
                                                            title="View ticket"
                                                            onClick={() =>
                                                                alert(
                                                                    `Ticket ID: ${ticket.id}\nDescription: ${ticket.description}`
                                                                )
                                                            }
                                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                        >
                                                            <Eye size={19} />
                                                        </button>

                                                        {/* Chat Support */}
                                                        <Link
                                                            to={`/student/chat/${ticket.id}`}
                                                            title="Chat Support"
                                                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                                        >
                                                            <MessageCircle size={19} />
                                                        </Link>

                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center p-10 text-gray-500"
                                        >
                                            No tickets found.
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

export default MyTicket;
