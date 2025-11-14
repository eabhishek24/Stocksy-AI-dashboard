import React, { useEffect, useState } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";

const Home = () => {
  const [cookies, removeCookie] = useCookies([]);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false); // 👈 new state

  useEffect(() => {
    const verifyUser = async () => {
      try {
        console.log("🔍 Sending verify request...");

        const { data } = await axios.post(
          `${process.env.REACT_APP_BACKEND_URL}/`, // ✅ BACKEND_URL from .env
          {},
          { withCredentials: true }
        );

        console.log("✅ verifyUser response:", data);

        if (data.status) {
          setUsername(data.user);
          setIsVerified(true); // ✅ verified user
        } else {
          removeCookie("token");
          window.location.href = `${process.env.REACT_APP_FRONTEND_URL}/login`; // ✅ FRONTEND_URL from .env 
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        removeCookie("token");
        window.location.href = `${process.env.REACT_APP_FRONTEND_URL}/login`; // ✅ FRONTEND_URL from .env 
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, [removeCookie]);

  const handleLogout = () => {
    removeCookie("token");
    window.location.href = `${process.env.REACT_APP_FRONTEND_URL}/login`; // ✅ FRONTEND_URL from .env 
  };

  if (loading) {
    // 👇 show loading screen during backend check
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "1.5rem",
        }}
      >
        Verifying session 🔄 ...
      </div>
    );
  }

  if (!isVerified) {
    // 👇 prevent rendering dashboard until verified
    return null;
  }

  return (
    <>
      <TopBar username={username} onLogout={handleLogout} />
      <Dashboard username={username} />
    </>
  );
};

export default Home;
