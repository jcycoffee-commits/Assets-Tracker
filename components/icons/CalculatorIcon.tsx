import React from 'react';

export const CalculatorIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    {/* Calculator Body */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 3h15A2.25 2.25 0 0121.75 5.25v13.5A2.25 2.25 0 0119.5 21h-15A2.25 2.25 0 012.25 18.75V5.25A2.25 2.25 0 014.5 3z" />
    {/* Display Screen */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 6.75h12v3H6v-3z" />
    {/* Buttons Grid - simplified dots */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 12h.01M10.5 12h.01M13.5 12h.01M16.5 12h.01M7.5 14.25h.01M10.5 14.25h.01M13.5 14.25h.01M16.5 14.25h.01M7.5 16.5h.01M10.5 16.5h.01M13.5 16.5h.01M16.5 16.5h.01" />
  </svg>
);
