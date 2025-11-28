
declare global {
  interface Window {
    EXIF: any;
  }
}

/**
 * Convert DMS (Degrees, Minutes, Seconds) to Decimal Degrees
 */
const convertDMSToDD = (degrees: any, minutes: any, seconds: any, direction: string): number => {
  const d = Number(degrees);
  const m = Number(minutes);
  const s = Number(seconds);
  
  let dd = d + m / 60 + s / (60 * 60);

  if (direction === "S" || direction === "W") {
    dd = dd * -1;
  }

  return dd;
};

/**
 * Extracts GPS coordinates from a file if available.
 */
export const getGpsFromImage = (file: File): Promise<{ lat: number; lng: number } | null> => {
  return new Promise((resolve) => {
    if (!window.EXIF) {
      console.warn("EXIF library not loaded");
      resolve(null);
      return;
    }

    try {
        window.EXIF.getData(file as any, function (this: any) {
            const latData = window.EXIF.getTag(this, "GPSLatitude");
            const latRef = window.EXIF.getTag(this, "GPSLatitudeRef");
            const lngData = window.EXIF.getTag(this, "GPSLongitude");
            const lngRef = window.EXIF.getTag(this, "GPSLongitudeRef");

            if (latData && latRef && lngData && lngRef) {
                // Ensure we have array data
                if (latData.length === 3 && lngData.length === 3) {
                    const lat = convertDMSToDD(latData[0], latData[1], latData[2], latRef);
                    const lng = convertDMSToDD(lngData[0], lngData[1], lngData[2], lngRef);
                    
                    if (!isNaN(lat) && !isNaN(lng)) {
                        resolve({ lat, lng });
                        return;
                    }
                }
            }
            resolve(null);
        });
    } catch (e) {
        console.warn("Failed to extract EXIF data", e);
        resolve(null);
    }
  });
};

/**
 * Reverse geocodes Lat/Lng to a human readable address using Google Maps API
 */
export const getAddressFromCoordinates = async (lat: number, lng: number): Promise<string | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    );
    const data = await response.json();
    
    if (data.status === 'OK' && data.results && data.results.length > 0) {
      // Return the first formatted address
      return data.results[0].formatted_address;
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
};

/**
 * Geocodes an address string to Lat/Lng coordinates using Google Maps API
 */
export const getCoordinatesFromAddress = async (address: string): Promise<{ lat: number; lng: number } | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    );
    const data = await response.json();
    
    if (data.status === 'OK' && data.results && data.results.length > 0) {
      const loc = data.results[0].geometry.location;
      return { lat: loc.lat, lng: loc.lng };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
};

interface AddressValidationResult {
  success: boolean;
  formattedAddress?: string;
  location?: { lat: number; lng: number };
  error?: string;
}

/**
 * Validates if an address exists and returns the canonical formatted address + coords.
 * Returns detailed error info if validation fails.
 */
export const validateAddress = async (input: string): Promise<AddressValidationResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return { success: false, error: "Configuration Error: API Key missing." };

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(input)}&key=${apiKey}`
    );
    const data = await response.json();
    
    if (data.status === 'OK' && data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
          success: true,
          formattedAddress: result.formatted_address,
          location: result.geometry.location
      };
    } else if (data.status === 'ZERO_RESULTS') {
        return { success: false, error: "Address not found. Please check spelling." };
    } else if (data.status === 'REQUEST_DENIED') {
        return { success: false, error: "Google Maps API Permission Denied. Check API Key restrictions." };
    } else if (data.status === 'OVER_QUERY_LIMIT') {
        return { success: false, error: "API Quota Exceeded." };
    } else {
        return { success: false, error: data.error_message || `API Error: ${data.status}` };
    }
  } catch (error: any) {
    console.error("Address validation error:", error);
    return { success: false, error: "Network connection failed." };
  }
};
