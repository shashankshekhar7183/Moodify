import React, { useState } from "react";

const SecuritySettings = () => {
  const [twoFA, setTwoFA] = useState(false);

  return (
    <section className="bg-white/70 backdrop-blur-xl p-6 shadow-lg rounded-2xl border border-purple-200/50">
      <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
        <span className="text-2xl">🔒</span>
        Security Settings
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-purple-50/50 rounded-lg border border-purple-100">
          <span className="text-purple-700 font-medium">Two-Factor Authentication</span>
          <input
            type="checkbox"
            checked={twoFA}
            onChange={(e) => setTwoFA(e.target.checked)}
            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 focus:ring-2"
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <button className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-purple-600 transition-all shadow-md hover:shadow-lg">
            Change Password
          </button>
          <button className="px-6 py-2.5 border-2 border-purple-300 rounded-lg text-purple-700 font-semibold hover:bg-purple-50 transition-all">
            View Login History
          </button>
        </div>
      </div>
    </section>
  );
};

export default SecuritySettings;
