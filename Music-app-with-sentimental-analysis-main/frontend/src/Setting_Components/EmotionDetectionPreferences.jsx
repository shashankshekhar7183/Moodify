import React, { useState } from "react";

const EmotionDetectionPreferences = () => {
  const [mode, setMode] = useState("Face Mode");
  const [autoDetect, setAutoDetect] = useState(false);
  const [intensity, setIntensity] = useState(50);

  return (
    <section className="bg-white/70 backdrop-blur-xl p-6 shadow-lg rounded-2xl border border-purple-200/50">
      <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
        <span className="text-2xl">😊</span>
        Emotion Detection Preferences
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-2 text-purple-700">Default Detection Mode</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full border-2 border-purple-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all bg-white/80 text-purple-700"
          >
            <option>Face Mode</option>
            <option>Voice Mode</option>
          </select>
        </div>
        <div className="flex items-center justify-between p-4 bg-purple-50/50 rounded-lg border border-purple-100">
          <span className="text-purple-700 font-medium">Auto-Detect on App Launch</span>
          <input
            type="checkbox"
            checked={autoDetect}
            onChange={(e) => setAutoDetect(e.target.checked)}
            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 focus:ring-2"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-purple-700">
            Emotion Intensity Sensitivity ({intensity}%)
          </label>
          <input
            type="range"
            value={intensity}
            onChange={(e) => setIntensity(e.target.value)}
            className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            style={{
              background: `linear-gradient(to right, rgb(147, 51, 234) 0%, rgb(147, 51, 234) ${intensity}%, rgb(233, 213, 255) ${intensity}%, rgb(233, 213, 255) 100%)`
            }}
          />
        </div>
      </div>
    </section>
  );
};

export default EmotionDetectionPreferences;
