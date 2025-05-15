import { Mechanic, ServiceRequest, Vehicle } from "@shared/schema";
import { storage } from "./storage";

interface DistanceMatrix {
  mechanicId: number;
  distance: number;
  estimatedArrivalTime: number; // in minutes
}

interface MechanicScore {
  mechanicId: number;
  mechanic: Mechanic;
  totalScore: number;
  distanceScore: number;
  ratingScore: number;
  specializationScore: number;
  experienceScore: number;
  responseTimeScore: number;
  distance: number;
  estimatedArrivalMinutes: number;
}

// Configure weights for different scoring factors (total should equal 1)
const WEIGHTS = {
  DISTANCE: 0.35,       // Proximity to user
  RATING: 0.25,         // Average rating
  SPECIALIZATION: 0.20, // Relevant specialization for the service
  EXPERIENCE: 0.10,     // Years of experience
  RESPONSE_TIME: 0.10   // Historical response time
};

// Speed in km/minute - assume 30km/h average in city
const AVERAGE_SPEED = 0.5;

/**
 * Calculate distance between two points using the Haversine formula
 * @param lat1 - Latitude of point 1 (user)
 * @param lon1 - Longitude of point 1 (user)
 * @param lat2 - Latitude of point 2 (mechanic)
 * @param lon2 - Longitude of point 2 (mechanic)
 * @returns Distance in kilometers
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate estimated arrival time based on distance
 * @param distance - Distance in kilometers
 * @returns Estimated arrival time in minutes
 */
function calculateETA(distance: number): number {
  // Basic calculation: time = distance/speed
  // Add 10 minutes as buffer for preparation, traffic, etc.
  return Math.ceil((distance / AVERAGE_SPEED) + 10);
}

/**
 * Check if mechanic specialization matches the service type
 * @param mechanic - Mechanic object
 * @param serviceType - Type of service requested
 * @returns Score between 0 and 1 indicating specialization match
 */
function getSpecializationMatchScore(mechanic: Mechanic, serviceType: string, vehicleType?: string): number {
  const specialization = mechanic.specialization.toLowerCase();
  const service = serviceType.toLowerCase();
  
  // Exact specialization match
  if (specialization.includes(service)) {
    return 1.0;
  }
  
  // Service type mapping
  const serviceMap: Record<string, string[]> = {
    "engine": ["motor", "powertrain", "mechanical"],
    "transmission": ["gearbox", "mechanical"],
    "electrical": ["electronics", "battery", "wiring"],
    "brake": ["mechanical", "safety"],
    "tire": ["wheel", "puncture", "mechanical"],
    "battery": ["electrical", "electronics"],
    "emergency": ["roadside", "towing", "accident"],
    "towing": ["roadside", "emergency"],
    "general": ["maintenance", "service", "check"]
  };
  
  // Check related specializations
  for (const [key, related] of Object.entries(serviceMap)) {
    if (service.includes(key) && related.some(r => specialization.includes(r))) {
      return 0.7; // Partial match
    }
  }
  
  // Consider vehicle type if available
  if (vehicleType && specialization.includes(vehicleType.toLowerCase())) {
    return 0.5; // Vehicle type match but not service match
  }
  
  return 0.2; // Default low match score
}

/**
 * Find the best matching mechanics for a service request
 * @param serviceRequest - The service request details
 * @param vehicle - The vehicle requiring service
 * @param maxResults - Maximum number of results to return (default 5)
 * @returns Array of ranked mechanics with scores
 */
export async function findMatchingMechanics(
  serviceRequest: ServiceRequest,
  vehicle?: Vehicle | null,
  maxResults: number = 5
): Promise<MechanicScore[]> {
  // Get all available mechanics
  const availableMechanics = await storage.getAvailableMechanics();
  
  if (!availableMechanics.length) {
    return [];
  }
  
  // Extract user location from service request
  const userLocation = serviceRequest.location as any;
  if (!userLocation || !userLocation.latitude || !userLocation.longitude) {
    throw new Error("Invalid user location data");
  }
  
  const userLat = userLocation.latitude;
  const userLon = userLocation.longitude;
  
  // Calculate distance and arrival time for each mechanic
  const distanceMatrix: DistanceMatrix[] = [];
  
  for (const mechanic of availableMechanics) {
    const mechanicLocation = mechanic.location as any;
    
    // Skip mechanics without location data
    if (!mechanicLocation || !mechanicLocation.latitude || !mechanicLocation.longitude) {
      continue;
    }
    
    const distance = calculateDistance(
      userLat, 
      userLon, 
      mechanicLocation.latitude, 
      mechanicLocation.longitude
    );
    
    // Skip mechanics who are too far away (more than 30km)
    if (distance > 30) {
      continue;
    }
    
    const eta = calculateETA(distance);
    
    distanceMatrix.push({
      mechanicId: mechanic.id,
      distance,
      estimatedArrivalTime: eta
    });
  }
  
  // Get mechanic completed service requests to calculate response time
  const mechanicPerformance: Record<number, { avgResponseTime: number }> = {};
  
  for (const mechanic of availableMechanics) {
    const serviceRequests = await storage.getMechanicServiceRequests(mechanic.id, "completed");
    
    if (serviceRequests.length > 0) {
      // Calculate average response time by examining the time between requested and completion
      let totalResponseTime = 0;
      let count = 0;
      
      for (const request of serviceRequests) {
        if (request.requestedDateTime && request.completedDateTime) {
          const requestTime = new Date(request.requestedDateTime).getTime();
          const completionTime = new Date(request.completedDateTime).getTime();
          const responseTime = (completionTime - requestTime) / (1000 * 60); // in minutes
          
          if (responseTime > 0) {
            totalResponseTime += responseTime;
            count++;
          }
        }
      }
      
      mechanicPerformance[mechanic.id] = {
        avgResponseTime: count > 0 ? totalResponseTime / count : 120 // default to 2 hours
      };
    } else {
      // Default values for mechanics with no history
      mechanicPerformance[mechanic.id] = {
        avgResponseTime: 120 // default to 2 hours
      };
    }
  }
  
  // Calculate scores for each available mechanic
  const mechanicScores: MechanicScore[] = [];
  
  for (const distanceInfo of distanceMatrix) {
    const mechanic = availableMechanics.find(m => m.id === distanceInfo.mechanicId);
    
    if (!mechanic) continue;
    
    // 1. Distance Score (closer is better, inversely proportional to distance)
    // Scale so that 1km = 1.0 and 30km = 0.0
    const distanceScore = Math.max(0, 1 - (distanceInfo.distance / 30));
    
    // 2. Rating Score (higher is better)
    // Scale from 1-5 stars to 0.0-1.0
    const ratingScore = mechanic.averageRating ? (mechanic.averageRating / 5) : 0.5;
    
    // 3. Specialization Score (matching specialization is better)
    const specializationScore = getSpecializationMatchScore(
      mechanic, 
      serviceRequest.serviceType,
      vehicle ? vehicle.make : undefined
    );
    
    // 4. Experience Score (more experience is better, cap at 10 years)
    // Scale from 0-10 years to 0.0-1.0
    const experienceScore = Math.min(1, mechanic.experience / 10);
    
    // 5. Response Time Score (faster is better, inversely proportional)
    // Assume ideal response time is 60 minutes, worst is 240 minutes
    const avgResponseTime = mechanicPerformance[mechanic.id].avgResponseTime;
    const responseTimeScore = Math.max(0, 1 - ((avgResponseTime - 60) / 180));
    
    // Calculate total weighted score
    const totalScore = 
      (distanceScore * WEIGHTS.DISTANCE) +
      (ratingScore * WEIGHTS.RATING) +
      (specializationScore * WEIGHTS.SPECIALIZATION) +
      (experienceScore * WEIGHTS.EXPERIENCE) +
      (responseTimeScore * WEIGHTS.RESPONSE_TIME);
    
    mechanicScores.push({
      mechanicId: mechanic.id,
      mechanic,
      totalScore,
      distanceScore,
      ratingScore,
      specializationScore,
      experienceScore,
      responseTimeScore,
      distance: distanceInfo.distance,
      estimatedArrivalMinutes: distanceInfo.estimatedArrivalTime
    });
  }
  
  // Sort by total score (highest first) and return top results
  return mechanicScores
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, maxResults);
}

/**
 * Automatically match the best mechanic to a service request
 * @param serviceRequestId - ID of the service request
 * @returns The matched mechanic or null if no match found
 */
export async function autoMatchMechanic(serviceRequestId: number): Promise<Mechanic | null> {
  const serviceRequest = await storage.getServiceRequest(serviceRequestId);
  
  if (!serviceRequest) {
    throw new Error("Service request not found");
  }
  
  // Skip if already assigned
  if (serviceRequest.mechanicId) {
    const assignedMechanic = await storage.getMechanic(serviceRequest.mechanicId);
    return assignedMechanic || null;
  }
  
  const vehicle = serviceRequest.vehicleId ? 
    await storage.getVehicle(serviceRequest.vehicleId) : 
    null;
  
  const matchedMechanics = await findMatchingMechanics(serviceRequest, vehicle, 1);
  
  if (matchedMechanics.length === 0) {
    return null;
  }
  
  const bestMatch = matchedMechanics[0];
  
  // Update the service request with the matched mechanic
  const estimatedArrival = new Date();
  estimatedArrival.setMinutes(estimatedArrival.getMinutes() + bestMatch.estimatedArrivalMinutes);
  
  await storage.updateServiceRequest(serviceRequestId, {
    mechanicId: bestMatch.mechanicId,
    status: "accepted",
    estimatedArrivalTime: estimatedArrival
  });
  
  return bestMatch.mechanic;
}