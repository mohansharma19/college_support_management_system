
import React from "react";
import { Link } from "react-router-dom";
import {
    GraduationCap,
    Ticket,
    MessageCircle,
    Bell,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

const Home = () => {
    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

                    <div className="flex items-center gap-2">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <GraduationCap className="text-white" size={25} />
                        </div>
                        <span className="text-xl font-bold text-slate-800">
                            College Support
                        </span>
                    </div>

                    <div className="flex gap-3">
                        <Link
                            to="/login"
                            className="px-5 py-2 text-blue-600 font-semibold hover:bg-blue-50 rounded-lg"
                        >
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                        >
                            Register
                        </Link>
                    </div>

                </div>
            </nav>

            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">

                <div>
                    <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                        Student Support Portal
                    </span>

                    <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mt-6 leading-tight">
                        Your Problems,
                        <span className="text-blue-600"> Our Support.</span>
                    </h1>

                    <p className="text-slate-600 text-lg mt-6 leading-relaxed">
                        A simple platform for students to raise complaints,
                        request assistance and track their support tickets
                        in one place.
                    </p>

                    <div className="flex flex-wrap gap-4 mt-8">
                        <Link
                            to="/register"
                            className="flex items-center gap-2 bg-blue-600 text-white px-7 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                        >
                            Get Started
                            <ArrowRight size={20} />
                        </Link>

                        <Link
                            to="/login"
                            className="border border-slate-300 px-7 py-3 rounded-xl font-semibold text-slate-700 hover:bg-slate-100 transition"
                        >
                            Login to Portal
                        </Link>
                    </div>
                </div>

                {/* Support Illustration Card */}
                <div className="bg-blue-600 rounded-3xl p-8 md:p-12 text-white shadow-xl">
                    <div className="bg-white/15 rounded-2xl p-6 mb-5">
                        <Ticket size={40} />
                        <h2 className="text-2xl font-bold mt-4">
                            Raise a Ticket
                        </h2>
                        <p className="text-blue-100 mt-2">
                            Submit your complaints and requests easily.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/15 p-5 rounded-2xl">
                            <MessageCircle size={30} />
                            <h3 className="font-semibold mt-3">Live Support</h3>
                        </div>

                        <div className="bg-white/15 p-5 rounded-2xl">
                            <Bell size={30} />
                            <h3 className="font-semibold mt-3">Updates</h3>
                        </div>
                    </div>
                </div>

            </section>

            {/* Features */}
            <section className="bg-white py-16">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-slate-900">
                            How We Help Students
                        </h2>
                        <p className="text-slate-500 mt-3">
                            Everything you need for college support.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-7">

                        <div className="p-7 rounded-2xl border border-slate-200 hover:shadow-lg transition">
                            <Ticket className="text-blue-600" size={35} />
                            <h3 className="text-xl font-bold mt-5">
                                Raise Complaints
                            </h3>
                            <p className="text-slate-500 mt-3">
                                Create support tickets for your college-related problems.
                            </p>
                        </div>

                        <div className="p-7 rounded-2xl border border-slate-200 hover:shadow-lg transition">
                            <MessageCircle className="text-blue-600" size={35} />
                            <h3 className="text-xl font-bold mt-5">
                                Chat Support
                            </h3>
                            <p className="text-slate-500 mt-3">
                                Communicate with the support team and get assistance.
                            </p>
                        </div>

                        <div className="p-7 rounded-2xl border border-slate-200 hover:shadow-lg transition">
                            <ShieldCheck className="text-blue-600" size={35} />
                            <h3 className="text-xl font-bold mt-5">
                                Track Requests
                            </h3>
                            <p className="text-slate-500 mt-3">
                                Check whether your complaint is pending, in progress or resolved.
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-300 py-7 text-center">
                <p>
                    © 2026 College Support Management System. All rights reserved.
                </p>
            </footer>

        </div>
    );
};

export default Home;
