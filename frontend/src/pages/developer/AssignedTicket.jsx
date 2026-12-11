
import React, { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  CalendarDays,
  Loader2
} from "lucide-react";

const API_URL = "http://localhost:5000/api/developer";

const AssignedTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // ================= FETCH ASSIGNED TICKETS =================
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please login again. Token not found.");
      }

      const response = await fetch(`${API_URL}/tickets`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        const text = await response.text();
        console.error("Backend HTML response:", text);

        throw new Error(
          "Invalid API response. Check backend route and server.js."
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tickets");
      }

      setTickets(data.tickets || []);
    } catch (err) {
      console.error("Assigned Tickets Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // ================= UPDATE TICKET STATUS =================
  const handleStatusChange = async (ticketId, status) => {
    try {
      setUpdatingId(ticketId);

      const response = await fetch(
        `${API_URL}/tickets/${ticketId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error("Invalid API response. Check backend routes.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      alert(data.message || "Ticket status updated successfully!");

      await fetchTickets();
    } catch (err) {
      console.error("Status Update Error:", err);
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // ================= FILTER TICKETS =================
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title?.toLowerCase().includes(search.toLowerCase()) ||
      ticket.category?.toLowerCase().includes(search.toLowerCase()) ||
      ticket.student?.name?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || ticket.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // ================= STATS =================
  const totalTickets = tickets.length;

  const pendingTickets = tickets.filter(
    (t) => ["open", "pending"].includes(t.status)
  ).length;

  const inProgressTickets = tickets.filter(
    (t) => t.status === "inprogress"
  ).length;

  const resolvedTickets = tickets.filter(
    (t) => t.status === "resolved"
  ).length;

  // ================= STATUS COLOR =================
  const getStatusStyle = (status) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "inprogress":
        return "bg-purple-100 text-purple-700";
      case "resolved":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // ================= PRIORITY COLOR =================
  const getPriorityStyle = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-orange-100 text-orange-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={35} />
        <span className="ml-3 text-gray-600">
          Loading assigned tickets...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Assigned Tickets
          </h1>
          <p className="text-gray-500 mt-1">
            Manage and resolve your assigned technical tickets.
          </p>
        </div>

        <button
          onClick={fetchTickets}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchTickets}
            className="mt-2 underline text-sm"
          >
            Try again
          </button>
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

        <StatCard
          title="Total Assigned"
          value={totalTickets}
          icon={<Ticket size={24} />}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Pending"
          value={pendingTickets}
          icon={<Clock size={24} />}
          color="bg-yellow-100 text-yellow-600"
        />

        <StatCard
          title="In Progress"
          value={inProgressTickets}
          icon={<AlertCircle size={24} />}
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Resolved"
          value={resolvedTickets}
          icon={<CheckCircle size={24} />}
          color="bg-green-100 text-green-600"
        />

      </div>

      {/* SEARCH AND FILTER */}
      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-4">

          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={20}
            />

            <input
              type="text"
              placeholder="Search by title, category or student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="pending">Pending</option>
            <option value="inprogress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

        </div>
      </div>

      {/* TICKETS TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">
            Ticket List ({filteredTickets.length})
          </h2>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="text-center py-16">
            <Ticket
              size={45}
              className="mx-auto text-gray-300 mb-3"
            />
            <h3 className="text-lg font-semibold text-gray-700">
              No tickets found
            </h3>
            <p className="text-gray-500 text-sm mt-1">
              No tickets match your current search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-gray-50 text-gray-600 text-sm">
                <tr>
                  <th className="p-4">Ticket</th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Update Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-gray-50"
                  >

                    <td className="p-4">
                      <p className="font-semibold text-gray-800">
                        {ticket.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {ticket.category || "General"}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        ID: {ticket.id}
                      </p>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User
                          size={17}
                          className="text-gray-400"
                        />
                        <span className="text-sm text-gray-700">
                          {ticket.student?.name || "N/A"}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getPriorityStyle(ticket.priority)}`}
                      >
                        {ticket.priority || "Low"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CalendarDays size={16} />
                        {ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString()
                          : "N/A"}
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(ticket.status)}`}
                      >
                        {ticket.status === "inprogress"
                          ? "In Progress"
                          : ticket.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {ticket.status === "resolved" ? (
                        <span className="text-green-600 text-sm font-semibold">
                          Completed
                        </span>
                      ) : (
                        <select
                          value={ticket.status}
                          disabled={updatingId === ticket.id}
                          onChange={(e) =>
                            handleStatusChange(
                              ticket.id,
                              e.target.value
                            )
                          }
                          className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                          <option value="open" disabled>
                            Open
                          </option>
                          <option value="pending">
                            Pending
                          </option>
                          <option value="inprogress">
                            In Progress
                          </option>
                          <option value="resolved">
                            Resolved
                          </option>
                        </select>
                      )}
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};

// ================= STAT CARD =================
const StatCard = ({ title, value, icon, color }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <h2 className="text-2xl font-bold text-gray-800 mt-2">
          {value}
        </h2>
      </div>

      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
    </div>
  );
};

export default AssignedTickets;
