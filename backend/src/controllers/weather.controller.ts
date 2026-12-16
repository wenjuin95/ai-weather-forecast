import type { Request, Response } from "express";
import { reverseGeocode } from "../services/weather/reverse-geocoding.service.js";
import { searchLocations } from "../services/weather/geocoding.service.js";
import { getCurrentWeather } from "../services/weather/weather.service.js";

/**
 * Search for locations.
 */
export async function searchWeatherLocations(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const query = req.query.query;

    if (
      typeof query !== "string" ||
      query.trim().length < 2 ||
      query.trim().length > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Location query must contain between 2 and 100 characters.",
      });
      return;
    }

    const locations = await searchLocations(query);

    res.status(200).json({
      success: true,
      results: locations,
    });
  } catch (error) {
    console.error("Location search error:", error);

    res.status(502).json({
      success: false,
      message: "Unable to search locations right now.",
    });
  }
}

/**
 * Create the weather retrieval handler.
 */
export function createGetWeather(apiKey: string | undefined) {
  return async function getWeather(req: Request, res: Response): Promise<void> {
    const latitudeValue = req.query.latitude;
    const longitudeValue = req.query.longitude;

    // Validate that both coordinates are provided as strings
    if (
      typeof latitudeValue !== "string" ||
      typeof longitudeValue !== "string" ||
      !latitudeValue.trim() ||
      !longitudeValue.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required.",
      });
      return;
    }

    const latitude = Number(latitudeValue);
    const longitude = Number(longitudeValue);

    // Validate numeric coordinates
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      res.status(400).json({
        success: false,
        message: "Latitude and longitude must be valid numbers.",
      });
      return;
    }

    // Validate coordinate ranges
    if (latitude < -90 || latitude > 90) {
      res.status(400).json({
        success: false,
        message: "Latitude must be between -90 and 90.",
      });
      return;
    }

    if (longitude < -180 || longitude > 180) {
      res.status(400).json({
        success: false,
        message: "Longitude must be between -180 and 180.",
      });
      return;
    }

    try {
      const weather = await getCurrentWeather(latitude, longitude, apiKey);

      res.status(200).json({
        success: true,
        data: weather,
      });
    } catch (error) {
      console.error("Weather retrieval error:", error);

      res.status(502).json({
        success: false,
        message: "Unable to retrieve weather information right now.",
      });
    }
  };
}


/**
 * Reverse geocode GPS coordinates into a readable location.
 */
export async function reverseWeatherLocation(
  req: Request,
  res: Response,
): Promise<void> {
  const latitudeValue = req.query.latitude;
  const longitudeValue = req.query.longitude;

  if (
    typeof latitudeValue !== "string" ||
    typeof longitudeValue !== "string" ||
    !latitudeValue.trim() ||
    !longitudeValue.trim()
  ) {
    res.status(400).json({
      success: false,
      message: "Valid latitude and longitude are required.",
    });
    return;
  }

  const latitude = Number(latitudeValue);
  const longitude = Number(longitudeValue);

  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid latitude or longitude.",
    });
    return;
  }

  try {
    const location = await reverseGeocode(latitude, longitude);

    res.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    console.error("Reverse geocoding error:", error);

    res.status(502).json({
      success: false,
      message: "Unable to identify your current location.",
    });
  }
}
