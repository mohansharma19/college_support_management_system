
import React, { useEffect, useState } from "react";
import {
  CheckCircle,
  Search,
  RefreshCw,
  Ticket,
  User,
  CalendarDays,
  AlertCircle,
  Loader2,
  Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api/developer";

const ResolvedTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // ================= FETCH RESOLVED TICKETS =================
  const fetchResolvedTickets = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${API_URL}/tickets`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error("Invalid API response. Check backend route.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tickets");
      }

      // Only resolved tickets
      const resolved = (data.tickets || []).filter(
        (ticket) => ticket.status === "resolved"
      );

      setTickets(resolved);

    } catch (err) {
      console.error("Resolved Tickets Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResolvedTickets();
  }, []);

  // ================= SEARCH =================
  const filteredTickets = tickets.filter((ticket) => {
    const searchText = search.toLowerCase();

    return (
      ticket.title?.toLowerCase().includes(searchText) ||
      ticket.category?.toLowerCase().includes(searchText) ||
      ticket.student?.name?.toLowerCase().includes(searchText) ||
      ticket.id?.toLowerCase().includes(searchText)
    );
  });

  // ================= PRIORITY STYLE =================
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
        <Loader2 className="animate-spin text-green-600" size={35} />
        <span className="ml-3 text-gray-600">
          Loading resolved tickets...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <CheckCircle className="text-green-600" size={28} />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              Resolved Tickets
            </h1>
          </div>

          <p className="text-gray-500 mt-2">
            View all technical tickets successfully resolved by you.
          </p>
        </div>

        <button
          onClick={fetchResolvedTickets}
          className="flex items-center justify-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700"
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
            {error}
          </div>
        </div>
      )}

      {/* SUMMARY CARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

        <div className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">
              Total Resolved
            </p>
            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {tickets.length}
            </h2>
          </div>

          <div className="bg-green-100 text-green-600 p-4 rounded-xl">
            <CheckCircle size={28} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">
              High Priority Resolved
            </p>
            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {
                tickets.filter(
                  (ticket) => ticket.priority?.toLowerCase() === "high"
                ).length
              }
            </h2>
          </div>

          <div className="bg-red-100 text-red-600 p-4 rounded-xl">
            <AlertCircle size={28} />
          </div>
        </div>

      </div>

      {/* SEARCH */}
      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <div className="relative">
          <Search
            className="absolute left-3 top-3 text-gray-400"
            size={20}
          />

          <input
            type="text"
            placeholder="Search by ticket, student or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* RESOLVED TICKETS TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            Completed Tickets ({filteredTickets.length})
          </h2>

          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
            Resolved
          </span>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="text-center py-16">
            <Ticket
              size={45}
              className="mx-auto text-gray-300 mb-3"
            />

            <h3 className="text-lg font-semibold text-gray-700">
              No resolved tickets found
            </h3>

            <p className="text-gray-500 text-sm mt-1">
              Resolved tickets will appear here.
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
                  <th className="p-4">Created Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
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
                      <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                        <CheckCircle size={14} />
                        Resolved
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() =>
                          navigate(`/developer/tickets/${ticket.id}`)
                        }
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        <Eye size={17} />
                        View Details
                      </button>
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

export default ResolvedTickets;
