import React from 'react';

interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function Switch({
  checked = false,
  onCheckedChange,
  disabled = false,
  label,
  className = '',
}: SwitchProps) {
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onCheckedChange?.(e.target.checked)}
        disabled={disabled}
        className="sr-only"
      />
      <div
        className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
          checked ? 'bg-primary' : 'bg-input'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <div
          className={`absolute left-[2px] top-[2px] h-5 w-5 rounded-full bg-background transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
      {label && (
        <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </span>
      )}
    </label>
  );
}

export default Switch; 