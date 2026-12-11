
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Users,
  Ticket,
  Clock,
  Eye,
  RefreshCw
} from "lucide-react";

const StudentDetails = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/support/students",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setStudents(response.data.students || []);

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Failed to fetch students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(student => {
    const searchText = search.toLowerCase();

    return (
      student.name?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      student.phone?.toLowerCase().includes(searchText) ||
      student.id?.toLowerCase().includes(searchText)
    );
  });

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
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

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Student Details
          </h1>
          <p className="text-gray-500 mt-1">
            View all registered students and their ticket activity.
          </p>
        </div>

        <button
          onClick={fetchStudents}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">
                Total Students
              </p>
              <h2 className="text-2xl font-bold mt-2">
                {students.length}
              </h2>
            </div>
            <Users className="text-blue-600" size={28} />
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">
                Active Students
              </p>
              <h2 className="text-2xl font-bold mt-2">
                {students.filter(s => s.isActive).length}
              </h2>
            </div>
            <Users className="text-green-600" size={28} />
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">
                Total Tickets
              </p>
              <h2 className="text-2xl font-bold mt-2">
                {students.reduce(
                  (sum, s) => sum + s.totalTickets, 0
                )}
              </h2>
            </div>
            <Ticket className="text-purple-600" size={28} />
          </div>
        </div>

      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
          {error}
          <button
            onClick={fetchStudents}
            className="ml-3 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Student Table */}
      <div className="bg-white rounded-xl border shadow-sm">

        <div className="p-5 border-b">
          <div className="relative w-full sm:w-96">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={18}
            />

            <input
              type="text"
              placeholder="Search name, email, phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Total Tickets</th>
                <th className="p-4">Active Tickets</th>
                <th className="p-4">Joined Date</th>
                <th className="p-4">Account</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map(student => (
                <tr
                  key={student.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                        {student.name?.charAt(0)?.toUpperCase() || "S"}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800 text-sm">
                          {student.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 text-sm text-gray-600">
                    {student.phone || "N/A"}
                  </td>

                  <td className="p-4 text-sm font-semibold">
                    {student.totalTickets}
                  </td>

                  <td className="p-4 text-sm font-semibold text-orange-600">
                    {student.activeTickets}
                  </td>

                  <td className="p-4 text-sm text-gray-500">
                    {formatDate(student.createdAt)}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${student.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                      }`}>
                      {student.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => setSelectedStudent(student)}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      <Eye size={17} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center p-8 text-gray-500"
                  >
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t text-sm text-gray-500">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold text-gray-800">
                Student Profile
              </h2>

              <button
                onClick={() => setSelectedStudent(null)}
                className="text-gray-500 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-bold">
                {selectedStudent.name?.charAt(0)?.toUpperCase()}
              </div>

              <div>
                <h3 className="font-semibold text-lg">
                  {selectedStudent.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedStudent.email}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm">

              <div>
                <p className="text-gray-500">Phone</p>
                <p className="font-medium">
                  {selectedStudent.phone || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Student ID</p>
                <p className="font-medium break-all">
                  {selectedStudent.id}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Total Tickets</p>
                <p className="font-medium">
                  {selectedStudent.totalTickets}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Active Tickets</p>
                <p className="font-medium">
                  {selectedStudent.activeTickets}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Registration Date</p>
                <p className="font-medium">
                  {formatDate(selectedStudent.createdAt)}
                </p>
              </div>

            </div>

            <button
              onClick={() => setSelectedStudent(null)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg mt-6"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentDetails;
