import { Express, Request, Response } from "express";
import { storage } from "../storage";

export default function registerMechanicMatchingRoutes(app: Express, isAuthenticated: (req: Request, res: Response, next: any) => void) {
  // Simple test endpoint
  app.get("/api/mechanic-matching/test", async (req, res) => {
    try {
      res.json({ message: "Mechanic matching API is working" });
    } catch (error) {
      console.error("Test endpoint error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Get mechanics near a location
  app.post("/api/mechanic-matching/nearby", isAuthenticated, async (req, res) => {
    try {
      const { latitude, longitude, distance = 10 } = req.body;
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }
      
      const mechanics = await storage.getNearbyMechanics(latitude, longitude, distance);
      
      res.json({
        count: mechanics.length,
        mechanics
      });
    } catch (error) {
      console.error("Nearby mechanics error:", error);
      res.status(500).json({ message: "Failed to find nearby mechanics" });
    }
  });

  // Find matching mechanics for a service request
  app.post("/api/mechanic-matching/match", isAuthenticated, async (req, res) => {
    try {
      const { serviceRequestId } = req.body;
      
      if (!serviceRequestId) {
        return res.status(400).json({ message: "Service request ID is required" });
      }
      
      const serviceRequest = await storage.getServiceRequest(serviceRequestId);
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      // For now, just return nearby mechanics as a placeholder
      const location = serviceRequest.location as any;
      const mechanics = await storage.getNearbyMechanics(
        location.latitude, 
        location.longitude, 
        10
      );
      
      // Format the response
      const mechanicMatches = await Promise.all(mechanics.map(async (mechanic) => {
        const user = await storage.getUser(mechanic.userId);
        return {
          mechanicId: mechanic.id,
          fullName: user?.fullName || "Unknown",
          specialization: mechanic.specialization,
          experience: mechanic.experience,
          rating: mechanic.averageRating,
          distance: 5, // Placeholder
          eta: 15, // Placeholder
          score: 0.8, // Placeholder
          scoreBreakdown: {
            distance: 0.9,
            rating: 0.8,
            specialization: 0.7,
            experience: 0.6,
            responseTime: 0.5
          }
        };
      }));
      
      res.json({
        serviceRequestId,
        matches: mechanicMatches
      });
    } catch (error) {
      console.error("Mechanic matching error:", error);
      res.status(500).json({ message: "Failed to match mechanics" });
    }
  });
}