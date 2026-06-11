import React from 'react';

function SkeletonCard() {
  return (
    <div className="result-card skeleton" aria-hidden="true">
      <div className="card-image-wrap skeleton-image" />
      <div className="card-body">
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-meta" />
        <div className="skeleton-line skeleton-seller" />
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ count = 12 }) {
  return (
    <div className="results-grid" aria-busy="true" aria-label="Loading results">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
