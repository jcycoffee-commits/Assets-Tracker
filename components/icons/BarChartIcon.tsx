import React from 'react';

export const BarChartIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 18.75V12m4.5 6.75V7.5m4.5 11.25V10.5m4.5 8.25V4.5M3 21h18" />
  </svg>
);
