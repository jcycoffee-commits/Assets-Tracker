
import React from 'react';

export const CreditCardIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3.75m10.5-11.25V6c0-1.104-.896-2-2-2H4.5C3.396 4 2.5 4.896 2.5 6v12c0 1.104.896 2 2 2h15c1.104 0 2-.896 2-2V9.75M8.25 21H4.5" />
  </svg>
);