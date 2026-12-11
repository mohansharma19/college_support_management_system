
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle,
  RotateCcw,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Code,
  CalendarDays,
  User
} from "lucide-react";

import { getDeveloperDashboard } from "../../services/developerService";

const DeveloperDashboard = () => {

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDeveloperDashboard();

      if (data.success) {
        setDashboard(data);
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load developer dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = dashboard?.stats;

  const statCards = [
    {
      title: "Total Assigned",
      value: stats?.totalAssignedTickets ?? 0,
      icon: Ticket,
      color: "blue",
      link: "/developer/tickets"
    },
    {
      title: "Pending Tickets",
      value: stats?.pendingTickets ?? 0,
      icon: Clock,
      color: "yellow",
      link: "/developer/tickets"
    },
    {
      title: "In Progress",
      value: stats?.inProgressTickets ?? 0,
      icon: Code,
      color: "purple",
      link: "/developer/in-progress"
    },
    {
      title: "Fixed Tickets",
      value: stats?.fixedTickets ?? 0,
      icon: CheckCircle,
      color: "green",
      link: "/developer/fixed"
    },
    {
      title: "Reopened Tickets",
      value: stats?.reopenedTickets ?? 0,
      icon: RotateCcw,
      color: "orange",
      link: "/developer/reopened"
    },
    {
      title: "High Priority",
      value: stats?.highPriorityTickets ?? 0,
      icon: AlertCircle,
      color: "red",
      link: "/developer/tickets"
    }
  ];

  const colors = {
    blue: "bg-blue-100 text-blue-600",
    yellow: "bg-yellow-100 text-yellow-600",
    purple: "bg-purple-100 text-purple-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    red: "bg-red-100 text-red-600"
  };

  const getStatusStyle = (status) => {
    const styles = {
      open: "bg-blue-100 text-blue-700",
      pending: "bg-yellow-100 text-yellow-700",
      assigned: "bg-blue-100 text-blue-700",
      in_progress: "bg-purple-100 text-purple-700",
      fixed: "bg-green-100 text-green-700",
      reopened: "bg-orange-100 text-orange-700",
      resolved: "bg-emerald-100 text-emerald-700",
      closed: "bg-gray-100 text-gray-700"
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto text-blue-600 mb-3" size={35} />
          <p className="text-gray-600 font-medium">
            Loading Developer Dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="mx-auto text-red-500 mb-3" size={35} />
          <p className="text-red-700 font-medium mb-4">
            {error}
          </p>

          <button
            onClick={fetchDashboard}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const recentTickets = dashboard?.recentTickets || [];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Developer Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            Manage your assigned tickets and technical tasks.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="flex items-center justify-center gap-2 bg-white border border-gray-200 px-4 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 transition"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* WELCOME CARD */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-600 rounded-2xl p-6 md:p-8 text-white mb-7 shadow-sm">

        <div className="flex items-center gap-3 mb-3">
          <div className="bg-white/20 p-3 rounded-xl">
            <Code size={28} />
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold">
              Welcome, Developer!
            </h2>
            <p className="text-blue-100 text-sm">
              Your technical workspace
            </p>
          </div>
        </div>

        <p className="text-blue-100 max-w-2xl">
          Check tickets assigned by the Support Team,
          resolve technical issues and keep track of your progress.
        </p>

      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

        {statCards.map((card, index) => {
          const Icon = card.icon;

          return (
            <Link
              to={card.link}
              key={index}
              className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-gray-500 text-sm font-medium">
                    {card.title}
                  </p>

                  <h3 className="text-3xl font-bold text-gray-800 mt-2">
                    {card.value}
                  </h3>
                </div>

                <div className={`p-4 rounded-xl ${colors[card.color]}`}>
                  <Icon size={25} />
                </div>

              </div>
            </Link>
          );
        })}

      </div>

      {/* RECENT TICKETS */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">

        <div className="flex items-center justify-between p-5 border-b border-gray-100">

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Recent Assigned Tickets
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Your latest assigned technical issues
            </p>
          </div>

          <Link
            to="/developer/tickets"
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-semibold"
          >
            View All
            <ArrowRight size={17} />
          </Link>

        </div>

        {recentTickets.length === 0 ? (

          <div className="py-14 text-center">
            <Ticket size={45} className="mx-auto text-gray-300 mb-3" />

            <h3 className="text-gray-700 font-semibold">
              No Tickets Assigned
            </h3>

            <p className="text-gray-400 text-sm mt-1">
              New tickets assigned by Support Team will appear here.
            </p>
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="p-4 font-semibold">Ticket</th>
                  <th className="p-4 font-semibold">Student</th>
                  <th className="p-4 font-semibold">Priority</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Assigned Support</th>
                  <th className="p-4 font-semibold">Date</th>
                  <th className="p-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {recentTickets.map((ticket) => (

                  <tr
                    key={ticket.id}
                    className="hover:bg-gray-50 transition"
                  >

                    <td className="p-4">
                      <p className="font-semibold text-gray-800">
                        {ticket.title}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        #{ticket.id.slice(0, 8)}
                      </p>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User size={17} className="text-gray-400" />

                        <span className="text-sm text-gray-700">
                          {ticket.student?.name || "N/A"}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${ticket.priority === "high"
                          ? "bg-red-100 text-red-700"
                          : ticket.priority === "medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusStyle(ticket.status)}`}>
                        {ticket.status.replace("_", " ")}
                      </span>
                    </td>

                    <td className="p-4 text-sm text-gray-600">
                      {ticket.support?.name || "N/A"}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <CalendarDays size={15} />

                        {new Date(ticket.createdAt).toLocaleDateString("en-IN")}
                      </div>
                    </td>

                    <td className="p-4">
                      <Link
                        to={`/developer/tickets/${ticket.id}`}
                        className="text-blue-600 hover:text-blue-800 font-semibold text-sm"
                      >
                        View Details
                      </Link>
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

export default DeveloperDashboard;
