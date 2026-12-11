
import React, { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

// ================= COMMON PAGES =================
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// ================= STUDENT PAGES =================
import StudentDashboard from "./pages/student/StudentDashboard";
import RaiseTicket from "./pages/student/RiseTicket";
import MyTicket from "./pages/student/MyTicket";
import StudentProfile from "./pages/student/StudentProfile";
import StudentNotification from "./pages/student/Notification";

// ================= SUPPORT PAGES =================
import SupportDashboard from "./pages/support/SupportDashboard";
import SupportAssignedTicket from "./pages/support/AssignedTicket";
import SupportNotification from "./pages/support/Notification";
import StudentDetails from "./pages/support/StudentDetails";
import SupportProfile from "./pages/support/SupportProfile";
import AllTicket from "./pages/support/AllTickets";

// ================= DEVELOPER PAGES =================
import DeveloperDashboard from "./pages/developer/DeveloperDashboard";
import DeveloperAssignedTicket from "./pages/developer/AssignedTicket";
import DeveloperProfile from "./pages/developer/DeveloperProfile";
import DeveloperNotification from "./pages/developer/DeveloperNotifications";
import ResolvedTicket from "./pages/developer/ResolvedTicket";
import DeveloperTicketDetails from "./pages/developer/TicketDetails";

// ================= PROTECTED ROUTE =================
const ProtectedRoute = ({ allowedRole }) => {
  const token = localStorage.getItem("token");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch (error) {
    console.error("Invalid user data:", error);
  }

  if (!token || !user.role) {
    return <Navigate to="/login" replace />;
  }

  const dashboardPath = {
    student: "/student/dashboard",
    support: "/support/dashboard",
    developer: "/developer/dashboard"
  };

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={dashboardPath[user.role] || "/login"}
        replace
      />
    );
  }

  return <Outlet />;
};

// ================= DASHBOARD LAYOUT =================
const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">

      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex-1 min-w-0">

        <Navbar setSidebarOpen={setSidebarOpen} />

        <main className="p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

// ================= MAIN APP =================
const App = () => {
  return (
    <Routes>

      {/* PUBLIC ROUTES */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= STUDENT ================= */}
      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route path="/student" element={<DashboardLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="raise-ticket" element={<RaiseTicket />} />
          <Route path="my-tickets" element={<MyTicket />} />
          <Route path="notifications" element={<StudentNotification />} />
          <Route path="profile" element={<StudentProfile />} />

        </Route>
      </Route>

      {/* ================= SUPPORT ================= */}
      <Route element={<ProtectedRoute allowedRole="support" />}>
        <Route path="/support" element={<DashboardLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route path="dashboard" element={<SupportDashboard />} />
          <Route path="assigned-tickets" element={<SupportAssignedTicket />} />
          <Route path="all-tickets" element={<AllTicket />} />
          <Route path="notifications" element={<SupportNotification />} />
          <Route path="student-details" element={<StudentDetails />} />
          <Route path="profile" element={<SupportProfile />} />

        </Route>
      </Route>

      {/* ================= DEVELOPER ================= */}
      <Route element={<ProtectedRoute allowedRole="developer" />}>
        <Route path="/developer" element={<DashboardLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route path="dashboard" element={<DeveloperDashboard />} />

          <Route
            path="assigned-tickets"
            element={<DeveloperAssignedTicket />}
          />

          <Route
            path="resolved-tickets"
            element={<ResolvedTicket />}
          />

          <Route
            path="tickets/:id"
            element={<DeveloperTicketDetails />}
          />

          <Route
            path="notifications"
            element={<DeveloperNotification />}
          />

          <Route
            path="profile"
            element={<DeveloperProfile />}
          />

        </Route>
      </Route>

      {/* ================= DEFAULT ================= */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
};

export default App;
