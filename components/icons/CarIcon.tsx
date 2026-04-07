
import React from 'react';

export const CarIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0h10.5m-10.5 0H3.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-16.5 0a1.5 1.5 0 013 0m10.5 0a1.5 1.5 0 013 0m-15-3.75h15m-15 0V6a2.25 2.25 0 012.25-2.25h10.5A2.25 2.25 0 0119.5 6v2.25m-15 0l1.5 1.5h12l1.5-1.5" />
  </svg>
);