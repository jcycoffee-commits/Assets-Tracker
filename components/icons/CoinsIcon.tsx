
import React from 'react';

export const CoinsIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 7.756a4.5 4.5 0 100 8.488M14.25 7.756V2.25m0 5.506l2.094.004a4.5 4.5 0 013.682 1.992m-3.682-1.992A4.5 4.5 0 0010.5 3.75m3.75 4.006A4.5 4.5 0 0110.5 11.25m3.75-3.494c0 .638-.087 1.257-.25 1.847M9.75 15.75A4.5 4.5 0 015.25 11.25m0 0a4.5 4.5 0 00-1.014 3.494m-3.48-1.5A4.5 4.5 0 005.25 11.25m-1.014 3.494L6.75 21m-3.494-6.756A4.5 4.5 0 015.25 11.25" />
  </svg>
);