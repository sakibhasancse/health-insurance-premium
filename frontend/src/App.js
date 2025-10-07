// Main App component with routing
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import DashboardSimple from "./pages/DashboardSimple";
import PredictionForm from "./pages/PredictionForm";
import PredictionResult from "./pages/PredictionResult";
import History from "./pages/History";
import HealthRisk from "./pages/HealthRisk";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

// Simple redirect component to replace Navigate
const RedirectHome = () => {
  React.useEffect(() => {
    window.location.replace("/");
  }, []);
  return <div>Redirecting...</div>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          {/* <Navbar /> */}
          <main className="main-content">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard-simple"
                element={
                  <ProtectedRoute>
                    <DashboardSimple />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/predict"
                element={
                  <ErrorBoundary>
                    <ProtectedRoute>
                      <PredictionForm />
                    </ProtectedRoute>
                  </ErrorBoundary>
                }
              />
              <Route
                path="/prediction/:id"
                element={
                  <ErrorBoundary>
                    <ProtectedRoute>
                      <PredictionResult />
                    </ProtectedRoute>
                  </ErrorBoundary>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <History />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/health-risk"
                element={
                  <ProtectedRoute>
                    <HealthRisk />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Admin routes */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch all route */}
              <Route path="*" element={<RedirectHome />} />
            </Routes>
          </main>

          {/* Toast notifications */}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
