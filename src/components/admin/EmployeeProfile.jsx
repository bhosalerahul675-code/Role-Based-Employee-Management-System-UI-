import React, { useState } from "react";
import axios from "axios";

function EmployeeProfile({ employee, onBack, onSave, isAdmin = false }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ ...employee });
  const [loading, setLoading] = useState(false);

  const initials = (name) =>
    name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  const changeHandler = (e) => {
    setForm({
         ...form, 
         [e.target.name]: e.target.value });
  };

  const saveHandler = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:3000/api/admin/employee/${employee._id}`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onSave(res.data.employee);
      setIsEditing(false);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, name, type = "text" }) => (
    <div className="mb-3">
      <label className="form-label small text-muted">{label}</label>
      <input
        type={type}
        className="form-control form-control-sm"
        name={name}
        value={form[name] || ""}
        onChange={changeHandler}
      />
    </div>
  );

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-4">
        {onBack && (
          <button className="btn btn-sm btn-outline-secondary" onClick={onBack}>
            ← Back
          </button>
        )}
        <span className="text-muted small">Employees /</span>
        <span className="small">{employee.fullname}</span>
      </div>

      {/* Profile Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            style={{
              width: 56, height: 56, borderRadius: "50%",
              background: "#B5D4F4", color: "#0C447C",
              display: "flex", alignItems: "center",
              justifyContent: "center", fontWeight: 500, fontSize: 18,
            }}
          >
            {employee.profileImage
              ? <img src={employee.profileImage} style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover" }} />
              : initials(employee.fullname)
            }
          </div>
          <div>
            <h5 className="fw-semibold mb-0">{employee.fullname}</h5>
            <p className="text-muted small mb-1">
              {employee.position} · {employee.department}
            </p>
            <span
              className={`badge ${
                employee.isProfileCompleted
                  ? "bg-success bg-opacity-10 text-success"
                  : "bg-warning bg-opacity-10 text-warning"
              }`}
            >
              {employee.isProfileCompleted ? "Profile complete" : "Profile incomplete"}
            </span>
          </div>
        </div>

        {isAdmin && !isEditing && (
          <button className="btn btn-primary btn-sm" onClick={() => setIsEditing(true)}>
            Edit Profile
          </button>
        )}
        {isEditing && (
          <div className="d-flex gap-2">
            <button className="btn btn-sm btn-secondary" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
            <button className="btn btn-sm btn-primary" onClick={saveHandler} disabled={loading}>
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        )}
      </div>

      {/* View Mode */}
      {!isEditing && (
        <div className="row g-3">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted small fw-semibold text-uppercase mb-3" style={{ letterSpacing: "0.05em" }}>
                Personal Info
              </p>
              {[
                ["Employee ID", employee.employeeId],
                ["Full name", employee.fullname],
                ["Date of birth", employee.dob || "—"],
                ["Gender", employee.gender || "—"],
                ["GitHub", employee.github ? `@${employee.github}` : "—"],
              ].map(([label, val]) => (
                <div key={label} className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">{label}</span>
                  <span>{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted small fw-semibold text-uppercase mb-3" style={{ letterSpacing: "0.05em" }}>
                Work Info
              </p>
              {[
                ["Department", employee.department],
                ["Position", employee.position],
                ["Phone", employee.phone || "—"],
                ["Profile complete", employee.isProfileCompleted ? "Yes" : "No"],
              ].map(([label, val]) => (
                <div key={label} className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">{label}</span>
                  <span>{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-12">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted small fw-semibold text-uppercase mb-3" style={{ letterSpacing: "0.05em" }}>
                Address
              </p>
              <div className="row">
                {[
                  ["Address", employee.address],
                  ["City", employee.city],
                  ["State", employee.state],
                  ["Country", employee.country],
                  ["Pincode", employee.pincode],
                ].map(([label, val]) => (
                  <div key={label} className="col-md-4 mb-2">
                    <p className="text-muted mb-0 small">{label}</p>
                    <p className="mb-0 small">{val || "—"}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Mode */}
      {isEditing && (
        <div className="row g-3">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted small fw-semibold text-uppercase mb-3">Personal Info</p>
              <Field label="Full name" name="fullname" />
              <Field label="Date of birth" name="dob" type="date" />
              <div className="mb-3">
                <label className="form-label small text-muted">Gender</label>
                <select className="form-select form-select-sm" name="gender" value={form.gender || ""} onChange={changeHandler}>
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <Field label="GitHub username" name="github" />
              <Field label="Profile image URL" name="profileImage" />
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted small fw-semibold text-uppercase mb-3">Work Info</p>
              <Field label="Department" name="department" />
              <Field label="Position" name="position" />
              <Field label="Phone" name="phone" />
            </div>
          </div>

          <div className="col-12">
            <div className="card border-0 shadow-sm p-3">
              <p className="text-muted small fw-semibold text-uppercase mb-3">Address</p>
              <div className="row">
                <div className="col-md-6"><Field label="Address" name="address" /></div>
                <div className="col-md-6"><Field label="City" name="city" /></div>
                <div className="col-md-4"><Field label="State" name="state" /></div>
                <div className="col-md-4"><Field label="Country" name="country" /></div>
                <div className="col-md-4"><Field label="Pincode" name="pincode" /></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeProfile;