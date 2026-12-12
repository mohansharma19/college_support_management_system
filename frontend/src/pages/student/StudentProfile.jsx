
import React, { useEffect, useState } from "react";

import {
    User,
    Mail,
    Phone,
    GraduationCap,
    Calendar,
    Edit,
    Save,
    X,
    Lock,
    Loader2,
    Image
} from "lucide-react";

import API from "../../services/api";

const StudentProfile = () => {

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        profileImage: "",
        role: "",
        createdAt: ""
    });

    const [originalProfile, setOriginalProfile] = useState(null);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    // ================= FETCH PROFILE =================

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await API.get("/profile/me", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const user = response.data.user;

            const userProfile = {
                ...user,
                profileImage: user.profileImage || ""
            };

            setProfile(userProfile);
            setOriginalProfile(userProfile);

        } catch (err) {
            console.error("Profile Fetch Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load profile."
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

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));

        setSuccess("");
    };

    // ================= UPDATE PROFILE =================

    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const response = await API.put(
                "/profile/me",
                {
                    name: profile.name,
                    phone: profile.phone,
                    profileImage: profile.profileImage
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = response.data.user;

            setProfile(updatedUser);
            setOriginalProfile(updatedUser);

            // UPDATE LOCAL STORAGE

            const storedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...storedUser,
                    name: updatedUser.name,
                    phone: updatedUser.phone,
                    profileImage: updatedUser.profileImage
                })
            );

            setIsEditing(false);
            setSuccess("Profile updated successfully!");

        } catch (err) {
            console.error("Profile Update Error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update profile."
            );

        } finally {
            setSaving(false);
        }
    };

    // ================= CANCEL EDITING =================

    const handleCancel = () => {
        if (originalProfile) {
            setProfile({ ...originalProfile });
        }

        setIsEditing(false);
        setError("");
        setSuccess("");
    };

    // ================= LOADING =================

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Loader2
                    className="animate-spin text-blue-600"
                    size={35}
                />
            </div>
        );
    }

    if (error && !profile.id && !profile._id) {
        return (
            <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow-sm">
                <p className="text-red-600 mb-4">{error}</p>

                <button
                    onClick={fetchProfile}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const memberSince = profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        })
        : "N/A";

    // ================= INPUT STYLE =================

    const inputClass = `w-full border rounded-lg px-4 py-3 outline-none ${isEditing
        ? "border-gray-300 focus:ring-2 focus:ring-blue-500"
        : "border-gray-200 bg-gray-50 text-gray-600"
        }`;

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            {/* HEADER */}

            <div className="flex flex-col sm:flex-row justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        My Profile
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        View and manage your personal information.
                    </p>
                </div>

                {!isEditing ? (

                    <button
                        onClick={() => {
                            setIsEditing(true);
                            setSuccess("");
                            setError("");
                        }}
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                    >
                        <Edit size={18} />
                        Edit Profile
                    </button>

                ) : (

                    <div className="flex gap-2">

                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                            className="flex items-center gap-2 border border-gray-300 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
                        >
                            <X size={18} />
                            Cancel
                        </button>

                        <button
                            type="submit"
                            form="profileForm"
                            disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={18} />
                            )}

                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                    </div>
                )}

            </div>

            {/* SUCCESS MESSAGE */}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg text-sm">
                    {success}
                </div>
            )}

            {/* ERROR MESSAGE */}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {/* PROFILE CARD */}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600"></div>

                <div className="px-6 pb-6">

                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">

                        {/* PROFILE IMAGE */}

                        <div className="w-28 h-28 rounded-full border-4 border-white bg-blue-100 flex items-center justify-center overflow-hidden">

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

                                <User
                                    size={55}
                                    className="text-blue-600"
                                />

                            )}

                        </div>

                        <div className="pb-2">

                            <h2 className="text-xl font-bold text-gray-800">
                                {profile.name || "Student"}
                            </h2>

                            <p className="text-sm text-gray-500">
                                {profile.email}
                            </p>

                            <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium capitalize">
                                {profile.role}
                            </span>

                        </div>

                    </div>

                </div>
            </div>

            {/* PROFILE FORM */}

            <form
                id="profileForm"
                onSubmit={handleSave}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-7"
            >

                {/* PERSONAL INFORMATION */}

                <div>

                    <h3 className="text-lg font-bold text-gray-800 mb-5">
                        Personal Information
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {/* NAME */}

                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                Full Name
                            </label>

                            <div className="relative">

                                <User
                                    size={18}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="text"
                                    name="name"
                                    value={profile.name || ""}
                                    onChange={handleChange}
                                    readOnly={!isEditing}
                                    required
                                    className={`w-full border rounded-lg pl-10 pr-4 py-3 outline-none ${isEditing
                                        ? "border-gray-300 focus:ring-2 focus:ring-blue-500"
                                        : "border-gray-200 bg-gray-50 text-gray-600"
                                        }`}
                                />

                            </div>
                        </div>

                        {/* EMAIL */}

                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                Email Address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={18}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="email"
                                    value={profile.email || ""}
                                    readOnly
                                    className="w-full border border-gray-200 bg-gray-50 rounded-lg pl-10 pr-4 py-3 text-gray-600 outline-none"
                                />

                            </div>
                        </div>

                        {/* PHONE */}

                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                Phone Number
                            </label>

                            <div className="relative">

                                <Phone
                                    size={18}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={profile.phone || ""}
                                    onChange={handleChange}
                                    readOnly={!isEditing}
                                    className={`w-full border rounded-lg pl-10 pr-4 py-3 outline-none ${isEditing
                                        ? "border-gray-300 focus:ring-2 focus:ring-blue-500"
                                        : "border-gray-200 bg-gray-50 text-gray-600"
                                        }`}
                                />

                            </div>
                        </div>

                        {/* ROLE */}

                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                Account Role
                            </label>

                            <div className="relative">

                                <GraduationCap
                                    size={18}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={profile.role || ""}
                                    readOnly
                                    className="w-full border border-gray-200 bg-gray-50 rounded-lg pl-10 pr-4 py-3 text-gray-600 capitalize outline-none"
                                />

                            </div>
                        </div>

                        {/* PROFILE IMAGE URL */}

                        <div className="md:col-span-2">

                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                <span className="flex items-center gap-2">
                                    <Image size={18} />
                                    Profile Image URL
                                </span>
                            </label>

                            <input
                                type="url"
                                name="profileImage"
                                value={profile.profileImage || ""}
                                onChange={handleChange}
                                readOnly={!isEditing}
                                placeholder="https://example.com/profile.jpg"
                                className={inputClass}
                            />

                            {isEditing && (
                                <p className="text-xs text-gray-500 mt-2">
                                    Paste your image URL to update your profile picture.
                                </p>
                            )}

                            {/* IMAGE PREVIEW */}

                            {profile.profileImage && (
                                <div className="mt-4">

                                    <p className="text-sm font-medium text-gray-600 mb-2">
                                        Image Preview
                                    </p>

                                    <img
                                        src={profile.profileImage}
                                        alt="Profile Preview"
                                        className="w-24 h-24 rounded-full object-cover border border-gray-200"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />

                                </div>
                            )}

                        </div>

                    </div>
                </div>

                <div className="border-t border-gray-100"></div>

                {/* ACCOUNT INFORMATION */}

                <div>

                    <h3 className="text-lg font-bold text-gray-800 mb-5">
                        Account Information
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {/* USER ID */}

                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                User ID
                            </label>

                            <input
                                type="text"
                                value={profile.id || profile._id || ""}
                                readOnly
                                className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-3 text-gray-600 outline-none"
                            />
                        </div>

                        {/* MEMBER SINCE */}

                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">
                                Member Since
                            </label>

                            <div className="relative">

                                <Calendar
                                    size={18}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={memberSince}
                                    readOnly
                                    className="w-full border border-gray-200 bg-gray-50 rounded-lg pl-10 pr-4 py-3 text-gray-600 outline-none"
                                />

                            </div>
                        </div>

                    </div>
                </div>

                <div className="border-t border-gray-100 pt-6">

                    <div className="flex items-center justify-between gap-4">

                        <div>
                            <h3 className="font-bold text-gray-800">
                                Account Security
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Manage your account password.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => alert("Change Password feature will be connected separately.")}
                            className="flex items-center gap-2 border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
                        >
                            <Lock size={16} />
                            Change Password
                        </button>

                    </div>
                </div>

            </form>

        </div>
    );
};

export default StudentProfile;
