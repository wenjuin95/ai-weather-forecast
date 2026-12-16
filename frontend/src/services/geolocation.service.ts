export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

/**
 * Get the user's current location using the browser Geolocation API.
 */
export function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new Error("Your browser does not support location detection."),
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(
              new Error(
                "Location permission was denied. Please allow location access in your browser.",
              ),
            );
            break;

          case error.POSITION_UNAVAILABLE:
            reject(
              new Error("Your current location is unavailable."),
            );
            break;

          case error.TIMEOUT:
            reject(
              new Error("Location detection timed out. Please try again."),
            );
            break;

          default:
            reject(
              new Error("Unable to detect your current location."),
            );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 30000,
        maximumAge: 300000,
      },
    );
  });
}
