import React from 'react';

interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export function Avatar({
  src,
  alt = '',
  fallback,
  size = 'md',
  className = '',
}: AvatarProps) {
  const [hasError, setHasError] = React.useState(false);

  return (
    <div
      className={`relative flex shrink-0 overflow-hidden rounded-full ${sizeStyles[size]} ${className}`}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={alt}
          onError={() => setHasError(true)}
          className="aspect-square h-full w-full"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-muted">
          <span className="text-sm font-medium uppercase text-muted-foreground">
            {fallback || alt?.charAt(0) || '?'}
          </span>
        </div>
      )}
    </div>
  );
}

export default Avatar; 