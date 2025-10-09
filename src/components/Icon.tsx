/**
 * Icon wrapper component
 * Primary: @iconify/react
 * Secondary: lucide-react
 */

import { Icon as IconifyIcon } from '@iconify/react';

interface IconProps {
  name: string;
  className?: string;
  onClick?: () => void;
}

export function Icon({ name, className = 'w-6 h-6', onClick }: IconProps) {
  return (
    <IconifyIcon
      icon={name}
      className={className}
      onClick={onClick}
    />
  );
}
