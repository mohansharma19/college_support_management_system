
import React, { useEffect, useState } from "react";
import axios from "axios";

import {
    User,
    Mail,
    Phone,
    Briefcase,
    Shield,
    Save,
    RefreshCw
} from "lucide-react";

const API_URL = "http://localhost:5000/api/support/profile";

const SupportProfile = () => {

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
        isAvailable: true
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ================= FETCH PROFILE =================
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await axios.get(
                `${API_URL}/me`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = response.data.profile;
            const support = data.supportProfile || {};

            setProfile({
                name: data.name || "",
                email: data.email || "",
                phone: data.phone || "",
                department: support.department || "",
                designation: support.designation || "",
                isAvailable: support.isAvailable ?? true
            });

        } catch (err) {
            console.error("Fetch profile error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to fetch profile"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // ================= HANDLE CHANGE =================
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile(prev => ({
            ...prev,
            [name]: value
        }));

        setSuccess("");
    };

    // ================= UPDATE PROFILE =================
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await axios.put(
                `${API_URL}/update`,
                {
                    name: profile.name,
                    phone: profile.phone,
                    department: profile.department,
                    designation: profile.designation,
                    isAvailable: profile.isAvailable
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updated = response.data.profile;

            setProfile(prev => ({
                ...prev,
                name: updated.name || "",
                phone: updated.phone || "",
                department: updated.department || "",
                designation: updated.designation || "",
                isAvailable: updated.isAvailable
            }));

            setSuccess("Profile updated successfully!");

        } catch (err) {
            console.error("Update profile error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update profile"
            );
        } finally {
            setSaving(false);
        }
    };

    // ================= LOADING =================
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <RefreshCw
                    size={30}
                    className="animate-spin text-blue-600"
                />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 bg-gray-50 min-h-screen">

            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">
                    My Profile
                </h1>

                <p className="text-gray-500 mt-1">
                    Manage your support team profile information.
                </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">

                {/* Profile Header */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-8">

                    <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
                        <User size={38} className="text-blue-600" />
                    </div>

                    <div className="text-center sm:text-left">
                        <h2 className="text-xl font-semibold text-gray-800">
                            {profile.name || "Support Team Member"}
                        </h2>

                        <p className="text-gray-500 text-sm">
                            {profile.designation || "Support Team"}
                        </p>

                        <p className="text-gray-500 text-sm mt-1">
                            {profile.department || "Department not assigned"}
                        </p>

                        <span className={`inline-block mt-2 text-sm font-medium ${profile.isAvailable
                                ? "text-green-600"
                                : "text-orange-600"
                            }`}>
                            {profile.isAvailable ? "Available" : "Unavailable"}
                        </span>
                    </div>

                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="mb-5 p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <h3 className="font-semibold text-gray-700 mb-5">
                        Personal Information
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full Name
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-500">
                                <User size={18} className="text-gray-400" />

                                <input
                                    type="text"
                                    name="name"
                                    value={profile.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter full name"
                                    className="w-full p-3 outline-none bg-transparent"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-lg px-3 bg-gray-50">
                                <Mail size={18} className="text-gray-400" />

                                <input
                                    type="email"
                                    name="email"
                                    value={profile.email}
                                    readOnly
                                    className="w-full p-3 outline-none bg-transparent text-gray-500 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-500">
                                <Phone size={18} className="text-gray-400" />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={profile.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    className="w-full p-3 outline-none bg-transparent"
                                />
                            </div>
                        </div>

                        {/* Department */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Department
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-500">
                                <Briefcase size={18} className="text-gray-400" />

                                <input
                                    type="text"
                                    name="department"
                                    value={profile.department}
                                    onChange={handleChange}
                                    placeholder="Enter department"
                                    className="w-full p-3 outline-none bg-transparent"
                                />
                            </div>
                        </div>

                        {/* Designation */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Designation
                            </label>

                            <div className="flex items-center border border-gray-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-500">
                                <Shield size={18} className="text-gray-400" />

                                <input
                                    type="text"
                                    name="designation"
                                    value={profile.designation}
                                    onChange={handleChange}
                                    placeholder="Enter designation"
                                    className="w-full p-3 outline-none bg-transparent"
                                />
                            </div>
                        </div>

                        {/* Availability */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Availability Status
                            </label>

                            <select
                                name="isAvailable"
                                value={String(profile.isAvailable)}
                                onChange={(e) =>
                                    setProfile(prev => ({
                                        ...prev,
                                        isAvailable: e.target.value === "true"
                                    }))
                                }
                                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                                <option value="true">Available</option>
                                <option value="false">Unavailable</option>
                            </select>
                        </div>

                    </div>

                    {/* Save Button */}
                    <div className="mt-8 flex justify-end">

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg transition"
                        >
                            {saving ? (
                                <RefreshCw size={18} className="animate-spin" />
                            ) : (
                                <Save size={18} />
                            )}

                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
};

export default SupportProfile;
