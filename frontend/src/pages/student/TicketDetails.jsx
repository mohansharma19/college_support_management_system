
import React from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Ticket,
    Clock,
    CheckCircle,
    AlertCircle,
    MessageCircle,
    User,
    Calendar,
    Building2
} from "lucide-react";

const TicketDetails = () => {
    const { id } = useParams();

    // Demo ticket data
    const ticket = {
        id: id || "TKT-1001",
        subject: "Unable to access college portal",
        department: "IT Support",
        priority: "High",
        status: "In Progress",
        description:
            "I am unable to log in to the college student portal. Whenever I enter my email and password, it shows an invalid credentials error. Please help me resolve this issue.",
        createdAt: "09 December 2026",
        updatedAt: "09 December 2026",
        studentName: "Mohan Sharma"
    };

    const updates = [
        {
            id: 1,
            title: "Ticket Submitted",
            description: "Your support ticket has been submitted successfully.",
            date: "09 Dec 2026, 10:00 AM",
            status: "completed"
        },
        {
            id: 2,
            title: "Ticket Assigned",
            description: "Your ticket has been assigned to the IT Support team.",
            date: "09 Dec 2026, 10:30 AM",
            status: "completed"
        },
        {
            id: 3,
            title: "In Progress",
            description: "Support team is currently working on your issue.",
            date: "09 Dec 2026, 11:00 AM",
            status: "current"
        },
        {
            id: 4,
            title: "Resolved",
            description: "Your issue will be marked resolved after completion.",
            date: "Pending",
            status: "pending"
        }
    ];

    const statusStyle = {
        Pending: "bg-yellow-100 text-yellow-700",
        "In Progress": "bg-blue-100 text-blue-700",
        Resolved: "bg-green-100 text-green-700"
    };

    const priorityStyle = {
        High: "bg-red-100 text-red-700",
        Medium: "bg-orange-100 text-orange-700",
        Low: "bg-green-100 text-green-700"
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div>
                    <Link
                        to="/student/my-tickets"
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 mb-3"
                    >
                        <ArrowLeft size={17} />
                        Back to My Tickets
                    </Link>

                    <h1 className="text-2xl font-bold text-gray-800">
                        Ticket Details
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        View complete information about your support request.
                    </p>
                </div>

                <span className={`h-fit px-4 py-2 rounded-full text-sm font-semibold ${statusStyle[ticket.status]}`}>
                    {ticket.status}
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Details */}
                <div className="lg:col-span-2 space-y-6">

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

                        <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-gray-100 pb-5">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Ticket ID
                                </p>

                                <h2 className="text-xl font-bold text-blue-600 mt-1">
                                    {ticket.id}
                                </h2>
                            </div>

                            <Ticket size={30} className="text-blue-500" />
                        </div>

                        <div className="py-5 space-y-4">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">
                                    Subject
                                </p>
                                <h3 className="text-lg font-semibold text-gray-800">
                                    {ticket.subject}
                                </h3>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500 mb-2">
                                    Description
                                </p>
                                <p className="text-gray-700 leading-7">
                                    {ticket.description}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-gray-100 pt-5">

                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <Building2 className="text-blue-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Department
                                    </p>
                                    <p className="font-medium text-gray-800">
                                        {ticket.department}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-purple-50 rounded-lg">
                                    <AlertCircle className="text-purple-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Priority
                                    </p>
                                    <span className={`text-sm font-semibold px-2 py-1 rounded ${priorityStyle[ticket.priority]}`}>
                                        {ticket.priority}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <Calendar className="text-green-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Created On
                                    </p>
                                    <p className="font-medium text-gray-800">
                                        {ticket.createdAt}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-orange-50 rounded-lg">
                                    <Clock className="text-orange-600" size={20} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Last Updated
                                    </p>
                                    <p className="font-medium text-gray-800">
                                        {ticket.updatedAt}
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Ticket Updates */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

                        <h2 className="text-lg font-bold text-gray-800 mb-6">
                            Ticket Activity
                        </h2>

                        <div className="space-y-6">
                            {updates.map((item, index) => (
                                <div key={item.id} className="flex gap-4">

                                    <div className="flex flex-col items-center">
                                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${item.status === "completed"
                                                ? "bg-green-100 text-green-600"
                                                : item.status === "current"
                                                    ? "bg-blue-100 text-blue-600"
                                                    : "bg-gray-100 text-gray-400"
                                            }`}>
                                            {item.status === "completed"
                                                ? <CheckCircle size={19} />
                                                : item.status === "current"
                                                    ? <Clock size={19} />
                                                    : <AlertCircle size={19} />
                                            }
                                        </div>

                                        {index !== updates.length - 1 && (
                                            <div className="w-0.5 h-12 bg-gray-200 mt-2"></div>
                                        )}
                                    </div>

                                    <div className="pb-2">
                                        <h3 className="font-semibold text-gray-800">
                                            {item.title}
                                        </h3>

                                        <p className="text-sm text-gray-500 mt-1">
                                            {item.description}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-2">
                                            {item.date}
                                        </p>
                                    </div>

                                </div>
                            ))}
                        </div>
                    </div>

                </div>

                {/* Sidebar Information */}
                <div className="space-y-6">

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">

                        <h2 className="font-bold text-gray-800 mb-4">
                            Student Information
                        </h2>

                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-11 h-11 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="text-blue-600" />
                            </div>

                            <div>
                                <p className="font-semibold text-gray-800">
                                    {ticket.studentName}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Student
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-4">
                            <p className="text-xs text-gray-500">
                                Ticket Number
                            </p>
                            <p className="font-semibold text-gray-800 mt-1">
                                {ticket.id}
                            </p>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                        <div className="flex items-center gap-2 text-blue-700 mb-2">
                            <MessageCircle size={20} />
                            <h3 className="font-semibold">
                                Need More Help?
                            </h3>
                        </div>

                        <p className="text-sm text-blue-700 mb-4">
                            Contact the support team if you have additional information about this issue.
                        </p>

                        <Link
                            to="/student/chat"
                            className="block text-center bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                        >
                            Chat with Support
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default TicketDetails;
