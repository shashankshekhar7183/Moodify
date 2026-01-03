import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Save, X, Trash2, History } from "lucide-react";
import toast from "react-hot-toast";

const AccountInfo = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [originalData, setOriginalData] = useState({});

  useEffect(() => {
    fetchUserData();
  }, [navigate]);

  const fetchUserData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/auth/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      if (data.success && data.user) {
        const userData = {
          firstName: data.user.firstName || "",
          lastName: data.user.lastName || "",
          email: data.user.email || "",
          phone: data.user.phone || ""
        };
        
        setFirstName(userData.firstName);
        setLastName(userData.lastName);
        setEmail(userData.email);
        setPhone(userData.phone);
        setOriginalData(userData);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Failed to load user data");
    }
  };

  const saveChanges = async () => {
    setIsLoading(true);
    const token = localStorage.getItem("token");
    
    try {
      const response = await fetch("http://localhost:5000/api/auth/update-profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
        }),
      });
      
      const data = await response.json();
      if (data.success) {
        localStorage.setItem("firstName", firstName);
        localStorage.setItem("lastName", lastName);
        localStorage.setItem("email", email);
        setOriginalData({ firstName, lastName, email, phone });
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const cancelChanges = () => {
    setFirstName(originalData.firstName || "");
    setLastName(originalData.lastName || "");
    setEmail(originalData.email || "");
    setPhone(originalData.phone || "");
  };

  const deleteAccount = async () => {
    if (!confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      return;
    }
    
    const token = localStorage.getItem("token");
    try {
      const response = await fetch("http://localhost:5000/api/auth/delete-account", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      if (data.success) {
        localStorage.clear();
        toast.success("Account deleted successfully");
        navigate("/");
      } else {
        toast.error(data.message || "Failed to delete account");
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Failed to delete account");
    }
  };

  return (
    <section className="bg-card-gradient backdrop-blur-sm border border-slate-700/30 rounded-xl p-6">
      <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-3">
        <div className="w-8 h-8 bg-accent-gradient rounded-lg flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
        Account Information
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-300">First Name</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all"
            placeholder="Enter your first name"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-300">Last Name</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all"
            placeholder="Enter your last name"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-300">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all"
            placeholder="Enter your email"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-300">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all"
            placeholder="Enter your phone number"
          />
        </div>
      </div>
      
      <div className="mt-8 flex gap-3 flex-wrap">
        <button 
          onClick={saveChanges}
          disabled={isLoading}
          className="flex items-center gap-2 bg-accent-gradient hover:shadow-lg hover:shadow-blue-500/25 text-white px-6 py-3 rounded-lg font-medium transition-all hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          {isLoading ? 'Saving...' : 'Save Changes'}
        </button>
        
        <button 
          onClick={cancelChanges}
          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-medium transition-all"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
        
        <Link 
          to="/history" 
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all hover-lift"
        >
          <History className="w-4 h-4" />
          View History
        </Link>
        
        <button 
          onClick={deleteAccount}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all hover-lift"
        >
          <Trash2 className="w-4 h-4" />
          Delete Account
        </button>
      </div>
    </section>
  );
};

export default AccountInfo;
