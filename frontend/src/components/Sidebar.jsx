
import React from "react";
import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    TicketPlus,
    Tickets,
    MessageCircle,
    Bell,
    User,
    LogOut,
    GraduationCap,
    X
} from "lucide-react";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {

    const menuItems = [
        {
            name: "Dashboard",
            path: "/student/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Raise Ticket",
            path: "/student/raise-ticket",
            icon: TicketPlus
        },
        {
            name: "My Tickets",
            path: "/student/my-tickets",
            icon: Tickets
        },
        {
            name: "Chat Support",
            path: "/student/chat",
            icon: MessageCircle
        },
        {
            name: "Notifications",
            path: "/student/notifications",
            icon: Bell
        },
        {
            name: "My Profile",
            path: "/student/profile",
            icon: User
        }
    ];

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };

    return (
        <>
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                />
            )}

            <aside
                className={`
          fixed md:static top-0 left-0 z-50
          h-screen w-64 bg-gray-900 text-white
          flex flex-col transition-transform duration-300
          ${sidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-full md:translate-x-0"
                    }
        `}
            >

                {/* Logo Section */}
                <div className="flex items-center justify-between px-5 py-5 border-b border-gray-700">

                    <div className="flex items-center gap-3">
                        <GraduationCap
                            size={30}
                            className="text-blue-400"
                        />

                        <div>
                            <h1 className="text-lg font-bold">
                                College Support
                            </h1>
                            <p className="text-xs text-gray-400">
                                Student Portal
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="md:hidden text-gray-400 hover:text-white"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Navigation Menu */}
                <div className="flex-1 px-4 py-6 overflow-y-auto">

                    <p className="text-xs text-gray-500 uppercase tracking-wider px-3 mb-4">
                        Main Menu
                    </p>

                    <nav className="space-y-2">

                        {menuItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === "/student/dashboard"}
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-lg
                    transition-all duration-200
                    ${isActive
                                            ? "bg-blue-600 text-white shadow-md"
                                            : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                        }`
                                    }
                                >
                                    <Icon size={20} />

                                    <span className="text-sm font-medium">
                                        {item.name}
                                    </span>

                                </NavLink>
                            );
                        })}

                    </nav>

                </div>

                {/* Logout Section */}
                <div className="p-4 border-t border-gray-700">

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3
            text-red-400 hover:bg-red-500/10
            rounded-lg transition-all duration-200"
                    >
                        <LogOut size={20} />

                        <span className="text-sm font-medium">
                            Logout
                        </span>

                    </button>

                </div>

            </aside>
        </>
    );
};

export default Sidebar;
