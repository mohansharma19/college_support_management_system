
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    Search,
    Eye,
    Ticket,
    Clock,
    CheckCircle,
    RefreshCw,
    UserPlus,
    X
} from "lucide-react";

const API = "http://localhost:5000/api";

const AssignedTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [developers, setDevelopers] = useState([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [selectedTicket, setSelectedTicket] = useState(null);
    const [assignTicket, setAssignTicket] = useState(null);

    const [selectedDeveloperId, setSelectedDeveloperId] = useState("");

    const [loading, setLoading] = useState(true);
    const [assignLoading, setAssignLoading] = useState(false);

    const [error, setError] = useState("");
    const [assignMessage, setAssignMessage] = useState("");

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // =====================================
    // FETCH TICKETS
    // =====================================

    const fetchTickets = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API}/support/tickets`,
                { headers }
            );

            setTickets(response.data.tickets || []);

        } catch (err) {
            console.error("Fetch tickets error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to fetch tickets"
            );
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // FETCH DEVELOPERS
    // =====================================

    const fetchDevelopers = async () => {
        try {
            const response = await axios.get(
                `${API}/support/developers`,
                { headers }
            );

            setDevelopers(response.data.developers || []);

        } catch (err) {
            console.error("Fetch developers error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to fetch developers"
            );
        }
    };

    useEffect(() => {
        fetchTickets();
        fetchDevelopers();
    }, []);

    // =====================================
    // OPEN ASSIGN MODAL
    // =====================================

    const openAssignModal = (ticket) => {
        setAssignTicket(ticket);
        setSelectedDeveloperId(ticket.developerId || "");
        setAssignMessage("");
    };

    // =====================================
    // ASSIGN TICKET TO DEVELOPER
    // =====================================

    const handleAssignDeveloper = async () => {
        if (!assignTicket) return;

        if (!selectedDeveloperId) {
            setAssignMessage("Please select a developer.");
            return;
        }

        try {
            setAssignLoading(true);
            setAssignMessage("");

            const response = await axios.patch(
                `${API}/tickets/${assignTicket.id}/assign`,
                {
                    developerId: selectedDeveloperId
                },
                { headers }
            );

            if (!response.data.success) {
                throw new Error(
                    response.data.message || "Assignment failed"
                );
            }

            // Refresh ticket list
            await fetchTickets();

            setAssignMessage(
                response.data.message ||
                "Ticket assigned successfully!"
            );

            // Close popup after successful assignment
            setTimeout(() => {
                setAssignTicket(null);
                setSelectedDeveloperId("");
                setAssignMessage("");
            }, 800);

        } catch (err) {
            console.error("Assign ticket error:", err);

            setAssignMessage(
                err.response?.data?.message ||
                err.message ||
                "Failed to assign ticket."
            );
        } finally {
            setAssignLoading(false);
        }
    };

    // =====================================
    // SEARCH AND FILTER
    // =====================================

    const filteredTickets = tickets.filter((ticket) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            ticket.id?.toLowerCase().includes(searchText) ||
            ticket.title?.toLowerCase().includes(searchText) ||
            ticket.student?.name?.toLowerCase().includes(searchText) ||
            ticket.student?.email?.toLowerCase().includes(searchText);

        const matchesStatus =
            statusFilter === "All" ||
            ticket.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // =====================================
    // STATUS STYLE
    // =====================================

    const getStatusStyle = (status) => {
        switch (status) {
            case "resolved":
                return "bg-green-100 text-green-700";

            case "inprogress":
            case "in_progress":
                return "bg-blue-100 text-blue-700";

            case "closed":
                return "bg-gray-100 text-gray-700";

            case "assigned":
                return "bg-purple-100 text-purple-700";

            default:
                return "bg-yellow-100 text-yellow-700";
        }
    };

    // =====================================
    // PRIORITY STYLE
    // =====================================

    const getPriorityStyle = (priority) => {
        switch (priority?.toLowerCase()) {
            case "high":
                return "bg-red-50 text-red-600";

            case "medium":
                return "bg-orange-50 text-orange-600";

            default:
                return "bg-green-50 text-green-600";
        }
    };

    const formatStatus = (status) =>
        status?.replaceAll("_", " ").replace(/\b\w/g, char =>
            char.toUpperCase()
        );

    const formatDate = (date) =>
        date
            ? new Date(date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            })
            : "N/A";

    // =====================================
    // LOADING
    // =====================================

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <RefreshCw
                    className="animate-spin text-blue-600"
                    size={30}
                />
            </div>
        );
    }

    // =====================================
    // UI
    // =====================================

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">

            {/* HEADER */}

            <div className="mb-6 flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        All Tickets
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage tickets and assign developers.
                    </p>
                </div>

                <button
                    onClick={() => {
                        fetchTickets();
                        fetchDevelopers();
                    }}
                    className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* STATS */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

                {[
                    {
                        title: "Total Tickets",
                        value: tickets.length,
                        icon: Ticket,
                        color: "text-blue-600 bg-blue-100"
                    },
                    {
                        title: "Pending",
                        value: tickets.filter(t =>
                            ["open", "pending"].includes(t.status)
                        ).length,
                        icon: Clock,
                        color: "text-yellow-600 bg-yellow-100"
                    },
                    {
                        title: "Resolved",
                        value: tickets.filter(t =>
                            t.status === "resolved"
                        ).length,
                        icon: CheckCircle,
                        color: "text-green-600 bg-green-100"
                    }
                ].map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={index}
                            className="bg-white border rounded-xl p-5 shadow-sm flex justify-between items-center"
                        >
                            <div>
                                <p className="text-sm text-gray-500">
                                    {item.title}
                                </p>

                                <h2 className="text-2xl font-bold mt-2 text-gray-800">
                                    {item.value}
                                </h2>
                            </div>

                            <div className={`p-3 rounded-xl ${item.color}`}>
                                <Icon size={25} />
                            </div>
                        </div>
                    );
                })}

            </div>

            {/* ERROR */}

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5 flex justify-between">
                    <span>{error}</span>

                    <button
                        onClick={() => {
                            fetchTickets();
                            fetchDevelopers();
                        }}
                        className="font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* TABLE */}

            <div className="bg-white rounded-xl border shadow-sm">

                {/* FILTERS */}

                <div className="p-5 border-b flex flex-col sm:flex-row gap-4 justify-between">

                    <div className="relative w-full sm:w-80">
                        <Search
                            className="absolute left-3 top-3 text-gray-400"
                            size={18}
                        />

                        <input
                            type="text"
                            placeholder="Search ticket, subject, student..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border rounded-lg px-4 py-2.5 outline-none"
                    >
                        <option value="All">All Status</option>
                        <option value="open">Open</option>
                        <option value="pending">Pending</option>
                        <option value="assigned">Assigned</option>
                        <option value="inprogress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>

                </div>

                {/* TABLE */}

                <div className="overflow-x-auto">
                    <table className="w-full text-left">

                        <thead className="bg-gray-50 text-gray-500 text-sm">
                            <tr>
                                <th className="p-4">Ticket ID</th>
                                <th className="p-4">Subject</th>
                                <th className="p-4">Student</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Priority</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Developer</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredTickets.map((ticket) => (
                                <tr
                                    key={ticket.id}
                                    className="border-t hover:bg-gray-50"
                                >
                                    <td className="p-4 text-sm font-semibold text-blue-600">
                                        #{ticket.id.slice(0, 8)}
                                    </td>

                                    <td className="p-4 text-sm font-medium text-gray-800">
                                        {ticket.title}
                                    </td>

                                    <td className="p-4 text-sm text-gray-600">
                                        {ticket.student?.name || "N/A"}
                                    </td>

                                    <td className="p-4 text-sm text-gray-600">
                                        {ticket.category || "General"}
                                    </td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityStyle(ticket.priority)}`}>
                                            {ticket.priority || "low"}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(ticket.status)}`}>
                                            {formatStatus(ticket.status)}
                                        </span>
                                    </td>

                                    <td className="p-4 text-sm text-gray-600">
                                        {ticket.developer?.name || "Not Assigned"}
                                    </td>

                                    <td className="p-4 text-sm text-gray-500">
                                        {formatDate(ticket.createdAt)}
                                    </td>

                                    <td className="p-4">
                                        <div className="flex flex-col gap-2">

                                            <button
                                                onClick={() => setSelectedTicket(ticket)}
                                                className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                                            >
                                                <Eye size={16} />
                                                View
                                            </button>

                                            <button
                                                onClick={() => openAssignModal(ticket)}
                                                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap"
                                            >
                                                <UserPlus size={16} />
                                                {ticket.developerId
                                                    ? "Reassign"
                                                    : "Assign Developer"}
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredTickets.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="9"
                                        className="text-center p-8 text-gray-500"
                                    >
                                        No tickets found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t text-sm text-gray-500">
                    Showing {filteredTickets.length} of {tickets.length} tickets
                </div>
            </div>

            {/* VIEW TICKET MODAL */}

            {selectedTicket && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-gray-800">
                                Ticket Details
                            </h2>

                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="text-gray-500 hover:text-red-600"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-800">
                            {selectedTicket.title}
                        </h3>

                        <p className="text-sm text-gray-500 mt-2 whitespace-pre-wrap">
                            {selectedTicket.description}
                        </p>

                        <div className="space-y-4 mt-6">

                            <div>
                                <p className="text-xs text-gray-500">Student</p>
                                <p className="font-medium text-sm">
                                    {selectedTicket.student?.name || "N/A"}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {selectedTicket.student?.email || "N/A"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Assigned Support</p>
                                <p className="font-medium text-sm">
                                    {selectedTicket.support?.name || "Unassigned"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Developer</p>
                                <p className="font-medium text-sm">
                                    {selectedTicket.developer?.name || "Not Assigned"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">Created Date</p>
                                <p className="font-medium text-sm">
                                    {formatDate(selectedTicket.createdAt)}
                                </p>
                            </div>

                            <div className="flex justify-between border-t pt-4">
                                <div>
                                    <p className="text-xs text-gray-500">Priority</p>
                                    <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs ${getPriorityStyle(selectedTicket.priority)}`}>
                                        {selectedTicket.priority || "low"}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">Status</p>
                                    <p className="font-semibold text-sm mt-1">
                                        {formatStatus(selectedTicket.status)}
                                    </p>
                                </div>
                            </div>

                        </div>

                        <button
                            onClick={() => setSelectedTicket(null)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg mt-6"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* ASSIGN DEVELOPER MODAL */}

            {assignTicket && (
                <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl p-6 w-full max-w-md">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-gray-800">
                                Assign Developer
                            </h2>

                            <button
                                onClick={() => {
                                    setAssignTicket(null);
                                    setAssignMessage("");
                                }}
                                className="text-gray-500 hover:text-red-600"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <p className="text-sm text-gray-500 mb-5">
                            Ticket: <span className="font-semibold text-gray-800">
                                {assignTicket.title}
                            </span>
                        </p>

                        <label className="block text-sm font-medium mb-2">
                            Select Developer
                        </label>

                        <select
                            value={selectedDeveloperId}
                            onChange={(e) =>
                                setSelectedDeveloperId(e.target.value)
                            }
                            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">
                                Choose Developer
                            </option>

                            {developers.map((developer) => (
                                <option
                                    key={developer.id}
                                    value={developer.id}
                                >
                                    {developer.name} ({developer.email})
                                </option>
                            ))}
                        </select>

                        {developers.length === 0 && (
                            <p className="text-sm text-orange-600 mt-2">
                                No developers found. Check your developers API.
                            </p>
                        )}

                        {assignMessage && (
                            <p className="text-sm mt-3 text-red-600">
                                {assignMessage}
                            </p>
                        )}

                        <button
                            onClick={handleAssignDeveloper}
                            disabled={
                                assignLoading ||
                                !selectedDeveloperId
                            }
                            className="w-full mt-5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold flex justify-center items-center gap-2"
                        >
                            {assignLoading ? (
                                <>
                                    <RefreshCw
                                        size={17}
                                        className="animate-spin"
                                    />
                                    Assigning...
                                </>
                            ) : (
                                <>
                                    <UserPlus size={17} />
                                    Assign Ticket
                                </>
                            )}
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
};

export default AssignedTickets;
