import React, { useContext } from "react";

import { Navigate } from "react-router-dom";

import { AuthContext } from "../context/AuthProvider";

function ProtectedRoute({
  children,
  allowedRole,
}) {

  const { user, loading } =
    useContext(AuthContext);

  // LOADING
  if (loading) {
    return <h3>Loading...</h3>;
  }

  // NOT LOGGED IN
  if (!user) {
    return <Navigate to="/login" />;
  }

  // ROLE CHECK
  if (
    allowedRole &&
    user.role !== allowedRole
  ) {
    return <Navigate to="/" />;
  }

  return children;
}

export default ProtectedRoute;