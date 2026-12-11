
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Eye,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";

const AllTickets = () => {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH ALL TICKETS
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login again.");
        return;
      }

      const response = await axios.get(
        "http://localhost:5000/api/support/tickets",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setTickets(
        Array.isArray(response.data.tickets)
          ? response.data.tickets
          : []
      );

    } catch (err) {
      console.error("Fetch Tickets Error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Unable to fetch tickets"
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // VIEW TICKET DETAILS
  const handleViewTicket = (ticket) => {
    if (!ticket?.id) {
      console.error("Ticket ID missing:", ticket);
      setError("Ticket ID missing. Please refresh tickets.");
      return;
    }

    // Actual ticket UUID ke saath navigate karo
    navigate(`/support/ticket-details/${ticket.id}`);
  };

  // SEARCH AND FILTER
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

    const matchesPriority =
      priorityFilter === "All" ||
      ticket.priority?.toLowerCase() === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // STATUS STYLE
  const getStatusStyle = (status) => {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-700";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      case "closed":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // PRIORITY STYLE
  const getPriorityStyle = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "text-red-600 bg-red-50";
      case "medium":
        return "text-orange-600 bg-orange-50";
      default:
        return "text-green-600 bg-green-50";
    }
  };

  // FORMAT HELPERS
  const formatStatus = (status) =>
    status?.replaceAll("_", " ").replace(
      /\b\w/g,
      char => char.toUpperCase()
    ) || "N/A";

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // LOADING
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

  // STATS
  const stats = [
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
      title: "In Progress",
      value: tickets.filter(t =>
        t.status === "in_progress"
      ).length,
      icon: AlertCircle,
      color: "text-blue-600 bg-blue-100"
    },
    {
      title: "Resolved",
      value: tickets.filter(t =>
        t.status === "resolved"
      ).length,
      icon: CheckCircle,
      color: "text-green-600 bg-green-100"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">

      {/* HEADER */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            All Tickets
          </h1>

          <p className="text-gray-500 mt-1">
            Manage and monitor all student support tickets.
          </p>
        </div>

        <button
          onClick={fetchTickets}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6 flex justify-between gap-3">
          <span>{error}</span>

          <button
            onClick={fetchTickets}
            className="font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
        {stats.map((item, index) => {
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

      {/* TABLE */}
      <div className="bg-white rounded-xl border shadow-sm">

        {/* FILTERS */}
        <div className="p-5 border-b flex flex-col lg:flex-row gap-4 justify-between">

          <div className="relative w-full lg:w-80">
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

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg px-4 py-2.5 outline-none"
            >
              <option value="All">All Status</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border rounded-lg px-4 py-2.5 outline-none"
            >
              <option value="All">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* TICKETS TABLE */}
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
                    #{ticket.id?.slice(0, 8) || "N/A"}
                  </td>

                  <td className="p-4 text-sm font-medium text-gray-800">
                    {ticket.title}
                  </td>

                  <td className="p-4 text-sm text-gray-600">
                    {ticket.student?.name || "Unknown"}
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

                  <td className="p-4 text-sm text-gray-500">
                    {formatDate(ticket.createdAt)}
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => handleViewTicket(ticket)}
                      disabled={!ticket.id}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium disabled:opacity-40"
                    >
                      <Eye size={17} />
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredTickets.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center p-8 text-gray-500"
                  >
                    No tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t text-sm text-gray-500">
          Showing {filteredTickets.length} of {tickets.length} tickets
        </div>
      </div>
    </div>
  );
};

export default AllTickets;
