import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Sidebar = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    // Load user data from localStorage
    const storedFirstName = localStorage.getItem("firstName");
    const storedLastName = localStorage.getItem("lastName");
    const storedEmail = localStorage.getItem("email");
    
    if (storedFirstName) setFirstName(storedFirstName);
    if (storedLastName) setLastName(storedLastName);
    if (storedEmail) setEmail(storedEmail);

    // Fetch user data from API if token exists
    const token = localStorage.getItem("token");
    if (token) {
      fetch("http://localhost:5000/api/auth/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.user) {
            setFirstName(data.user.firstName || "");
            setLastName(data.user.lastName || "");
            setEmail(data.user.email || "");
          }
        })
        .catch((err) => {
          console.error("Error fetching user data:", err);
        });
    }
  }, []);

  const displayName = firstName && lastName ? `${firstName} ${lastName}` : firstName || "User";
  const displayEmail = email || "user@example.com";

  return (
    <div className="w-64 bg-white/70 backdrop-blur-xl shadow-lg border-r border-purple-200/50 p-6 flex flex-col items-center">
      <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg">
        {firstName ? firstName.charAt(0).toUpperCase() : "👤"}
      </div>
      <h2 className="mt-4 text-lg font-bold text-purple-800">{displayName}</h2>
      <p className="text-sm text-purple-600 mt-1">{displayEmail}</p>
      <Link 
        to="/Dashboard" 
        className="mt-6 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg hover:from-purple-700 hover:to-purple-600 transition-all shadow-md hover:shadow-lg text-center font-semibold w-full"
      >
        Back to Dashboard
      </Link>
    </div>
  );
};

export default Sidebar;
