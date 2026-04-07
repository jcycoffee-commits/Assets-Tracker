
import React from 'react';

export const ServerIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 14.25h13.5m-13.5 0V6a2.25 2.25 0 012.25-2.25h9A2.25 2.25 0 0119.5 6v8.25m-13.5 0V18a2.25 2.25 0 002.25 2.25h9A2.25 2.25 0 0019.5 18v-3.75m-13.5 0h13.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 9.75a.75.75 0 00-1.5 0V12a.75.75 0 001.5 0V9.75z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 10.5a.75.75 0 100-1.5.75.75 0 000 1.5z" />
 </svg>
);