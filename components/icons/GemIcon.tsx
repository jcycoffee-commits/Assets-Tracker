
import React from 'react';

export const GemIcon: React.FC<React.SVGProps<SVGSVGElement> & { color?: string }> = ({ color = "currentColor", ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke={color} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9.75 0h9.75M10.5 21H3l5.25-11.25M10.5 21L3 12m7.5 9l9-9M6.75 9.75L12 3l5.25 6.75m-10.5 0h10.5" />
  </svg>
);