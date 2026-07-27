import { useEffect, useRef } from 'react';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

function loadGoogleMapsScript() {
  if (window.google?.maps) {
    return Promise.resolve();
  }

  const existing = document.querySelector('script[data-google-maps]');
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps')));
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMaps = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Maps'));
    document.head.appendChild(script);
  });
}

export default function CitySearchForm({ fromCity, toCity, onFromChange, onToChange, onSearch, loading }) {
  const fromRef = useRef(null);
  const toRef = useRef(null);
  const hasGoogleKey = Boolean(GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    if (!hasGoogleKey) return;

    let cancelled = false;

    loadGoogleMapsScript()
      .then(() => {
        if (cancelled || !fromRef.current || !toRef.current) return;

        const options = {
          types: ['(cities)'],
          componentRestrictions: { country: 'us' },
          fields: ['formatted_address', 'geometry', 'name'],
        };

        const fromAutocomplete = new window.google.maps.places.Autocomplete(fromRef.current, options);
        const toAutocomplete = new window.google.maps.places.Autocomplete(toRef.current, options);

        fromAutocomplete.addListener('place_changed', () => {
          const place = fromAutocomplete.getPlace();
          onFromChange(place.name || place.formatted_address || fromRef.current.value);
        });

        toAutocomplete.addListener('place_changed', () => {
          const place = toAutocomplete.getPlace();
          onToChange(place.name || place.formatted_address || toRef.current.value);
        });
      })
      .catch(() => {
        // Fallback to plain text inputs if script fails
      });

    return () => {
      cancelled = true;
    };
  }, [hasGoogleKey, onFromChange, onToChange]);

  return (
    <form
      className="search-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <div className="form-row">
        <label htmlFor="from-city">From city</label>
        <input
          id="from-city"
          ref={fromRef}
          type="text"
          placeholder="e.g. New York City"
          value={fromCity}
          onChange={(event) => onFromChange(event.target.value)}
          disabled={loading}
          autoComplete="off"
        />
      </div>

      <div className="form-row">
        <label htmlFor="to-city">To city</label>
        <input
          id="to-city"
          ref={toRef}
          type="text"
          placeholder="e.g. Washington DC"
          value={toCity}
          onChange={(event) => onToChange(event.target.value)}
          disabled={loading}
          autoComplete="off"
        />
      </div>

      {!hasGoogleKey && (
        <p className="hint">
          Google Maps API key not configured — using text input. Add{' '}
          <code>VITE_GOOGLE_MAPS_API_KEY</code> for autocomplete.
        </p>
      )}

      <button type="submit" className="search-button" disabled={loading}>
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  );
}
