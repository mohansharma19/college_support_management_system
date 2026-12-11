
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Eye,
    EyeOff,
    GraduationCap,
    Headset,
    Code
} from "lucide-react";
import API from "../services/api";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const roles = [
        {
            value: "student",
            label: "Student",
            icon: GraduationCap,
            dashboard: "/student/dashboard"
        },
        {
            value: "support",
            label: "Support Team",
            icon: Headset,
            dashboard: "/support/dashboard"
        },
        {
            value: "developer",
            label: "Developer",
            icon: Code,
            dashboard: "/developer/dashboard"
        }
    ];

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", {
                email: email.trim(),
                password
            });

            const { token, user } = response.data;

            // Validate server response
            if (!token || !user || !user.role) {
                setError("Invalid server response.");
                return;
            }

            // Verify selected role
            if (user.role !== role) {
                setError(
                    `This account is not registered as ${roles.find(item => item.value === role)?.label
                    }.`
                );
                return;
            }

            // Find dashboard according to role
            const selectedRole = roles.find(
                item => item.value === user.role
            );

            if (!selectedRole) {
                setError("Invalid user role.");
                return;
            }

            // Clear previous authentication
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            // Save new authentication
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Navigate according to role
            navigate(selectedRole.dashboard, {
                replace: true
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">

            <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg">

                <div className="flex flex-col items-center mb-7">
                    <div className="bg-blue-100 p-4 rounded-full mb-3">
                        <GraduationCap size={35} className="text-blue-600" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-800">
                        College Support
                    </h1>

                    <p className="text-gray-500 text-sm mt-2">
                        Login to your account
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">

                    {/* Role Selection */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Select Your Role
                        </label>

                        <div className="grid grid-cols-3 gap-2">
                            {roles.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <button
                                        key={item.value}
                                        type="button"
                                        onClick={() => {
                                            setRole(item.value);
                                            setError("");
                                        }}
                                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition ${role === item.value
                                                ? "border-blue-600 bg-blue-50 text-blue-600"
                                                : "border-gray-200 text-gray-500 hover:border-blue-300"
                                            }`}
                                    >
                                        <Icon size={25} />

                                        <span className="text-xs font-semibold text-center">
                                            {item.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-3.5 text-gray-500"
                            >
                                {showPassword ? (
                                    <EyeOff size={20} />
                                ) : (
                                    <Eye size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
                    >
                        {loading
                            ? "Logging in..."
                            : `Login as ${roles.find(item => item.value === role)?.label
                            }`
                        }
                    </button>

                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
};

export default Login;
