
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    Ticket,
    Clock,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    TrendingUp,
    Users
} from "lucide-react";

const SupportDashboard = () => {

    const [stats, setStats] = useState({
        totalTickets: 0,
        pendingTickets: 0,
        inProgressTickets: 0,
        resolvedTickets: 0,
        myAssignedTickets: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await axios.get(
                "http://localhost:5000/api/support/dashboard",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                setStats(response.data.stats);
            }

        } catch (err) {
            console.error("Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const statCards = [
        {
            title: "Total Tickets",
            value: stats.totalTickets,
            icon: Ticket,
            color: "bg-blue-100 text-blue-600",
            border: "border-blue-200"
        },
        {
            title: "Pending Tickets",
            value: stats.pendingTickets,
            icon: Clock,
            color: "bg-yellow-100 text-yellow-600",
            border: "border-yellow-200"
        },
        {
            title: "In Progress",
            value: stats.inProgressTickets,
            icon: AlertCircle,
            color: "bg-purple-100 text-purple-600",
            border: "border-purple-200"
        },
        {
            title: "Resolved Tickets",
            value: stats.resolvedTickets,
            icon: CheckCircle,
            color: "bg-green-100 text-green-600",
            border: "border-green-200"
        },
        {
            title: "My Assigned Tickets",
            value: stats.myAssignedTickets,
            icon: Users,
            color: "bg-orange-100 text-orange-600",
            border: "border-orange-200"
        }
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <RefreshCw className="animate-spin text-blue-600 mx-auto mb-3" size={32} />
                    <p className="text-gray-500">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Support Dashboard
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage and monitor student support tickets.
                    </p>
                </div>

                <button
                    onClick={fetchDashboard}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition"
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {/* Error */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg mb-6 flex justify-between items-center">
                    <span>{error}</span>

                    <button
                        onClick={fetchDashboard}
                        className="font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

                {statCards.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={index}
                            className={`bg-white border ${item.border} rounded-xl p-5 shadow-sm hover:shadow-md transition`}
                        >
                            <div className="flex items-center justify-between">

                                <div>
                                    <p className="text-sm text-gray-500 font-medium">
                                        {item.title}
                                    </p>

                                    <h2 className="text-3xl font-bold text-gray-800 mt-3">
                                        {item.value}
                                    </h2>
                                </div>

                                <div className={`p-4 rounded-xl ${item.color}`}>
                                    <Icon size={27} />
                                </div>

                            </div>
                        </div>
                    );
                })}

            </div>

            {/* Ticket Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Ticket Summary */}
                <div className="bg-white rounded-xl border shadow-sm p-6">

                    <h2 className="text-lg font-bold text-gray-800 mb-6">
                        Ticket Overview
                    </h2>

                    {[
                        {
                            title: "Pending",
                            value: stats.pendingTickets,
                            color: "bg-yellow-500"
                        },
                        {
                            title: "In Progress",
                            value: stats.inProgressTickets,
                            color: "bg-blue-500"
                        },
                        {
                            title: "Resolved",
                            value: stats.resolvedTickets,
                            color: "bg-green-500"
                        }
                    ].map((item, index) => {

                        const total = stats.totalTickets;
                        const percentage = total > 0
                            ? (item.value / total) * 100
                            : 0;

                        return (
                            <div key={index} className="mb-6 last:mb-0">

                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-gray-600">
                                        {item.title}
                                    </span>

                                    <span className="text-sm font-semibold text-gray-800">
                                        {item.value} ({Math.round(percentage)}%)
                                    </span>
                                </div>

                                <div className="w-full bg-gray-100 rounded-full h-2.5">
                                    <div
                                        className={`${item.color} h-2.5 rounded-full transition-all`}
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>

                            </div>
                        );
                    })}

                </div>

                {/* Assigned Tickets */}
                <div className="bg-white rounded-xl border shadow-sm p-6">

                    <h2 className="text-lg font-bold text-gray-800 mb-5">
                        My Work Summary
                    </h2>

                    <div className="flex items-center gap-4 bg-blue-50 rounded-xl p-5">

                        <div className="p-4 bg-blue-100 rounded-xl text-blue-600">
                            <Users size={30} />
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">
                                Assigned to Me
                            </p>

                            <h2 className="text-3xl font-bold text-gray-800 mt-1">
                                {stats.myAssignedTickets}
                            </h2>

                            <p className="text-xs text-gray-500 mt-1">
                                Total assigned tickets
                            </p>
                        </div>

                    </div>

                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 text-gray-600">
                            <TrendingUp size={18} />

                            <p className="text-sm">
                                Keep track of student support requests and resolve them on time.
                            </p>
                        </div>
                    </div>

                </div>

            </div>

        </div>
    );
};

export default SupportDashboard;
