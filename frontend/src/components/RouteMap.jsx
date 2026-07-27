import { useEffect, useRef, useState } from 'react';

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

function buildFallbackLink(fromCity, toCity) {
  const origin = encodeURIComponent(fromCity);
  const destination = encodeURIComponent(toCity);
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
}

export default function RouteMap({ fromCity, toCity }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const [mapError, setMapError] = useState(null);
  const hasGoogleKey = Boolean(GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    if (!fromCity || !toCity) return;

    if (!hasGoogleKey) {
      setMapError(null);
      return;
    }

    let cancelled = false;

    loadGoogleMapsScript()
      .then(() => {
        if (cancelled || !mapRef.current) return;

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
            center: { lat: 39.8283, lng: -98.5795 },
            zoom: 4,
            mapTypeControl: false,
            streetViewControl: false,
          });
        }

        const directionsService = new window.google.maps.DirectionsService();
        const directionsRenderer = new window.google.maps.DirectionsRenderer({
          map: mapInstanceRef.current,
          suppressMarkers: false,
          polylineOptions: { strokeColor: '#1a56db', strokeWeight: 5 },
        });
        directionsRendererRef.current = directionsRenderer;

        directionsService.route(
          {
            origin: fromCity,
            destination: toCity,
            travelMode: window.google.maps.TravelMode.DRIVING,
            provideRouteAlternatives: true,
          },
          (result, status) => {
            if (cancelled) return;

            if (status === 'OK' && result) {
              directionsRenderer.setDirections(result);
              setMapError(null);
            } else {
              setMapError('Unable to load route directions. Showing fallback map link.');
            }
          }
        );
      })
      .catch(() => {
        if (!cancelled) {
          setMapError('Google Maps failed to load.');
        }
      });

    return () => {
      cancelled = true;
      if (directionsRendererRef.current) {
        directionsRendererRef.current.setMap(null);
      }
    };
  }, [fromCity, toCity, hasGoogleKey]);

  if (!fromCity || !toCity) {
    return null;
  }

  if (!hasGoogleKey) {
    return (
      <section className="route-map fallback">
        <h2>Route</h2>
        <p className="hint">
          Google Maps API key not configured. Open directions in Google Maps:
        </p>
        <a
          className="map-link"
          href={buildFallbackLink(fromCity, toCity)}
          target="_blank"
          rel="noopener noreferrer"
        >
          View {fromCity} → {toCity} on Google Maps
        </a>
      </section>
    );
  }

  if (mapError) {
    return (
      <section className="route-map fallback">
        <h2>Route</h2>
        <p className="error-text">{mapError}</p>
        <a
          className="map-link"
          href={buildFallbackLink(fromCity, toCity)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open route in Google Maps
        </a>
      </section>
    );
  }

  return (
    <section className="route-map">
      <h2>Route alternatives</h2>
      <p className="hint">Showing fastest driving routes between selected cities.</p>
      <div ref={mapRef} className="map-container" aria-label="Route map" />
    </section>
  );
}
