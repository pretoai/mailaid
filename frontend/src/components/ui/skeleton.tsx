import React from 'react';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-md bg-muted ${className}`}
    />
  );
}

Skeleton.Text = function SkeletonText({ className = '' }: SkeletonProps) {
  return <Skeleton className={`h-4 w-[250px] ${className}`} />;
};

Skeleton.Heading = function SkeletonHeading({ className = '' }: SkeletonProps) {
  return <Skeleton className={`h-8 w-[300px] ${className}`} />;
};

Skeleton.Avatar = function SkeletonAvatar({ className = '' }: SkeletonProps) {
  return <Skeleton className={`h-12 w-12 rounded-full ${className}`} />;
};

Skeleton.Button = function SkeletonButton({ className = '' }: SkeletonProps) {
  return <Skeleton className={`h-10 w-[100px] ${className}`} />;
};

Skeleton.Card = function SkeletonCard({ className = '' }: SkeletonProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <Skeleton className="h-[125px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[80%]" />
      </div>
    </div>
  );
};

export default Skeleton; 