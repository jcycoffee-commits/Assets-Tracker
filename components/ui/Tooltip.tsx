import React from 'react';

interface TooltipProps {
  text: string;
  children: React.ReactElement; 
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Tooltip: React.FC<TooltipProps> = ({ text, children, position = 'top' }) => {
  const [visible, setVisible] = React.useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const childOriginalProps = children.props as any;

  const handleChildClick = (e: React.MouseEvent<HTMLElement>) => {
    setVisible(false); // Hide tooltip on click
    if (childOriginalProps.onClick) {
      childOriginalProps.onClick(e); // Call original onClick if it exists
    }
  };

  const eventHandlers = {
    onMouseEnter: () => setVisible(true),
    onMouseLeave: () => setVisible(false),
    onFocus: () => setVisible(true),
    onBlur: () => setVisible(false),
  };
  
  // Merge props, ensuring our onClick wraps the original
  const mergedProps = {
    ...childOriginalProps, // Spread original props first
    ...eventHandlers, // Spread our handlers (mouseenter, leave, focus, blur)
    onClick: handleChildClick, // Override onClick with our wrapper
  };


  return (
    <div className="relative inline-block">
      {React.cloneElement(children, mergedProps)}
      {visible && (
        <div
          role="tooltip"
          className={`absolute z-10 px-2 py-1 text-xs font-semibold text-white bg-gray-700 dark:bg-gray-900 rounded-md shadow-lg whitespace-nowrap ${positionClasses[position]}`}
        >
          {text}
        </div>
      )}
    </div>
  );
};