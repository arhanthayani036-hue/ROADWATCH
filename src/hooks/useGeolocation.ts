import { useCallback, useState } from 'react';

interface GeoState {
  loading: boolean;
  error: string | null;
  coords: { latitude: number; longitude: number; accuracy?: number } | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    loading: false,
    error: null,
    coords: null,
  });

  const locate = useCallback((): Promise<{ latitude: number; longitude: number } | null> => {
    if (!('geolocation' in navigator)) {
      setState({
        loading: false,
        error: 'Geolocation is not supported by this browser. Click the map to drop a pin.',
        coords: null,
      });
      return Promise.resolve(null);
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            latitude: Number(pos.coords.latitude.toFixed(6)),
            longitude: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy),
          };
          setState({ loading: false, error: null, coords });
          resolve(coords);
        },
        (err) => {
          const message =
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied. You can still place a pin manually on the map.'
              : 'Unable to determine GPS position. Please click on the map to select the location.';
          setState({ loading: false, error: message, coords: null });
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
      );
    });
  }, []);

  return { ...state, locate };
}
