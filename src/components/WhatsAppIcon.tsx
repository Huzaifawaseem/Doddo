import React from 'react';

interface WhatsAppIconProps {
  className?: string;
}

export const WhatsAppIcon: React.FC<WhatsAppIconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer WhatsApp speech bubble outline with bottom-left tail */}
    <path
      d="M7.87 23.63A11.5 11.5 0 1 1 10.25 25.46L4.3 27.3L7.87 23.63Z"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Crisp phone handset inside */}
    <path
      d="M11.3 10.2C11.9 10.2 12.4 10.5 12.7 11.1L13.7 12.8C13.9 13.2 13.8 13.7 13.5 14L12.7 14.8C13.4 16.4 14.8 17.8 16.4 18.5L17.2 17.7C17.5 17.4 18 17.3 18.4 17.5L20.1 18.5C20.7 18.8 21 19.3 21 19.9C21 20.9 20.1 21.6 19.1 21.5C14.3 21 10.2 16.9 9.7 12.1C9.6 11.1 10.3 10.2 11.3 10.2Z"
      fill="currentColor"
    />
  </svg>
);
