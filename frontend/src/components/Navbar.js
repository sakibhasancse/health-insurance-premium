// Main navigation component
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <h2>HealthInsure AI</h2>
        </Link>

        <div className={`navbar-menu ${isMenuOpen ? "active" : ""}`}>
          {isAuthenticated ? (
            <>
              <div className="navbar-nav">
                <Link
                  to="/dashboard"
                  className={`nav-link ${
                    isActive("/dashboard") ? "active" : ""
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/predict"
                  className={`nav-link ${isActive("/predict") ? "active" : ""}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  New Prediction
                </Link>
                <Link
                  to="/history"
                  className={`nav-link ${isActive("/history") ? "active" : ""}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  History
                </Link>
                <Link
                  to="/health-risk"
                  className={`nav-link ${
                    isActive("/health-risk") ? "active" : ""
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Health Risk
                </Link>
                {isAdmin() && (
                  <Link
                    to="/admin"
                    className={`nav-link admin-link ${
                      isActive("/admin") ? "active" : ""
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin
                  </Link>
                )}
              </div>

              <div className="navbar-user">
                <div className="user-info">
                  <span className="user-name">{user?.name}</span>
                  <span className="user-role">{user?.role}</span>
                </div>
                <div className="user-actions">
                  <Link
                    to="/profile"
                    className="profile-link"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button onClick={handleLogout} className="logout-btn">
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="navbar-auth">
              <Link
                to="/login"
                className={`nav-link ${isActive("/login") ? "active" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className={`nav-link register-link ${
                  isActive("/register") ? "active" : ""
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button className="navbar-toggle" onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
