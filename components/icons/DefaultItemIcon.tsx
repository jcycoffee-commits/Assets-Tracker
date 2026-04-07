
import React from 'react';

interface DefaultItemIconProps extends React.SVGProps<SVGSVGElement> {
  color: string;
}

export const DefaultItemIcon: React.FC<DefaultItemIconProps> = ({ color, className, ...props }) => (
  <svg viewBox="0 0 24 24" fill={color} className={className} {...props}>
    <circle cx="12" cy="12" r="10" />
  </svg>
);
