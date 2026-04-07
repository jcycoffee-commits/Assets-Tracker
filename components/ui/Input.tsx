
import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, id, error, className = '', wrapperClassName = '', ...props }, ref) => {
  const baseStyle = "w-full px-3 py-2 bg-primary border-2 border-border_input rounded-lg text-text_input placeholder-text_placeholder focus:outline-none focus:ring-2 focus:ring-accent_green focus:border-transparent disabled:opacity-70 disabled:cursor-not-allowed input-inset";
  
  return (
    <div className={`mb-4 ${wrapperClassName}`}>
      {label && <label htmlFor={id} className="block text-sm font-medium text-text_muted mb-1">{label}</label>}
      <input
        id={id}
        ref={ref}
        className={`${baseStyle} ${error ? 'border-accent_coral' : 'border-border_input'} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-accent_coral">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';
