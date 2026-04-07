
import React from 'react';

export const BriefcaseIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.155V18a2.25 2.25 0 01-2.25 2.25h-12A2.25 2.25 0 013.75 18V9.75A2.25 2.25 0 016 7.5h12A2.25 2.25 0 0120.25 9.75v4.405M16.5 7.5V6a2.25 2.25 0 00-2.25-2.25h-4.5A2.25 2.25 0 007.5 6v1.5M12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
  </svg>
);