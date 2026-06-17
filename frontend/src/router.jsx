import { createBrowserRouter, Navigate } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ATSAnalysis from "./pages/ATSAnalysis.jsx";
import CoverLetterGenerator from "./pages/CoverLetterGenerator.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Profile from "./pages/Profile.jsx";
import Register from "./pages/Register.jsx";
import Reports from "./pages/Reports.jsx";
import ResumeUpload from "./pages/ResumeUpload.jsx";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <Home />
    },
    {
      element: <AuthLayout />,
      children: [
        { path: "/login", element: <Login /> },
        { path: "/register", element: <Register /> }
      ]
    },
    {
      element: <ProtectedRoute />,
      children: [
        {
          element: <DashboardLayout />,
          children: [
            { path: "/dashboard", element: <Dashboard /> },
            { path: "/upload", element: <ResumeUpload /> },
            { path: "/analysis", element: <ATSAnalysis /> },
            { path: "/reports", element: <Reports /> },
            { path: "/cover-letter", element: <CoverLetterGenerator /> },
            { path: "/profile", element: <Profile /> }
          ]
        }
      ]
    },
    { path: "*", element: <Navigate to="/" replace /> }
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true
    }
  }
);
