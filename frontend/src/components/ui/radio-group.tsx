import React from 'react';

interface RadioGroupProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

interface RadioItemProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: string;
  label: string;
  className?: string;
}

const RadioContext = React.createContext<{
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
}>({});

export function RadioGroup({
  value,
  onChange,
  label,
  error,
  children,
  className = '',
}: RadioGroupProps) {
  const name = React.useId();

  return (
    <RadioContext.Provider value={{ name, value, onChange }}>
      <div role="radiogroup" className={`w-full ${className}`}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
            {label}
          </label>
        )}
        <div className="space-y-2">{children}</div>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    </RadioContext.Provider>
  );
}

RadioGroup.Item = function RadioItem({ value, label, className = '', ...props }: RadioItemProps) {
  const { name, value: selectedValue, onChange } = React.useContext(RadioContext);

  return (
    <div className="flex items-center">
      <input
        type="radio"
        name={name}
        value={value}
        checked={value === selectedValue}
        onChange={(e) => onChange?.(e.target.value)}
        className={`h-4 w-4 border border-input bg-background text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
      />
      <label className="ml-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </label>
    </div>
  );
};

export default RadioGroup; 