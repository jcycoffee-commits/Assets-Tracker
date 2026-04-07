
import React from 'react';

export const PiggyBankIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h13.5m-13.5 0a3 3 0 013-3h7.5a3 3 0 013 3m-13.5 0c0 1.657 1.343 3 3 3h7.5c1.657 0 3-1.343 3-3m-13.5 0c0-1.657-1.343-3-3-3m0 0c0-1.657 1.343-3 3-3m10.5 0c1.657 0 3 1.343 3 3m0 0v6.75A2.25 2.25 0 0118.75 21H5.25A2.25 2.25 0 013 18.75V8.25m3.75-3H12M9 12.75h.008v.008H9v-.008zm3 0h.008v.008H12v-.008zm3 0h.008v.008H15V12.75z" />
  </svg>
);