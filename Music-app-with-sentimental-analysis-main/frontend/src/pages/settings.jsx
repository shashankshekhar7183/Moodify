import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import AccountInfo from "../Setting_Components/AccountInfo";
import EmotionDetectionPreferences from "../Setting_Components/EmotionDetectionPreferences";
import AppPreferences from "../Setting_Components/AppPreferences";
import SecuritySettings from "../Setting_Components/SecuritySettings";

export default function Settings() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    
    const userFirstName = localStorage.getItem('firstName');
    setFirstName(userFirstName || '');
  }, [navigate]);

  return (
    <Layout firstName={firstName} showPlayer={false}>
      <div className="p-6 space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
          <p className="text-slate-400">Manage your account and app preferences</p>
        </div>
        
        <div className="grid gap-6">
          <AccountInfo />
          <EmotionDetectionPreferences />
          <AppPreferences />
          <SecuritySettings />
        </div>
      </div>
    </Layout>
  );
}
