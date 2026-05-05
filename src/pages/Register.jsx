import React, { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthProvider";

function Register() {
  // ----state ------//
  const navigate = useNavigate();
  const { register, loading } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
    role: "",
  });

  const resetForm = () => {
    setFormData({
      username: "",
      email: "",
      phone: "",
      password: "",
      role: "",
    });
  };

  const changeHandler = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const res = await register(formData);
    if (res) {
      //------navigate to login page -------//
      navigate("/login");
      resetForm();
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-4">
      <div
        className="card shadow-sm border-0 p-4 w-100"
        style={{ maxWidth: 480 }}
      >
        {/* Header */}
        <div className="text-center mb-4">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2"
            style={{ height: 48, width: 48, background: "#185FA5" }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#E6F1FB">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
            </svg>
          </div>
          <h3>EmployHub</h3>
          <p className="text-muted small mb-0">Create your account</p>
        </div>

        {/* Form */}
        <form method="post" onSubmit={submitHandler}>
          {/* Username + Phone */}
          <div className="row g-3 mb-3">
            <div className="col-6">
              <label
                htmlFor="username"
                className="form-label small fw-medium text-secondary"
              >
                Name
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="form-control"
                placeholder="john_doe"
                required
                value={formData.username}
                onChange={changeHandler}
              />
            </div>
            <div className="col-6">
              <label
                htmlFor="phone"
                className="form-label small fw-medium text-secondary"
              >
                Phone No
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                className="form-control"
                placeholder="+91 1112500000"
                required
                value={formData.phone}
                onChange={changeHandler}
              />
            </div>
          </div>
          {/* Email */}
          <div className="mb-3">
            <label
              htmlFor="email"
              className="form-label small fw-medium text-secondary"
            >
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              placeholder="root@gmail.com"
              required
              value={formData.email}
              onChange={changeHandler}
            />
          </div>
          Role
          <div className="mb-3">
            <label
              htmlFor="role"
              className="form-label small fw-medium text-secondary"
            >
              Role
            </label>
            <select
              id="role"
              name="role"
              className="form-select"
              value={formData.role}
              onChange={changeHandler}
            >
              <option value="">Select your role…</option>
              <option value="employee">Employee</option>
            </select>
          </div>
          {/* Password */}
          <div className="mb-3">
            <label
              htmlFor="password"
              className="form-label small fw-medium text-secondary"
            >
              Password
            </label>
            <div className="input-group">
              <input
                type="password"
                id="password"
                name="password"
                className="form-control"
                placeholder="Min. 8 characters"
                required
                value={formData.password}
                onChange={changeHandler}
                autoComplete="new-password"
              />
            </div>
          </div>
          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-100 py-2 fw-medium"
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                ></span>
                Creating Account...
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        {/* Login link */}
        <p className="text-center text-muted small mt-3 mb-0">
          Already have an account? &nbsp;
          <NavLink
            to="/login"
            className="text-primary text-decoration-none fw-medium"
          >
            Sign in
          </NavLink>
        </p>
      </div>
    </div>
  );
}

export default Register;
