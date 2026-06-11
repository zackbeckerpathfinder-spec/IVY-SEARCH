import React, { useState } from 'react';

const PLATFORM_COLORS = {
  ebay: '#E53238',
  depop: '#FF2300',
  poshmark: '#7B2869',
  etsy: '#F1641E',
  mercari: '#1EAEF1'
};

const PLATFORM_LABELS = {
  ebay: 'eBay',
  depop: 'Depop',
  poshmark: 'Poshmark',
  etsy: 'Etsy',
  mercari: 'Mercari'
};

function formatSize(size) {
  if (!size) return null;
  if (size.waist && size.inseam) return `${size.waist}×${size.inseam}`;
  if (size.alpha) return size.alpha;
  if (size.numeric) return size.numeric;
  return null;
}

function formatCondition(condition) {
  if (!condition) return null;
  const short = {
    'Deadstock': 'DS',
    'Like New': 'LN',
    'Excellent': 'EX',
    'Good': 'GD',
    'Fair': 'FR',
    'Worn': 'WN'
  };
  return short[condition] || condition;
}

function boldBrand(title, brand) {
  if (!brand) return title;
  const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'i');
  const parts = title.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? <strong key={i}>{part}</strong> : part
  );
}

export default function ResultCard({ listing }) {
  const [imgError, setImgError] = useState(false);
  const platformColor = PLATFORM_COLORS[listing.platform] || '#666';
  const sizeDisplay = formatSize(listing.size);
  const condDisplay = formatCondition(listing.condition);

  return (
    <article className="result-card">
      <a
        href={listing.url || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="card-link"
        aria-label={`View ${listing.title} on ${PLATFORM_LABELS[listing.platform]}`}
      >
        <div className="card-image-wrap">
          {!imgError && listing.image ? (
            <img
              src={listing.image}
              alt={listing.title}
              className="card-image"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="card-image-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </div>
          )}

          <div
            className="platform-badge"
            style={{ backgroundColor: platformColor }}
            aria-label={PLATFORM_LABELS[listing.platform]}
          >
            {PLATFORM_LABELS[listing.platform]}
          </div>

          {condDisplay && (
            <div className={`condition-badge cond-${(listing.condition || '').toLowerCase().replace(/\s/g, '-')}`}>
              {condDisplay}
            </div>
          )}
        </div>

        <div className="card-body">
          <h3 className="card-title">
            {boldBrand(listing.title, listing.brand)}
          </h3>

          <div className="card-meta">
            {listing.price != null && (
              <span className="card-price">
                ${listing.price.toFixed(0)}
                {listing.currency && listing.currency !== 'USD' && (
                  <span className="card-currency"> {listing.currency}</span>
                )}
              </span>
            )}
            {sizeDisplay && (
              <span className="card-size">{sizeDisplay}</span>
            )}
          </div>

          {listing.seller?.username && (
            <div className="card-seller">
              <span className="seller-name">{listing.seller.username}</span>
              {listing.seller.feedbackPercentage && (
                <span className="seller-rating">
                  {parseFloat(listing.seller.feedbackPercentage).toFixed(1)}%
                </span>
              )}
            </div>
          )}

          {listing.location && (
            <div className="card-location">{listing.location}</div>
          )}
        </div>
      </a>
    </article>
  );
}
