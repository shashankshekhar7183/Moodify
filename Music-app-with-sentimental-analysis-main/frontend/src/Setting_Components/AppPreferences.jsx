import React, { useState } from "react";

const AppPreferences = () => {
  const [pushNotif, setPushNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(false);
  const [appTheme, setAppTheme] = useState("System Default");
  const [playbackQuality, setPlaybackQuality] = useState("High (320kbps)");

  return (
    <section className="bg-white/70 backdrop-blur-xl p-6 shadow-lg rounded-2xl border border-purple-200/50">
      <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
        <span className="text-2xl">⚙️</span>
        App Preferences
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-purple-50/50 rounded-lg border border-purple-100">
          <span className="text-purple-700 font-medium">Push Notifications</span>
          <input
            type="checkbox"
            checked={pushNotif}
            onChange={(e) => setPushNotif(e.target.checked)}
            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 focus:ring-2"
          />
        </div>
        <div className="flex items-center justify-between p-4 bg-purple-50/50 rounded-lg border border-purple-100">
          <span className="text-purple-700 font-medium">Email Notifications</span>
          <input
            type="checkbox"
            checked={emailNotif}
            onChange={(e) => setEmailNotif(e.target.checked)}
            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 focus:ring-2"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-purple-700">App Theme</label>
          <select
            value={appTheme}
            onChange={(e) => setAppTheme(e.target.value)}
            className="w-full border-2 border-purple-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all bg-white/80 text-purple-700"
          >
            <option>System Default</option>
            <option>Light</option>
            <option>Dark</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-purple-700">Playback Quality</label>
          <select
            value={playbackQuality}
            onChange={(e) => setPlaybackQuality(e.target.value)}
            className="w-full border-2 border-purple-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all bg-white/80 text-purple-700"
          >
            <option>High (320kbps)</option>
            <option>Medium (192kbps)</option>
            <option>Low (128kbps)</option>
          </select>
        </div>
      </div>
    </section>
  );
};

export default AppPreferences;
