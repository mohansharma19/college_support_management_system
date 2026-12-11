
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    TicketPlus,
    Tickets,
    Bell,
    User,
    LogOut,
    GraduationCap,
    PanelLeftClose,
    PanelLeftOpen,
    Plus,
    X,
    Users,
    MessageSquareText,
    Bug,
    Code,
    CheckCircle
} from "lucide-react";

const Sidebar = ({ sidebarOpen = false, setSidebarOpen = () => { } }) => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();

    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch (error) {
        console.error("Invalid user data:", error);
    }

    const isSupport = user.role === "support";
    const isDeveloper = user.role === "developer";

    const studentMenu = [
        { name: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
        { name: "Raise Ticket", path: "/student/raise-ticket", icon: TicketPlus },
        { name: "My Tickets", path: "/student/my-tickets", icon: Tickets },
        { name: "Notifications", path: "/student/notifications", icon: Bell },
        { name: "My Profile", path: "/student/profile", icon: User }
    ];

    const supportMenu = [
        { name: "Dashboard", path: "/support/dashboard", icon: LayoutDashboard },
        { name: "Assigned Tickets", path: "/support/assigned-tickets", icon: Tickets },
        { name: "All Tickets", path: "/support/all-tickets", icon: TicketPlus },
        { name: "Notifications", path: "/support/notifications", icon: Bell },
        { name: "My Profile", path: "/support/profile", icon: User },
        { name: "Student Details", path: "/support/student-details", icon: Users }
    ];

    const developerMenu = [
        { name: "Developer Dashboard", path: "/developer/dashboard", icon: LayoutDashboard },
        { name: "Assigned Tickets", path: "/developer/assigned-tickets", icon: Tickets },
        { name: "Resolved Tickets", path: "/developer/resolved-tickets", icon: CheckCircle },
        { name: "Notifications", path: "/developer/notifications", icon: Bell },
        { name: "Developer Profile", path: "/developer/profile", icon: User }
    ];

    const menuItems = isDeveloper
        ? developerMenu
        : isSupport
            ? supportMenu
            : studentMenu;

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
    };

    const handleNavigation = () => {
        setSidebarOpen(false);
    };

    const displayName =
        user.name ||
        (isDeveloper ? "Developer" : isSupport ? "Support Team" : "Student");

    const displayRole = isDeveloper
        ? "Developer Account"
        : isSupport
            ? "Support Account"
            : "Student Account";

    const dashboardPath = isDeveloper
        ? "/developer/dashboard"
        : isSupport
            ? "/support/dashboard"
            : "/student/dashboard";

    const quickActionPath = isDeveloper
        ? "/developer/assigned-tickets"
        : isSupport
            ? "/support/all-tickets"
            : "/student/raise-ticket";

    const quickActionLabel = isDeveloper
        ? "Assigned Tickets"
        : isSupport
            ? "View Tickets"
            : "New Ticket";

    return (
        <>
            {sidebarOpen && (
                <div
                    onClick={handleNavigation}
                    className="fixed inset-0 bg-black/40 z-40 md:hidden"
                />
            )}

            <aside
                className={`
                    fixed md:sticky top-0 left-0 z-50 h-screen shrink-0
                    bg-[#171717] text-gray-300 flex flex-col
                    border-r border-gray-800 transition-all duration-300
                    ${collapsed ? "w-[72px]" : "w-64"}
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
                `}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
                    {!collapsed && (
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-600 p-2 rounded-lg">
                                <GraduationCap size={22} className="text-white" />
                            </div>

                            <div>
                                <h1 className="text-sm font-semibold text-white">
                                    College Support
                                </h1>
                                <p className="text-[11px] text-gray-500">
                                    {isDeveloper ? "Developer Portal" : isSupport ? "Support Portal" : "Student Portal"}
                                </p>
                            </div>
                        </div>
                    )}

                    {collapsed && (
                        <div className="bg-blue-600 p-2 rounded-lg mx-auto">
                            <GraduationCap size={22} className="text-white" />
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setCollapsed(!collapsed)}
                        className="hidden md:block text-gray-400 hover:text-white"
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                        {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
                    </button>

                    <button
                        type="button"
                        onClick={handleNavigation}
                        className="md:hidden text-gray-400 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Quick Action */}
                <div className="p-3">
                    <NavLink
                        to={quickActionPath}
                        onClick={handleNavigation}
                        title={quickActionLabel}
                        className={`flex items-center gap-3 rounded-lg border border-gray-700 hover:bg-[#252525] text-white transition p-3 ${collapsed ? "justify-center" : ""}`}
                    >
                        <Plus size={20} />
                        {!collapsed && <span className="text-sm font-medium">{quickActionLabel}</span>}
                    </NavLink>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto px-3 py-3">
                    {!collapsed && (
                        <p className="text-xs text-gray-500 px-3 mb-3">MENU</p>
                    )}

                    <nav className="space-y-1">
                        {menuItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === dashboardPath}
                                    onClick={handleNavigation}
                                    title={collapsed ? item.name : ""}
                                    className={({ isActive }) => `
                                        flex items-center gap-3 px-3 py-3 rounded-lg
                                        transition-all duration-200
                                        ${collapsed ? "justify-center" : ""}
                                        ${isActive
                                            ? "bg-[#303030] text-white"
                                            : "text-gray-400 hover:bg-[#252525] hover:text-white"
                                        }
                                    `}
                                >
                                    <Icon size={20} />
                                    {!collapsed && <span className="text-sm">{item.name}</span>}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* Profile & Logout */}
                <div className="border-t border-gray-800 p-3">
                    <div className={`flex items-center gap-3 p-2 ${collapsed ? "justify-center" : ""}`}>
                        <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold shrink-0">
                            {displayName.charAt(0).toUpperCase()}
                        </div>

                        {!collapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-white font-medium truncate">{displayName}</p>
                                <p className="text-xs text-gray-500">{displayRole}</p>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        title={collapsed ? "Logout" : ""}
                        className={`flex items-center gap-3 w-full p-3 mt-2 rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition ${collapsed ? "justify-center" : ""}`}
                    >
                        <LogOut size={20} />
                        {!collapsed && <span className="text-sm">Logout</span>}
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
