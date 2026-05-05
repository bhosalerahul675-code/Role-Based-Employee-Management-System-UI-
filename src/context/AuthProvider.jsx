import React, { createContext, useEffect, useState } from "react";

import axios from "axios";

export const AuthContext = createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  // ---------------- TOKEN ----------------
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  // ---------------- AXIOS GLOBAL HEADER ----------------
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, [token]);

  // ---------------- GET USER (/me) ----------------
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get("http://localhost:3000/api/auth/me");

        setUser(res.data.user);
      } catch (err) {
        console.log(err.response?.data || err.message);

        setUser(null);
      }

      setLoading(false);
    };

    fetchUser();
  }, [token]);

  // ---------------- REGISTER ----------------
  const register = async (formData) => {
    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:3000/api/auth/register",
        formData,
      );

      setLoading(false);

      return res.data;
    } catch (err) {
      setLoading(false);

      console.log(err.response?.data || err.message);

      return null;
    }
  };

  const login = async (formData) => {
    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:3000/api/auth/login",
        formData,
      );

      // SAVE TOKEN
      localStorage.setItem("token", res.data.token);

      // UPDATE TOKEN STATE
      setToken(res.data.token);

      // SET HEADER
      axios.defaults.headers.common["Authorization"] =
        `Bearer ${res.data.token}`;

      // SET USER
      setUser(res.data.user);

      setLoading(false);

      return res.data;
    } catch (err) {
      setLoading(false);

      console.log(err.response?.data || err.message);

      return null;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");

    setToken(null);

    delete axios.defaults.headers.common["Authorization"];

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
