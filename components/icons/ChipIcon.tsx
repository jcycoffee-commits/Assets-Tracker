
import React from 'react';

export const ChipIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 0H5.625M8.25 17.25v-2.625a3.375 3.375 0 013.375-3.375h1.5A1.125 1.125 0 0016.5 9.875v-1.5a3.375 3.375 0 013.375-3.375H19.5m-1.5 12.75h1.5m-1.5 0H15m1.5 0H12m6.75 0v2.625a3.375 3.375 0 01-3.375 3.375H8.25a3.375 3.375 0 01-3.375-3.375V17.25m-1.5 0h1.5m-1.5 0H6.375m0-3.375H4.875m0 0H3.375m0 0V8.625m1.5 0H4.875m0 0h1.5M4.875 8.625V6.375m0 0H3.375m0 0V4.875m1.5 0H4.875m6.75 0H9.75m0 0H8.25m0 0v1.5m0 0v1.5m0 0H9.75m0 0h1.5m0 0H12m0 0v-1.5m0 0V6.375m0 0v-1.5m0 0H9.75M12 4.875H9.75M15.75 8.625v1.5m0 0v1.5m0 0h-1.5m0 0h-1.5m0 0H12m0 0v-1.5m0 0v-1.5m0 0h1.5m0 0h1.5m0 0H15.75m0 0v-1.5m0 0V6.375M15.75 4.875h-1.5m0 0h-1.5" />
  </svg>
);