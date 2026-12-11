
import React from "react";
import { Bell, Search, Menu, UserCircle } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = ({ setSidebarOpen }) => {
    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch (error) {
        console.error("Invalid user data:", error);
    }

    const role = user.role;

    const dashboardPaths = {
        student: "/student",
        support: "/support",
        developer: "/developer"
    };

    const basePath = dashboardPaths[role] || "/login";

    const notificationPath = `${basePath}/notifications`;
    const profilePath = `${basePath}/profile`;

    const portalTitles = {
        student: "Student Portal",
        support: "Support Portal",
        developer: "Developer Portal"
    };

    return (
        <nav className="bg-white shadow-sm border-b border-gray-200 px-4 md:px-6 py-3 flex items-center justify-between">

            {/* Left Section */}
            <div className="flex items-center gap-4">

                <button
                    onClick={() => setSidebarOpen(true)}
                    className="md:hidden text-gray-600 hover:text-blue-600"
                >
                    <Menu size={24} />
                </button>

                <div>
                    <h1 className="text-xl font-bold text-gray-800">
                        {portalTitles[role] || "College Support"}
                    </h1>

                    <p className="text-xs text-gray-500">
                        Welcome, {user.name || "User"}
                    </p>
                </div>

            </div>

            {/* Right Section */}
            <div className="flex items-center gap-4">

                {/* Search */}
                <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Search size={18} className="text-gray-500" />

                    <input
                        type="text"
                        placeholder="Search tickets..."
                        className="bg-transparent outline-none px-2 text-sm w-36"
                    />
                </div>

                {/* Notification */}
                <Link
                    to={notificationPath}
                    className="relative text-gray-600 hover:text-blue-600"
                >
                    <Bell size={22} />

                    <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
                </Link>

                {/* Profile */}
                <Link
                    to={profilePath}
                    className="text-blue-600 hover:text-blue-700"
                >
                    <UserCircle size={30} />
                </Link>

            </div>

        </nav>
    );
};

export default Navbar;
