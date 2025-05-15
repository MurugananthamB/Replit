import { Router } from "express";
import { autoMatchMechanic, findMatchingMechanics } from "../mechanic-matcher";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Schema for matching request
const matchingRequestSchema = z.object({
  serviceRequestId: z.number(),
  autoAssign: z.boolean().default(false)
});

// Get matching mechanics for a service request
router.post("/match", async (req, res) => {
  try {
    const validatedData = matchingRequestSchema.parse(req.body);
    
    const serviceRequest = await storage.getServiceRequest(validatedData.serviceRequestId);
    if (!serviceRequest) {
      return res.status(404).json({ message: "Service request not found" });
    }
    
    const vehicle = serviceRequest.vehicleId ? 
      await storage.getVehicle(serviceRequest.vehicleId) : 
      null;
    
    // Find matching mechanics
    const matchedMechanics = await findMatchingMechanics(serviceRequest, vehicle);
    
    // If auto-assign is requested, assign the best mechanic
    if (validatedData.autoAssign && matchedMechanics.length > 0) {
      const bestMatch = matchedMechanics[0];
      
      const estimatedArrival = new Date();
      estimatedArrival.setMinutes(
        estimatedArrival.getMinutes() + bestMatch.estimatedArrivalMinutes
      );
      
      await storage.updateServiceRequest(serviceRequest.id, {
        mechanicId: bestMatch.mechanicId,
        status: "accepted",
        estimatedArrivalTime: estimatedArrival
      });
    }
    
    res.json({
      serviceRequestId: validatedData.serviceRequestId,
      matches: matchedMechanics.map(match => ({
        mechanicId: match.mechanicId,
        fullName: match.mechanic.userId ? 
          (async () => {
            const user = await storage.getUser(match.mechanic.userId);
            return user ? user.fullName : "Unknown";
          })() : "Unknown",
        specialization: match.mechanic.specialization,
        experience: match.mechanic.experience,
        rating: match.mechanic.averageRating,
        distance: parseFloat(match.distance.toFixed(2)),
        eta: match.estimatedArrivalMinutes,
        score: parseFloat(match.totalScore.toFixed(2)),
        scoreBreakdown: {
          distance: parseFloat(match.distanceScore.toFixed(2)),
          rating: parseFloat(match.ratingScore.toFixed(2)),
          specialization: parseFloat(match.specializationScore.toFixed(2)),
          experience: parseFloat(match.experienceScore.toFixed(2)),
          responseTime: parseFloat(match.responseTimeScore.toFixed(2))
        }
      }))
    });
  } catch (error) {
    console.error("Mechanic matching error:", error);
    res.status(400).json({ 
      message: "Failed to match mechanics", 
      error: error instanceof Error ? error.message : String(error) 
    });
  }
});

// Auto-match the best mechanic for a service request
router.post("/auto-match/:serviceRequestId", async (req, res) => {
  try {
    const serviceRequestId = parseInt(req.params.serviceRequestId, 10);
    
    if (isNaN(serviceRequestId)) {
      return res.status(400).json({ message: "Invalid service request ID" });
    }
    
    const serviceRequest = await storage.getServiceRequest(serviceRequestId);
    if (!serviceRequest) {
      return res.status(404).json({ message: "Service request not found" });
    }
    
    // Skip if already assigned
    if (serviceRequest.mechanicId) {
      const mechanic = await storage.getMechanic(serviceRequest.mechanicId);
      if (mechanic) {
        const user = await storage.getUser(mechanic.userId);
        return res.json({
          serviceRequestId,
          matched: true,
          alreadyAssigned: true,
          mechanic: {
            id: mechanic.id,
            name: user ? user.fullName : "Unknown",
            specialization: mechanic.specialization,
            rating: mechanic.averageRating
          }
        });
      }
    }
    
    // Perform auto-matching
    const matchedMechanic = await autoMatchMechanic(serviceRequestId);
    
    if (!matchedMechanic) {
      return res.json({
        serviceRequestId,
        matched: false,
        message: "No suitable mechanics found"
      });
    }
    
    // Get mechanic user details
    const user = await storage.getUser(matchedMechanic.userId);
    
    res.json({
      serviceRequestId,
      matched: true,
      mechanic: {
        id: matchedMechanic.id,
        name: user ? user.fullName : "Unknown",
        specialization: matchedMechanic.specialization,
        experience: matchedMechanic.experience,
        rating: matchedMechanic.averageRating
      },
      estimatedArrivalTime: serviceRequest.estimatedArrivalTime
    });
  } catch (error) {
    console.error("Auto-matching error:", error);
    res.status(500).json({ 
      message: "Failed to auto-match mechanic", 
      error: error instanceof Error ? error.message : String(error) 
    });
  }
});

export default router;