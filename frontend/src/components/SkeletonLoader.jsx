import React from 'react';

/**
 * SkeletonLoader component for improved perceived performance
 * Shows placeholder skeletons while content is loading
 */
const SkeletonLoader = ({ count = 3, type = 'card' }) => {
  if (type === 'card') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            {/* Image skeleton */}
            <div className="h-48 bg-slate-200 dark:bg-slate-700 animate-pulse" />
            
            {/* Content skeleton */}
            <div className="p-4 space-y-3">
              {/* Category skeleton */}
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20 animate-pulse" />
              
              {/* Title skeleton (2 lines) */}
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-4/5" />
              </div>
              
              {/* Description skeleton (3 lines) */}
              <div className="space-y-2">
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-3/4" />
              </div>
              
              {/* Date skeleton */}
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-32 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className="space-y-4">
        {/* Hero image skeleton */}
        <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
        
        {/* Title skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-3/4" />
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        </div>
        
        {/* Meta info skeleton */}
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-48" />
        
        {/* Content skeleton */}
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-full" />
          ))}
        </div>
      </div>
    );
  }

  return null;
};

export default SkeletonLoader;