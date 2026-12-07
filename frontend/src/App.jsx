
import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/StudentDashboard";

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Routes>

      {/* Authentication Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Dashboard Layout */}
      <Route
        path="/student/dashboard"
        element={
          <div className="flex min-h-screen bg-gray-100">

            <Sidebar
              sidebarOpen={sidebarOpen}
              setSidebarOpen={setSidebarOpen}
            />

            <div className="flex-1 min-w-0">
              <Navbar setSidebarOpen={setSidebarOpen} />

              <main className="p-6">
                <StudentDashboard />
              </main>
            </div>

          </div>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/login" />} />

    </Routes>
  );
};

export default App;
