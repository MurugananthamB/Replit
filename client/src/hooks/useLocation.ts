import { useState, useEffect } from "react";

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  error: string | null;
  isLoading: boolean;
}

export const useLocation = () => {
  const [locationState, setLocationState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    address: null,
    error: null,
    isLoading: true,
  });

  const requestLocation = () => {
    setLocationState(prev => ({ ...prev, isLoading: true, error: null }));

    if (!navigator.geolocation) {
      setLocationState(prev => ({
        ...prev,
        error: "Geolocation is not supported by your browser",
        isLoading: false,
      }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Get address from coordinates (reverse geocoding)
        try {
          // For demo, we'll use a simulated address
          const simulatedAddress = "123 Main St, Bangalore";
          
          setLocationState({
            latitude,
            longitude,
            address: simulatedAddress,
            error: null,
            isLoading: false,
          });
        } catch (error) {
          setLocationState({
            latitude,
            longitude,
            address: null,
            error: "Failed to get address",
            isLoading: false,
          });
        }
      },
      (error) => {
        let errorMessage;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "User denied the request for geolocation";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable";
            break;
          case error.TIMEOUT:
            errorMessage = "The request to get user location timed out";
            break;
          default:
            errorMessage = "An unknown error occurred";
            break;
        }
        setLocationState(prev => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
      }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  return {
    ...locationState,
    requestLocation,
    setManualLocation: (address: string, latitude: number, longitude: number) => {
      setLocationState({
        latitude,
        longitude,
        address,
        error: null,
        isLoading: false,
      });
    },
  };
};
