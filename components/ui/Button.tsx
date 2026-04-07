import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary disabled:opacity-60 disabled:cursor-not-allowed";
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  // btn-solid provides the base 3D effect.
  // Specific color variants are applied on top.
  // Ghost and Outline variants won't use btn-solid directly as their nature is different.
  const variantStyles = {
    primary: `bg-accent_green text-button_accent_text focus:ring-accent_green btn-solid ${props.disabled ? '' : 'hover:bg-opacity-90'}`,
    secondary: `bg-secondary text-button_accent_text focus:ring-secondary btn-solid ${props.disabled ? '' : 'hover:bg-opacity-90'}`,
    danger: `bg-accent_coral text-white focus:ring-accent_coral btn-solid btn-danger ${props.disabled ? '' : 'hover:bg-opacity-90'}`,
    ghost: 'bg-transparent text-text_main hover:bg-card_bg/60 focus:ring-accent_green',
    outline: 'bg-transparent border-2 border-border_input text-text_main hover:bg-card_bg/60 focus:ring-accent_green btn-solid' // Outline can also benefit from solid feel
  };

  return (
    <button
      className={`${baseStyle} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {leftIcon && <span className="mr-2">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="ml-2">{rightIcon}</span>}
    </button>
  );
};