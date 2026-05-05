import React, { useEffect, useState } from "react";
import axios from "axios";
import EmployeeProfile from "./EmployeeProfile";

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [users, setUsers] = useState([]); // all registered users
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [newEmp, setNewEmp] = useState({
    userId: "",
    fullname: "",
    position: "",
    department: "",
    phone: "",
    gender: "",
    dob: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    github: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchEmployees();
    fetchUsers();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/admin/allemployee", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(res.data.employees);
    } catch (err) {
      console.log(err);
    }
  };

  // fetch all users so admin can pick who to create profile for
  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/admin/allusers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data.users);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/api/admin/employee/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees((prev) => prev.filter((e) => e._id !== id));
      setDeleteTarget(null);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSave = (updated) => {
    setEmployees((prev) => prev.map((e) => (e._id === updated._id ? updated : e)));
    setSelected(updated);
  };

  const handleAddChange = (e) => {
    setNewEmp({ ...newEmp, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setAddLoading(true);
      await axios.post("http://localhost:3000/api/admin/create-employee", newEmp, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Employee created successfully!");
      setShowAddForm(false);
      setNewEmp({
        userId: "", fullname: "", position: "", department: "",
        phone: "", gender: "", dob: "", address: "", city: "",
        state: "", country: "", pincode: "", github: "",
      });
      fetchEmployees(); // refresh list
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create employee");
      console.log(err);
    } finally {
      setAddLoading(false);
    }
  };

  const departments = [...new Set(employees.map((e) => e.department).filter(Boolean))];

  const filtered = employees.filter((e) => {
    const matchSearch =
      e.fullname?.toLowerCase().includes(search.toLowerCase()) ||
      e.department?.toLowerCase().includes(search.toLowerCase()) ||
      e.user?.username?.toLowerCase().includes(search.toLowerCase());
    const matchDept = department ? e.department === department : true;
    return matchSearch && matchDept;
  });

  const initials = (name) =>
    name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  if (selected) {
    return (
      <EmployeeProfile
        employee={selected}
        onBack={() => setSelected(null)}
        onSave={handleSave}
        isAdmin={true}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 className="fw-semibold mb-0">Employees</h4>
          <p className="text-muted small mb-0">{employees.length} total</p>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? "✕ Cancel" : "+ Add Employee"}
        </button>
      </div>

      {/* ===== ADD EMPLOYEE FORM ===== */}
      {showAddForm && (
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-semibold mb-4">Create Employee Profile</h5>
          <form onSubmit={handleAddSubmit}>

            {/* Link to existing user account */}
            <div className="mb-3">
              <label className="form-label small text-muted fw-semibold">
                Link to User Account <span className="text-danger">*</span>
              </label>
              <select
                className="form-select form-select-sm"
                name="userId"
                value={newEmp.userId}
                onChange={handleAddChange}
                required
              >
                <option value="">Select a registered user</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.username} — {u.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="row g-3">
              {/* Personal Info */}
              <div className="col-12">
                <p className="text-muted small fw-semibold text-uppercase mb-2"
                  style={{ letterSpacing: "0.05em" }}>
                  Personal Info
                </p>
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control form-control-sm"
                  name="fullname"
                  placeholder="e.g. John Doe"
                  value={newEmp.fullname}
                  onChange={handleAddChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Date of Birth</label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  name="dob"
                  value={newEmp.dob}
                  onChange={handleAddChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Gender</label>
                <select
                  className="form-select form-select-sm"
                  name="gender"
                  value={newEmp.gender}
                  onChange={handleAddChange}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">GitHub Username</label>
                <input
                  className="form-control form-control-sm"
                  name="github"
                  placeholder="e.g. johndoe"
                  value={newEmp.github}
                  onChange={handleAddChange}
                />
              </div>

              {/* Work Info */}
              <div className="col-12 mt-2">
                <p className="text-muted small fw-semibold text-uppercase mb-2"
                  style={{ letterSpacing: "0.05em" }}>
                  Work Info
                </p>
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">
                  Position <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control form-control-sm"
                  name="position"
                  placeholder="e.g. Frontend Developer"
                  value={newEmp.position}
                  onChange={handleAddChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">
                  Department <span className="text-danger">*</span>
                </label>
                <input
                  className="form-control form-control-sm"
                  name="department"
                  placeholder="e.g. Engineering"
                  value={newEmp.department}
                  onChange={handleAddChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Phone</label>
                <input
                  className="form-control form-control-sm"
                  name="phone"
                  placeholder="e.g. +91 98765 43210"
                  value={newEmp.phone}
                  onChange={handleAddChange}
                />
              </div>

              {/* Address */}
              <div className="col-12 mt-2">
                <p className="text-muted small fw-semibold text-uppercase mb-2"
                  style={{ letterSpacing: "0.05em" }}>
                  Address
                </p>
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">Address</label>
                <input
                  className="form-control form-control-sm"
                  name="address"
                  placeholder="Street address"
                  value={newEmp.address}
                  onChange={handleAddChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small text-muted">City</label>
                <input
                  className="form-control form-control-sm"
                  name="city"
                  placeholder="City"
                  value={newEmp.city}
                  onChange={handleAddChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-muted">State</label>
                <input
                  className="form-control form-control-sm"
                  name="state"
                  placeholder="State"
                  value={newEmp.state}
                  onChange={handleAddChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-muted">Country</label>
                <input
                  className="form-control form-control-sm"
                  name="country"
                  placeholder="Country"
                  value={newEmp.country}
                  onChange={handleAddChange}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small text-muted">Pincode</label>
                <input
                  className="form-control form-control-sm"
                  name="pincode"
                  placeholder="Pincode"
                  value={newEmp.pincode}
                  onChange={handleAddChange}
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={addLoading}
              >
                {addLoading ? "Creating..." : "Create Employee"}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="d-flex gap-2 mb-3">
        <input
          className="form-control form-control-sm"
          style={{ maxWidth: 280 }}
          placeholder="Search by name or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select form-select-sm"
          style={{ maxWidth: 180 }}
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Position</th>
                <th>Profile Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
                    No employees found. Click "+ Add Employee" to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div style={{
                          width: 34, height: 34, borderRadius: "50%",
                          background: "#B5D4F4", color: "#0C447C",
                          display: "flex", alignItems: "center",
                          justifyContent: "center", fontWeight: 500, fontSize: 12,
                        }}>
                          {initials(emp.fullname)}
                        </div>
                        <div>
                          <p className="mb-0 fw-semibold small">{emp.fullname}</p>
                          <p className="mb-0 text-muted" style={{ fontSize: 11 }}>
                            {emp.user?.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-primary bg-opacity-10 text-primary">
                        {emp.department}
                      </span>
                    </td>
                    <td className="text-muted small">{emp.position}</td>
                    <td>
                      <span className={`badge ${emp.isProfileCompleted
                        ? "bg-success bg-opacity-10 text-success"
                        : "bg-warning bg-opacity-10 text-warning"}`}>
                        {emp.isProfileCompleted ? "Complete" : "Incomplete"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => setSelected(emp)}
                        >
                          View
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteTarget(emp)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirm */}
      {deleteTarget && (
        <div className="alert alert-danger d-flex align-items-center gap-3 mt-3">
          <span>Delete <strong>{deleteTarget.fullname}</strong></span>
          <button className="btn btn-danger btn-sm ms-auto" onClick={() => handleDelete(deleteTarget._id)}>
            Delete
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default EmployeeList;