
import React, { useEffect, useState } from "react";
import {
    Search,
    Ticket,
    Clock,
    CheckCircle,
    AlertCircle,
    Eye,
    Pencil,
    X,
    Save,
    ArrowLeft,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/my-tickets";

const MyTicket = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // View ticket
    const [viewingTicket, setViewingTicket] = useState(null);

    // Edit ticket
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        category: "",
        priority: "medium",
    });
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem("token");

    const getTicketId = (ticket) => ticket._id || ticket.id;

    const getStatus = (status = "") => {
        const value = status.toLowerCase();

        if (value === "open" || value === "pending") return "Pending";
        if (value === "in_progress" || value === "in progress")
            return "In Progress";
        if (value === "resolved" || value === "closed") return "Resolved";

        return status || "Pending";
    };

    const getPriority = (priority = "") => {
        const value = priority.toLowerCase();

        if (value === "high" || value === "urgent") return "High";
        if (value === "low") return "Low";

        return "Medium";
    };

    const statusStyle = (status) => {
        switch (status) {
            case "Pending":
                return "bg-yellow-100 text-yellow-700";
            case "In Progress":
                return "bg-blue-100 text-blue-700";
            case "Resolved":
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const priorityStyle = (priority) => {
        switch (priority) {
            case "High":
                return "bg-red-100 text-red-700";
            case "Medium":
                return "bg-orange-100 text-orange-700";
            case "Low":
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Fetch tickets
    const fetchMyTickets = async () => {
        try {
            setLoading(true);
            setError("");

            if (!token) {
                setError("Please login first.");
                return;
            }

            const response = await fetch(API_URL, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch tickets");
            }

            setTickets(
                Array.isArray(data) ? data : data.tickets || []
            );
        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyTickets();
    }, []);

    // Open ticket details
    const handleView = (ticket) => {
        setViewingTicket(ticket);
    };

    // Open edit modal
    const handleEdit = (ticket) => {
        const status = getStatus(ticket.status);

        if (status === "Resolved") {
            alert("Resolved ticket cannot be edited.");
            return;
        }

        setEditForm({
            title: ticket.title || "",
            description: ticket.description || "",
            category: ticket.category || "",
            priority: (ticket.priority || "medium").toLowerCase(),
        });

        setSelectedTicket(ticket);
    };

    // Handle input changes
    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Save updated ticket in database
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!selectedTicket) return;

        try {
            setSaving(true);

            const id = getTicketId(selectedTicket);

            const response = await fetch(`${API_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(editForm),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.message || "Failed to update ticket");
            }

            alert("Ticket updated successfully!");

            setSelectedTicket(null);

            // Refresh updated data from database
            await fetchMyTickets();
        } catch (err) {
            alert(err.message || "Unable to update ticket");
        } finally {
            setSaving(false);
        }
    };

    // Search and filter
    const filteredTickets = tickets.filter((ticket) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            (ticket.title || "").toLowerCase().includes(search) ||
            (ticket.category || "").toLowerCase().includes(search) ||
            String(getTicketId(ticket)).toLowerCase().includes(search);

        const status = getStatus(ticket.status);

        const matchesStatus =
            statusFilter === "all" ||
            status.toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    // Stats
    const totalTickets = tickets.length;

    const pendingTickets = tickets.filter(
        (ticket) => getStatus(ticket.status) === "Pending"
    ).length;

    const progressTickets = tickets.filter(
        (ticket) => getStatus(ticket.status) === "In Progress"
    ).length;

    const resolvedTickets = tickets.filter(
        (ticket) => getStatus(ticket.status) === "Resolved"
    ).length;

    // Loading
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[300px]">
                <p className="text-gray-500">Loading tickets...</p>
            </div>
        );
    }

    // =========================
    // TICKET DETAILS PAGE
    // =========================
    if (viewingTicket) {
        const ticket = viewingTicket;
        const status = getStatus(ticket.status);
        const priority = getPriority(ticket.priority);

        return (
            <div className="space-y-6">
                <button
                    onClick={() => setViewingTicket(null)}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                >
                    <ArrowLeft size={18} />
                    Back to My Tickets
                </button>

                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                Ticket Details
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Ticket ID: {getTicketId(ticket)}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${statusStyle(
                                    status
                                )}`}
                            >
                                {status}
                            </span>

                            {status !== "Resolved" && (
                                <button
                                    onClick={() => {
                                        setViewingTicket(null);
                                        handleEdit(ticket);
                                    }}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                >
                                    <Pencil size={16} />
                                    Edit Ticket
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <p className="text-sm text-gray-500">Ticket Title</p>
                            <p className="font-semibold text-gray-800 mt-1">
                                {ticket.title || "N/A"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Category</p>
                            <p className="font-semibold text-gray-800 mt-1">
                                {ticket.category || "N/A"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Priority</p>
                            <span
                                className={`inline-block mt-1 px-3 py-1 rounded-full text-sm ${priorityStyle(
                                    priority
                                )}`}
                            >
                                {priority}
                            </span>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Created Date</p>
                            <p className="font-semibold text-gray-800 mt-1">
                                {formatDate(ticket.createdAt)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Last Updated</p>
                            <p className="font-semibold text-gray-800 mt-1">
                                {formatDate(ticket.updatedAt)}
                            </p>
                        </div>
                    </div>

                    <div className="border-t mt-6 pt-6">
                        <h2 className="font-semibold text-gray-800 mb-3">
                            Description
                        </h2>
                        <p className="text-gray-600 whitespace-pre-wrap leading-7">
                            {ticket.description || "No description available."}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">My Tickets</h1>
                <p className="text-gray-500 mt-1">
                    View and manage your support tickets.
                </p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg">
                    {error}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border shadow-sm">
                    <div className="flex justify-between">
                        <p className="text-gray-500">Total Tickets</p>
                        <Ticket className="text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold mt-3">{totalTickets}</h2>
                </div>

                <div className="bg-white p-5 rounded-xl border shadow-sm">
                    <div className="flex justify-between">
                        <p className="text-gray-500">Pending</p>
                        <Clock className="text-yellow-600" />
                    </div>
                    <h2 className="text-2xl font-bold mt-3">{pendingTickets}</h2>
                </div>

                <div className="bg-white p-5 rounded-xl border shadow-sm">
                    <div className="flex justify-between">
                        <p className="text-gray-500">In Progress</p>
                        <AlertCircle className="text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold mt-3">{progressTickets}</h2>
                </div>

                <div className="bg-white p-5 rounded-xl border shadow-sm">
                    <div className="flex justify-between">
                        <p className="text-gray-500">Resolved</p>
                        <CheckCircle className="text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mt-3">{resolvedTickets}</h2>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="bg-white p-4 rounded-xl border shadow-sm flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                        type="text"
                        placeholder="Search tickets..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full border rounded-lg pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="in progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                </select>
            </div>

            {/* Ticket Table */}
            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                <div className="p-5 border-b">
                    <h2 className="font-semibold text-gray-800">Ticket List</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-sm">
                            <tr>
                                <th className="p-4">Ticket ID</th>
                                <th className="p-4">Title</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Priority</th>
                                <th className="p-4">Created</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTickets.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-500">
                                        No tickets found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTickets.map((ticket) => {
                                    const status = getStatus(ticket.status);
                                    const priority = getPriority(ticket.priority);

                                    return (
                                        <tr
                                            key={getTicketId(ticket)}
                                            className="border-t hover:bg-gray-50"
                                        >
                                            <td className="p-4 text-sm font-medium">
                                                #{String(getTicketId(ticket)).slice(-6)}
                                            </td>

                                            <td className="p-4 text-sm font-medium text-gray-800">
                                                {ticket.title}
                                            </td>

                                            <td className="p-4 text-sm text-gray-600">
                                                {ticket.category}
                                            </td>

                                            <td className="p-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${priorityStyle(
                                                        priority
                                                    )}`}
                                                >
                                                    {priority}
                                                </span>
                                            </td>

                                            <td className="p-4 text-sm text-gray-600">
                                                {formatDate(ticket.createdAt)}
                                            </td>

                                            <td className="p-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyle(
                                                        status
                                                    )}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>

                                            <td className="p-4">
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        title="View ticket"
                                                        onClick={() => handleView(ticket)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                    >
                                                        <Eye size={18} />
                                                    </button>

                                                    {status !== "Resolved" && (
                                                        <button
                                                            type="button"
                                                            title="Edit ticket"
                                                            onClick={() => handleEdit(ticket)}
                                                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                                        >
                                                            <Pencil size={18} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit Modal */}
            {selectedTicket && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-5 border-b">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    Edit Ticket
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Update your ticket details.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedTicket(null)}
                                disabled={saving}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate} className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Ticket Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={editForm.title}
                                    onChange={handleEditChange}
                                    required
                                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Category
                                </label>
                                <input
                                    type="text"
                                    name="category"
                                    value={editForm.category}
                                    onChange={handleEditChange}
                                    required
                                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Priority
                                </label>
                                <select
                                    name="priority"
                                    value={editForm.priority}
                                    onChange={handleEditChange}
                                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={editForm.description}
                                    onChange={handleEditChange}
                                    required
                                    rows="5"
                                    className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setSelectedTicket(null)}
                                    disabled={saving}
                                    className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    <Save size={17} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyTicket;
