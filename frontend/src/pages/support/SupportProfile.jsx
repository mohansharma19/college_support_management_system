
import React, { useEffect, useState } from "react";
import axios from "axios";

import {
    User,
    Mail,
    Phone,
    Briefcase,
    Shield,
    Save,
    RefreshCw,
    Pencil,
    X,
    Image
} from "lucide-react";

const API_URL = "http://localhost:5000/api/support/profile";

const SupportProfile = () => {

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
        profileImage: "",
        isAvailable: true
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // FETCH PROFILE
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
                profileImage: data.profileImage || "",
                isAvailable: support.isAvailable ?? true
            });

        } catch (err) {
            console.error(err);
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

    // HANDLE CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile(prev => ({
            ...prev,
            [name]: value
        }));

        setSuccess("");
    };

    // UPDATE PROFILE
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
                    profileImage: profile.profileImage,
                    isAvailable: profile.isAvailable
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchProfile();

            setIsEditing(false);
            setSuccess("Profile updated successfully!");

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Failed to update profile"
            );
        } finally {
            setSaving(false);
        }
    };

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

    const inputClass = `w-full p-3 border border-gray-300 rounded-lg outline-none
    ${isEditing
            ? "bg-white focus:ring-2 focus:ring-blue-500"
            : "bg-gray-50 text-gray-600 cursor-not-allowed"
        }`;

    return (
        <div className="p-4 md:p-6 bg-gray-50 min-h-screen">

            {/* HEADER */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        My Profile
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage your support team profile information.
                    </p>
                </div>

                {!isEditing && (
                    <button
                        onClick={() => {
                            setIsEditing(true);
                            setError("");
                            setSuccess("");
                        }}
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg"
                    >
                        <Pencil size={18} />
                        Edit Profile
                    </button>
                )}

            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">

                {/* PROFILE HEADER */}
                <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">

                    <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border-2 border-blue-200">

                        {profile.profileImage ? (
                            <img
                                src={profile.profileImage}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                }}
                            />
                        ) : (
                            <User size={42} className="text-blue-600" />
                        )}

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

                {/* MESSAGES */}
                {error && (
                    <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                        {error}
                    </div>
                )}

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

                        {/* NAME */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={profile.name}
                                onChange={handleChange}
                                disabled={!isEditing}
                                required
                                className={inputClass}
                            />
                        </div>

                        {/* EMAIL */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={profile.email}
                                readOnly
                                className={`${inputClass} cursor-not-allowed`}
                            />
                        </div>

                        {/* PHONE */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                value={profile.phone}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={inputClass}
                            />
                        </div>

                        {/* DEPARTMENT */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Department
                            </label>

                            <input
                                type="text"
                                name="department"
                                value={profile.department}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={inputClass}
                            />
                        </div>

                        {/* DESIGNATION */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Designation
                            </label>

                            <input
                                type="text"
                                name="designation"
                                value={profile.designation}
                                onChange={handleChange}
                                disabled={!isEditing}
                                className={inputClass}
                            />
                        </div>

                        {/* AVAILABILITY */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Availability Status
                            </label>

                            <select
                                name="isAvailable"
                                value={String(profile.isAvailable)}
                                disabled={!isEditing}
                                onChange={(e) =>
                                    setProfile(prev => ({
                                        ...prev,
                                        isAvailable: e.target.value === "true"
                                    }))
                                }
                                className={inputClass}
                            >
                                <option value="true">Available</option>
                                <option value="false">Unavailable</option>
                            </select>
                        </div>

                        {/* PROFILE IMAGE URL */}
                        <div className="md:col-span-2">

                            <label className="block text-sm font-medium mb-2">
                                <span className="flex items-center gap-2">
                                    <Image size={17} />
                                    Profile Image URL
                                </span>
                            </label>

                            <input
                                type="url"
                                name="profileImage"
                                value={profile.profileImage}
                                onChange={handleChange}
                                disabled={!isEditing}
                                placeholder="https://example.com/profile.jpg"
                                className={inputClass}
                            />

                            {isEditing && (
                                <p className="text-xs text-gray-500 mt-2">
                                    Paste your image URL to update your profile picture.
                                </p>
                            )}

                        </div>

                    </div>

                    {/* BUTTONS */}
                    {isEditing && (
                        <div className="mt-8 flex flex-col sm:flex-row justify-end gap-3">

                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    setError("");
                                    setSuccess("");
                                    fetchProfile();
                                }}
                                disabled={saving}
                                className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-100"
                            >
                                <X size={18} />
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg"
                            >
                                {saving ? (
                                    <RefreshCw size={18} className="animate-spin" />
                                ) : (
                                    <Save size={18} />
                                )}

                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                        </div>
                    )}

                </form>
            </div>
        </div>
    );
};

export default SupportProfile;
