import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import JobList from "./pages/JobList";
import JobDetail from "./pages/JobDetail";
import SeekerDashboard from "./pages/SeekerDashboard";
import CompanyDashboard from "./pages/CompanyDashboard";
import PostJob from "./pages/PostJob";
import JobApplicants from "./pages/JobApplicants";
import AdminDashboard from "./pages/AdminDashboard";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const location = useLocation();
  const isFullScreenRoute = location.pathname === "/login";

  return (
    <>
      {!isFullScreenRoute && <Navbar />}
      <main className={isFullScreenRoute ? "" : "page-fade"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<JobList />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

          <Route path="/dashboard" element={
            <PrivateRoute roles={["job_seeker"]}><SeekerDashboard /></PrivateRoute>
          } />

          <Route path="/company" element={
            <PrivateRoute roles={["company"]}><CompanyDashboard /></PrivateRoute>
          } />
          <Route path="/company/post-job" element={
            <PrivateRoute roles={["company"]}><PostJob /></PrivateRoute>
          } />
          <Route path="/company/post-job/:id" element={
            <PrivateRoute roles={["company"]}><PostJob /></PrivateRoute>
          } />
          <Route path="/company/jobs/:id/applicants" element={
            <PrivateRoute roles={["company", "admin"]}><JobApplicants /></PrivateRoute>
          } />

          <Route path="/admin" element={
            <PrivateRoute roles={["admin"]}><AdminDashboard /></PrivateRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isFullScreenRoute && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
