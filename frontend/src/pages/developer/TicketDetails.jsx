
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Ticket,
    User,
    Clock,
    CheckCircle,
    Loader2,
    AlertCircle
} from "lucide-react";

const API_URL = "http://localhost:5000/api/developer";

const TicketDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTicket = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/tickets/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Ticket not found");
            }

            setTicket(data.ticket || data);

        } catch (err) {
            console.error("Ticket Details Error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTicket();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={35} />
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="p-8 text-center">
                <AlertCircle className="mx-auto text-red-500 mb-3" size={40} />
                <h2 className="text-xl font-bold text-gray-800">
                    {error || "Ticket not found"}
                </h2>
                <button
                    onClick={() => navigate("/developer/resolved-tickets")}
                    className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg"
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">

            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-blue-600 mb-6"
            >
                <ArrowLeft size={20} />
                Back
            </button>

            <div className="bg-white rounded-xl shadow-sm p-6">

                <div className="flex items-center gap-3 mb-6">
                    <Ticket className="text-blue-600" size={28} />
                    <h1 className="text-2xl font-bold text-gray-800">
                        Ticket Details
                    </h1>
                </div>

                <div className="border-b pb-5 mb-5">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {ticket.title}
                    </h2>

                    <p className="text-sm text-gray-400 mt-2">
                        Ticket ID: {ticket.id}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <Detail
                        label="Category"
                        value={ticket.category || "General"}
                    />

                    <Detail
                        label="Priority"
                        value={ticket.priority}
                    />

                    <Detail
                        label="Status"
                        value={ticket.status}
                    />

                    <Detail
                        label="Student"
                        value={ticket.student?.name || "N/A"}
                    />

                    <Detail
                        label="Support Team"
                        value={ticket.support?.name || "Not Assigned"}
                    />

                    <Detail
                        label="Created At"
                        value={
                            ticket.createdAt
                                ? new Date(ticket.createdAt).toLocaleString()
                                : "N/A"
                        }
                    />

                </div>

                <div className="mt-8">
                    <h3 className="font-semibold text-gray-800 mb-3">
                        Description
                    </h3>

                    <div className="bg-gray-50 p-4 rounded-lg text-gray-700 whitespace-pre-wrap">
                        {ticket.description || "No description available."}
                    </div>
                </div>

                {/* COMMENTS */}
                <div className="mt-8">
                    <h3 className="font-semibold text-gray-800 mb-4">
                        Technical Comments
                    </h3>

                    {ticket.messages?.length > 0 ? (
                        <div className="space-y-3">
                            {ticket.messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className="bg-gray-50 p-4 rounded-lg"
                                >
                                    <p className="font-semibold text-gray-800">
                                        {msg.sender?.name || "User"}
                                    </p>

                                    <p className="text-gray-600 mt-2 whitespace-pre-wrap">
                                        {msg.message}
                                    </p>

                                    <p className="text-xs text-gray-400 mt-2">
                                        {new Date(msg.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">
                            No comments available.
                        </p>
                    )}
                </div>

                {ticket.status === "resolved" && (
                    <div className="mt-8 bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-2">
                        <CheckCircle size={20} />
                        This ticket has been successfully resolved.
                    </div>
                )}

            </div>
        </div>
    );
};

const Detail = ({ label, value }) => (
    <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="font-medium text-gray-800 capitalize">
            {value || "N/A"}
        </p>
    </div>
);

export default TicketDetails;
