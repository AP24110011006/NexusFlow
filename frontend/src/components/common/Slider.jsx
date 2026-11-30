/**
 * NexusFlow — Slider UI Component
 * Author: Likhitha (Frontend Core & UI/UX Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Rule Threshold Slider & Precision Input Controls
 */

import React from 'react';

export const Slider = ({
  value = 50,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label = 'Threshold Value',
  unit = '',
  disabled = false,
  showInput = true,
  className = ''
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  const handleSliderChange = (e) => {
    const val = parseFloat(e.target.value);
    if (onChange) onChange(val);
  };

  const handleInputChange = (e) => {
    let val = parseFloat(e.target.value);
    if (isNaN(val)) return;
    val = Math.min(max, Math.max(min, val));
    if (onChange) onChange(val);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Label & Value Display */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
        <label className="uppercase tracking-wider">{label}</label>
        <span className="font-mono text-sky-400 font-bold">
          {value} {unit}
        </span>
      </div>

      <div className="flex items-center space-x-3">
        {/* Track & Thumb */}
        <div className="relative flex-1 flex items-center h-5">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            onChange={handleSliderChange}
            aria-label={label}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer focus:outline-none accent-sky-400 disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>

        {/* Optional Precision Numeric Input Box */}
        {showInput && (
          <div className="relative w-20">
            <input
              type="number"
              min={min}
              max={max}
              step={step}
              value={value}
              disabled={disabled}
              onChange={handleInputChange}
              className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 text-right focus:outline-none focus:border-sky-500 disabled:opacity-50"
            />
          </div>
        )}
      </div>

      {/* Ticks Range */}
      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
        <span>{min} {unit}</span>
        <span>{((min + max) / 2).toFixed(0)} {unit}</span>
        <span>{max} {unit}</span>
      </div>
    </div>
  );
};

export default Slider;
