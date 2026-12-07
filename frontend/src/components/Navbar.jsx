
import React from "react";
import { Bell, Search, Menu, UserCircle } from "lucide-react";

const Navbar = ({ setSidebarOpen }) => {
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
                        Student Portal
                    </h1>
                    <p className="text-xs text-gray-500">
                        Welcome to your learning space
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
                        placeholder="Search courses..."
                        className="bg-transparent outline-none px-2 text-sm w-36"
                    />
                </div>

                {/* Notification */}
                <button className="relative text-gray-600 hover:text-blue-600">
                    <Bell size={22} />
                    <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
                </button>

                {/* Profile */}
                <div className="flex items-center gap-2 cursor-pointer">
                    <UserCircle size={30} className="text-blue-600" />

                    <div className="hidden sm:block">
                        <p className="text-sm font-semibold text-gray-800">
                            Student
                        </p>
                        <p className="text-xs text-gray-500">
                            Learner
                        </p>
                    </div>
                </div>

            </div>

        </nav>
    );
};

export default Navbar;
