import React, { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthProvider";

function Login() {
  const { login, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loginData, setloginData] = useState({
    email: "",
    password: "",
  });

  const resetForm = () => {
    setloginData({
      email: "",
      password: "",
    });
  };

  const changeHandler = (e) => {
    setloginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const res = await login(loginData);
    if (res) {
      console.log(res)
      alert("Login Successfull");
      //-------- ADMIN--------------//
      if (res.user.role === "admin") {
        navigate("/admin-dashboard");
      }
      //-------  EMPLOYEE--------------//
      else {
        navigate("/employee-dashboard");
      }
    } else {
      alert("Login Failed");
    }
    console.log(loginData);
    resetForm();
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
            className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
            style={{ height: 48, width: 48, background: "#185FA5" }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#E6F1FB">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
            </svg>
          </div>
          <h4 className="fw-semibold mb-1">Sign in your account</h4>
          <p className="text-muted small mb-0">
            Fill in the details below to get started
          </p>
        </div>

        {/* Form */}
        <form method="post" onSubmit={submitHandler}>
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
              placeholder=""
              value={loginData.email}
              onChange={changeHandler}
            />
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
                value={loginData.password}
                onChange={changeHandler}
                autoComplete="new-password"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary w-100 py-2 fw-medium"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Login link */}
        <p className="text-center text-muted small mt-3 mb-0 ">
          Create account?&nbsp;
          <NavLink
            to="/register"
            className="text-primary text-decoration-none fw-medium "
          >
            Sign up
          </NavLink>
        </p>
      </div>
    </div>
  );
}

export default Login;
