
import React, { useEffect, useState } from "react";
import {
    User,
    Mail,
    Phone,
    Shield,
    Camera,
    Save,
    Lock,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    Edit,
    X
} from "lucide-react";

const API_URL = "http://localhost:5000/api/developer";

const DeveloperProfile = () => {
    const token = localStorage.getItem("token");

    const [profile, setProfile] = useState({
        id: "",
        name: "",
        email: "",
        phone: "",
        profileImage: "",
        role: "developer"
    });

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        profileImage: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [editing, setEditing] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // ================= FETCH PROFILE =================
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch profile");
            }

            const user = data.user || data.profile || data;

            setProfile({
                id: user.id || "",
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
                profileImage: user.profileImage || "",
                role: user.role || "developer"
            });

            setFormData({
                name: user.name || "",
                phone: user.phone || "",
                profileImage: user.profileImage || ""
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // ================= INPUT HANDLER =================
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // ================= UPDATE PROFILE =================
    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const response = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile update failed");
            }

            setMessage("Profile updated successfully!");
            setEditing(false);

            await fetchProfile();

            // Update stored user data if present
            const storedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...storedUser,
                    ...formData
                })
            );

            window.dispatchEvent(new Event("authChanged"));

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ================= CHANGE PASSWORD =================
    const handleChangePassword = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (passwordData.newPassword.length < 6) {
            setError("New password must be at least 6 characters");
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError("New password and confirm password do not match");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/change-password`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        currentPassword: passwordData.currentPassword,
                        newPassword: passwordData.newPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Password change failed");
            }

            setMessage("Password changed successfully!");

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            setShowPasswordForm(false);

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ================= LOADING =================
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <RefreshCw className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    // ================= UI =================
    return (
        <div className="p-4 md:p-6 space-y-6">

            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        My Profile
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage your developer account information.
                    </p>
                </div>

                {!editing && (
                    <button
                        onClick={() => setEditing(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        <Edit size={17} />
                        Edit Profile
                    </button>
                )}
            </div>

            {/* ALERTS */}
            {error && (
                <div className="flex gap-2 items-center p-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {message && (
                <div className="flex gap-2 items-center p-3 rounded-lg bg-green-50 text-green-700 border border-green-200">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            {/* PROFILE CARD */}
            <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

                <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600"></div>

                <div className="px-6 pb-6">

                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">

                        <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow overflow-hidden flex items-center justify-center">
                            {profile.profileImage ? (
                                <img
                                    src={profile.profileImage}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-blue-100 flex items-center justify-center">
                                    <User size={42} className="text-blue-600" />
                                </div>
                            )}
                        </div>

                        <div className="pb-1">
                            <h2 className="text-xl font-bold text-gray-800">
                                {profile.name}
                            </h2>

                            <p className="text-sm text-gray-500">
                                {profile.email}
                            </p>

                            <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 capitalize">
                                <Shield size={13} />
                                {profile.role}
                            </span>
                        </div>

                    </div>

                </div>
            </div>

            {/* PROFILE INFORMATION */}
            <div className="bg-white border rounded-xl shadow-sm p-5 md:p-6">

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Personal Information
                    </h2>

                    {editing && (
                        <button
                            onClick={() => {
                                setEditing(false);
                                setFormData({
                                    name: profile.name,
                                    phone: profile.phone,
                                    profileImage: profile.profileImage
                                });
                            }}
                            className="text-gray-500 hover:text-red-500"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                <form onSubmit={handleUpdateProfile}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {/* NAME */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full Name
                            </label>

                            <div className="relative">
                                <User className="absolute left-3 top-3 text-gray-400" size={18} />

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                    className="w-full border rounded-lg pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                                />
                            </div>
                        </div>

                        {/* EMAIL */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-gray-400" size={18} />

                                <input
                                    type="email"
                                    value={profile.email}
                                    disabled
                                    className="w-full border rounded-lg pl-10 pr-3 py-2.5 bg-gray-50 text-gray-500"
                                />
                            </div>
                        </div>

                        {/* PHONE */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number
                            </label>

                            <div className="relative">
                                <Phone className="absolute left-3 top-3 text-gray-400" size={18} />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    className="w-full border rounded-lg pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                                />
                            </div>
                        </div>

                        {/* ROLE */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Account Role
                            </label>

                            <div className="relative">
                                <Shield className="absolute left-3 top-3 text-gray-400" size={18} />

                                <input
                                    type="text"
                                    value={profile.role}
                                    disabled
                                    className="w-full border rounded-lg pl-10 pr-3 py-2.5 bg-gray-50 text-gray-500 capitalize"
                                />
                            </div>
                        </div>

                        {/* PROFILE IMAGE URL */}
                        {editing && (
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Profile Image URL
                                </label>

                                <div className="relative">
                                    <Camera className="absolute left-3 top-3 text-gray-400" size={18} />

                                    <input
                                        type="url"
                                        name="profileImage"
                                        value={formData.profileImage}
                                        onChange={handleChange}
                                        placeholder="https://example.com/profile.jpg"
                                        className="w-full border rounded-lg pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        )}

                    </div>

                    {editing && (
                        <div className="flex justify-end mt-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
                            >
                                <Save size={17} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    )}

                </form>
            </div>

            {/* SECURITY SECTION */}
            <div className="bg-white border rounded-xl shadow-sm p-5 md:p-6">

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <Lock size={19} className="text-blue-600" />
                            Account Security
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Keep your account secure by changing your password.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowPasswordForm(!showPasswordForm)}
                        className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
                    >
                        {showPasswordForm ? "Cancel" : "Change Password"}
                    </button>
                </div>

                {showPasswordForm && (
                    <form
                        onSubmit={handleChangePassword}
                        className="mt-6 border-t pt-5 space-y-4"
                    >
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">
                                Current Password
                            </label>

                            <input
                                type="password"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                required
                                className="w-full border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">
                                New Password
                            </label>

                            <input
                                type="password"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                required
                                minLength={6}
                                className="w-full border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                required
                                className="w-full border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
                        >
                            <Lock size={17} />
                            {saving ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                )}

            </div>

        </div>
    );
};

export default DeveloperProfile;
