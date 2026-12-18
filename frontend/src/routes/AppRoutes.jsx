import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";
import Unauthorized from "../pages/Unauthorized";

import ParentDashboard from "../pages/parent/ParentDashboard";
import ReportChild from "../pages/parent/ReportChild";
import MyReports from "../pages/parent/MyReports";
import ParentReportDetails from "../pages/parent/ParentReportDetails";
import EditChildReport from "../pages/parent/EditChildReport";

import PoliceDashboard from "../pages/police/PoliceDashboard";
import AllReports from "../pages/police/AllReports";
import ReportDetails from "../pages/police/ReportDetails";
import SightingsReview from "../pages/police/SightingsReview";
import StatusHistory from "../pages/police/StatusHistory";
import RemovalRequests from "../pages/police/RemovalRequests";

import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminReports from "../pages/admin/AdminReports";
import AdminActivity from "../pages/admin/AdminActivity";

import NotificationsPage from "../pages/shared/NotificationsPage";
import ProfilePage from "../pages/shared/ProfilePage";

import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Parent protected routes */}
            <Route
                path="/parent/dashboard"
                element={
                    <ProtectedRoute allowedRoles={["parent"]}>
                        <ParentDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/report-child"
                element={
                    <ProtectedRoute allowedRoles={["parent"]}>
                        <ReportChild />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/parent/reports"
                element={
                    <ProtectedRoute allowedRoles={["parent"]}>
                        <MyReports />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/parent/reports/:id"
                element={
                    <ProtectedRoute allowedRoles={["parent"]}>
                        <ParentReportDetails />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/parent/reports/:id/edit"
                element={
                    <ProtectedRoute allowedRoles={["parent"]}>
                        <EditChildReport />
                    </ProtectedRoute>
                }
            />

            {/* Police (and Admin inspection) protected routes */}
            <Route
                path="/police/dashboard"
                element={
                    <ProtectedRoute allowedRoles={["police", "admin"]}>
                        <PoliceDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/police/reports"
                element={
                    <ProtectedRoute allowedRoles={["police", "admin"]}>
                        <AllReports />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/police/reports/:id"
                element={
                    <ProtectedRoute allowedRoles={["police", "admin"]}>
                        <ReportDetails />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/police/sightings"
                element={
                    <ProtectedRoute allowedRoles={["police", "admin"]}>
                        <SightingsReview />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/police/history"
                element={
                    <ProtectedRoute allowedRoles={["police", "admin"]}>
                        <StatusHistory />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/police/removal-requests"
                element={<RemovalRequests />}
            />

            {/* Admin protected routes */}
            <Route
                path="/admin/dashboard"
                element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/users"
                element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                        <AdminUsers />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/reports"
                element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                        <AdminReports />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/activity"
                element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                        <AdminActivity />
                    </ProtectedRoute>
                }
            />

            {/* Shared authenticated routes */}
            <Route
                path="/notifications"
                element={
                    <ProtectedRoute allowedRoles={["parent", "police", "admin"]}>
                        <NotificationsPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/profile"
                element={
                    <ProtectedRoute allowedRoles={["parent", "police", "admin"]}>
                        <ProfilePage />
                    </ProtectedRoute>
                }
            />

            {/* Error pages */}
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default AppRoutes;
