// User Management Component
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../LoadingSpinner";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);

  const fetchUsers = async (page = 1, search = "") => {
    try {
      setLoading(page === 1);
      const response = await adminAPI.getAllUsers(page, 20, search);
      setUsers(response.users || []);
      setPagination(response.pagination || {});
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage, searchTerm);
  }, [currentPage, searchTerm]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleToggleUserStatus = async (userId, userName) => {
    try {
      await adminAPI.toggleUserStatus(userId);
      toast.success(`User ${userName} status updated successfully`);
      fetchUsers(currentPage, searchTerm);
    } catch (error) {
      console.error("Failed to toggle user status:", error);
      toast.error("Failed to update user status");
    }
  };

  const handleViewUserDetails = async (userId) => {
    try {
      const response = await adminAPI.getUserDetails(userId);
      setSelectedUser(response.user);
      setShowUserDetails(true);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      toast.error("Failed to load user details");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "#e53e3e";
      case "user":
        return "#38a169";
      default:
        return "#718096";
    }
  };

  return (
    <div className="user-management">
      {/* Header */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>👥</span>
            User Management
          </h2>
          <p>Manage user accounts, permissions, and activity</p>
        </div>

        {/* Search and Filters */}
        <div className="admin-section">
          <div className="admin-form-group">
            <label htmlFor="userSearch">Search Users</label>
            <input
              id="userSearch"
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={handleSearch}
              className="admin-input"
            />
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="admin-loading">
            <LoadingSpinner text="Loading users..." />
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Predictions</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                          <div>
                            <div className="user-name">{user.name}</div>
                            <div className="user-email">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className="role-badge"
                          style={{
                            backgroundColor: getRoleColor(user.role),
                            color: "white",
                            padding: "0.25rem 0.5rem",
                            borderRadius: "12px",
                            fontSize: "0.8rem",
                            fontWeight: "500",
                          }}
                        >
                          {user.role?.toUpperCase() || "USER"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            user.is_active ? "active" : "inactive"
                          }`}
                          style={{
                            backgroundColor: user.is_active
                              ? "#48bb78"
                              : "#e53e3e",
                            color: "white",
                            padding: "0.25rem 0.5rem",
                            borderRadius: "12px",
                            fontSize: "0.8rem",
                            fontWeight: "500",
                          }}
                        >
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>{user.prediction_count || 0}</td>
                      <td>{formatDate(user.created_at)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleViewUserDetails(user.id)}
                            className="admin-btn admin-btn-secondary"
                            style={{ padding: "0.5rem", marginRight: "0.5rem" }}
                          >
                            👁️
                          </button>
                          {user.role !== "admin" && (
                            <button
                              onClick={() =>
                                handleToggleUserStatus(user.id, user.name)
                              }
                              className={`admin-btn ${
                                user.is_active
                                  ? "admin-btn-danger"
                                  : "admin-btn"
                              }`}
                              style={{ padding: "0.5rem" }}
                              title={
                                user.is_active
                                  ? "Deactivate User"
                                  : "Activate User"
                              }
                            >
                              {user.is_active ? "🚫" : "✅"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination-container">
                <div className="pagination-info">
                  Showing {users.length} of {pagination.total} users
                </div>
                <div className="pagination-controls">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="admin-btn admin-btn-secondary"
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                    className="admin-btn admin-btn-secondary"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div
          className="modal-overlay"
          onClick={() => setShowUserDetails(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <span>👤</span>
                User Details
              </h3>
              <button
                onClick={() => setShowUserDetails(false)}
                className="modal-close"
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="user-details-grid">
                <div className="detail-item">
                  <label>Name:</label>
                  <span>{selectedUser.name}</span>
                </div>
                <div className="detail-item">
                  <label>Email:</label>
                  <span>{selectedUser.email}</span>
                </div>
                <div className="detail-item">
                  <label>Role:</label>
                  <span
                    style={{
                      color: getRoleColor(selectedUser.role),
                      fontWeight: "bold",
                    }}
                  >
                    {selectedUser.role?.toUpperCase() || "USER"}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Status:</label>
                  <span
                    style={{
                      color: selectedUser.is_active ? "#48bb78" : "#e53e3e",
                      fontWeight: "bold",
                    }}
                  >
                    {selectedUser.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Total Predictions:</label>
                  <span>{selectedUser.prediction_count || 0}</span>
                </div>
                <div className="detail-item">
                  <label>Average Premium:</label>
                  <span>
                    {selectedUser.average_prediction
                      ? `$${selectedUser.average_prediction.toLocaleString()}`
                      : "N/A"}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Total Premium Value:</label>
                  <span>
                    {selectedUser.total_predicted_value
                      ? `$${selectedUser.total_predicted_value.toLocaleString()}`
                      : "N/A"}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Last Prediction:</label>
                  <span>
                    {selectedUser.latest_prediction
                      ? formatDate(selectedUser.latest_prediction)
                      : "Never"}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Member Since:</label>
                  <span>{formatDate(selectedUser.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .user-name {
          font-weight: 500;
          color: #2d3748;
        }

        .user-email {
          font-size: 0.85rem;
          color: #718096;
        }

        .action-buttons {
          display: flex;
          gap: 0.25rem;
        }

        .table-container {
          overflow-x: auto;
        }

        .pagination-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e2e8f0;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .page-info {
          color: #718096;
          font-size: 0.9rem;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          padding: 0;
          width: 90%;
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .modal-header h3 {
          margin: 0;
          color: #2d3748;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .modal-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #718096;
          padding: 0.25rem;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .user-details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .detail-item label {
          font-weight: 500;
          color: #4a5568;
          font-size: 0.9rem;
        }

        .detail-item span {
          color: #2d3748;
        }
      `}</style>
    </div>
  );
};

export default UserManagement;
