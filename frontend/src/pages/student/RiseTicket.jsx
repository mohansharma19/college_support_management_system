
import React, { useState } from "react";
import {
    TicketPlus,
    Upload,
    Send,
    AlertCircle
} from "lucide-react";

const RiseTicket = () => {
    const [formData, setFormData] = useState({
        title: "",
        category: "",
        priority: "medium",
        description: ""
    });

    const [attachment, setAttachment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.title.trim() || !formData.description.trim()) {
            setError("Title and description are required.");
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Please login first.");
            }

            const response = await fetch("http://localhost:5000/api/ticket", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: formData.title.trim(),
                    description: formData.description.trim(),
                    category: formData.category || null,
                    priority: formData.priority
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to raise ticket.");
            }

            setSuccess(data.message || "Ticket raised successfully!");

            setFormData({
                title: "",
                category: "",
                priority: "medium",
                description: ""
            });

            setAttachment(null);

            e.target.reset();

        } catch (err) {
            setError(err.message || "Unable to submit ticket.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-3 rounded-xl">
                    <TicketPlus className="text-blue-600" size={26} />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Raise a Ticket
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Submit your issue and our support team will help you.
                    </p>
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                <AlertCircle className="text-blue-600 shrink-0" size={22} />
                <p className="text-sm text-blue-800">
                    Please provide accurate information about your issue
                    so our support team can resolve it quickly.
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Ticket Title */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Ticket Title *
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter your issue title"
                            required
                            maxLength={120}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Category and Priority */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Select Category
                            </label>

                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Choose Category</option>
                                <option value="IT Support">IT Support</option>
                                <option value="Accounts">Accounts</option>
                                <option value="Examination">Examination</option>
                                <option value="Library">Library</option>
                                <option value="Administration">Administration</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Priority *
                            </label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                required
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>

                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Describe Your Issue *
                        </label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Explain your problem in detail..."
                            rows={6}
                            required
                            maxLength={2000}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none resize-none focus:ring-2 focus:ring-blue-500"
                        />

                        <p className="text-xs text-gray-400 text-right mt-1">
                            {formData.description.length}/2000 characters
                        </p>
                    </div>

                    {/* Attachment - UI only for now */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Attach Screenshot (Optional)
                        </label>

                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
                            <Upload className="text-gray-400 mb-2" size={28} />

                            <span className="text-sm font-medium text-gray-600">
                                Click to upload attachment
                            </span>

                            <span className="text-xs text-gray-400 mt-1">
                                PNG, JPG or PDF (Max 5 MB)
                            </span>

                            <input
                                type="file"
                                accept=".png,.jpg,.jpeg,.pdf"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files[0];

                                    if (file && file.size > 5 * 1024 * 1024) {
                                        setError("File size must be less than 5 MB.");
                                        e.target.value = "";
                                        setAttachment(null);
                                        return;
                                    }

                                    setError("");
                                    setAttachment(file || null);
                                }}
                            />
                        </label>

                        {attachment && (
                            <p className="text-sm text-green-600 mt-2">
                                Selected: {attachment.name}
                            </p>
                        )}
                    </div>

                    {/* Success / Error */}
                    {success && (
                        <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                            {success}
                        </p>
                    )}

                    {error && (
                        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    {/* Submit */}
                    <div className="flex justify-end pt-3 border-t border-gray-100">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
                        >
                            <Send size={18} />
                            {loading ? "Submitting..." : "Submit Ticket"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default RiseTicket;
