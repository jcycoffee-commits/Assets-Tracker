
import React from 'react';

export const PercentageIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 7.5h-.75A2.25 2.25 0 004.5 9.75v.75c0 .414.168.79.44 1.06l4.72 4.72M7.5 7.5L16.5 16.5m0 0v.75c0 .414-.168.79-.44 1.06l-4.72 4.72h-.75A2.25 2.25 0 017.5 21v-.75c0-.414.168-.79.44-1.06l4.72-4.72M16.5 16.5l-3.264-3.264a1.5 1.5 0 010-2.121L16.5 7.5" />
    <circle cx="8.625" cy="8.625" r="1.125" fill={color} />
    <circle cx="15.375" cy="15.375" r="1.125" fill={color} />
  </svg>
);