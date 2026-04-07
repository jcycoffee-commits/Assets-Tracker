import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  wrapperClassName?: string;
  options: Array<{ value: string | number; label: string }>;
  placeholder?: string; // Added placeholder prop
}

export const Select: React.FC<SelectProps> = ({ 
  label, 
  id, 
  error, 
  options, 
  className = '', 
  wrapperClassName = '', 
  placeholder, // Destructured placeholder
  value, // Destructured value
  ...restOfProps // Renamed to avoid confusion, contains remaining HTMLSelectAttributes
}) => {
  const baseStyle = "w-full px-3 py-2 bg-primary border-2 border-border_input rounded-lg text-text_input focus:outline-none focus:ring-2 focus:ring-accent_green focus:border-transparent appearance-none disabled:opacity-70 disabled:cursor-not-allowed input-inset";
  
  return (
    <div className={`mb-4 ${wrapperClassName}`}>
      {label && <label htmlFor={id} className="block text-sm font-medium text-text_muted mb-1">{label}</label>}
      <div className="relative">
        <select
          id={id}
          className={`${baseStyle} ${error ? 'border-accent_coral' : 'border-border_input'} ${className}`}
          value={value} // Use destructured value
          {...restOfProps} // Spread the rest of the props
        >
          {placeholder && <option value="" disabled selected={value === '' || value === undefined}>{placeholder}</option>}
          {options.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {/* ChevronDownIcon is now styled via CSS background-image in index.html */}
      </div>
      {error && <p className="mt-1 text-sm text-accent_coral">{error}</p>}
    </div>
  );
};