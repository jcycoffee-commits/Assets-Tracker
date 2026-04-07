
import React from 'react';

export const GiftIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 3.033A6.375 6.375 0 006 8.25v7.5a6.375 6.375 0 006.75 5.217m0-12.434a6.375 6.375 0 016.75 5.217v7.5a6.375 6.375 0 01-6.75 5.217M9 8.25h6m-6 3.75h6m-6 3.75h6M3.28 10.372a.75.75 0 010-1.06l2.122-2.121a.75.75 0 011.06 0l2.122 2.121a.75.75 0 010 1.06l-2.122 2.12a.75.75 0 01-1.06 0L3.28 10.373zM16.03 10.372a.75.75 0 010-1.06l2.122-2.121a.75.75 0 011.06 0l2.122 2.121a.75.75 0 010 1.06l-2.122 2.12a.75.75 0 01-1.06 0l-2.122-2.121z" />
  </svg>
);