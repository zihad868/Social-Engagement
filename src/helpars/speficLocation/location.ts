import axios from "axios";

export const getLocationNameFromCoordinates = async (
  lat: number,
  lng: number
): Promise<string> => {
  try {
    const response = await axios(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`,
      {
        headers: {
          "User-Agent": "http://172.252.13.76:8000/1.0",
        },
        timeout: 10000,
      }
    );

    if (!response) {
      throw new Error("Failed to fetch location data");
    }

    const data = await response.data;

    // Full street-level address
    if (data.display_name) {
      return data.display_name; // e.g. "123 Example Street, Dhaka, Bangladesh"
    }

    return "Location not found";
  } catch (error) {
    console.error("Error fetching location:", error);
    return "Unable to fetch location";
  }
};
