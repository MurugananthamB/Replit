import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatDate(date: Date | string, pattern = "dd MMM yyyy"): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  return format(dateObj, pattern);
}

export function formatRelativeTime(date: Date | string): string {
  const dateObj = date instanceof Date ? date : new Date(date);
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

export function generateServiceRequestNumber(): string {
  const prefix = "MEC";
  const year = new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 100000)
    .toString()
    .padStart(5, "0");
  return `${prefix}-${year}-${randomNum}`;
}

// Simulated ETA for demo purposes
export function calculateETA(distance: number): number {
  // Assuming average speed of 20 km/h in traffic
  const averageSpeedKmh = 20;
  // Convert distance to minutes
  return Math.ceil((distance / averageSpeedKmh) * 60);
}

// Status badge helper
export function getStatusColor(status: string): {
  bg: string;
  text: string;
} {
  switch (status) {
    case "pending":
      return { bg: "bg-yellow-100", text: "text-yellow-800" };
    case "accepted":
      return { bg: "bg-blue-100", text: "text-blue-800" };
    case "in_progress":
      return { bg: "bg-secondary/10", text: "text-secondary" };
    case "completed":
      return { bg: "bg-success/10", text: "text-success" };
    case "cancelled":
      return { bg: "bg-error/10", text: "text-error" };
    default:
      return { bg: "bg-neutral-100", text: "text-neutral-800" };
  }
}

export function getStatusDisplayText(status: string): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "accepted":
      return "Accepted";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export function getVehicleImage(type: string): string {
  // Default images for vehicle types
  switch (type.toLowerCase()) {
    case "sedan":
    case "civic":
      return "https://images.unsplash.com/photo-1580273916550-e323be2ae537?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200";
    case "suv":
    case "fortuner":
      return "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200";
    case "hatchback":
      return "https://images.unsplash.com/photo-1583267746897-2cf415887172?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200";
    case "pickup":
    case "truck":
      return "https://images.unsplash.com/photo-1569171206684-dfb2749d96fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200";
    default:
      return "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200";
  }
}

export function generateMechanicLocationData(
  userLatitude: number,
  userLongitude: number
): {
  latitude: number;
  longitude: number;
  distance: number;
} {
  // Generate a random location within 5km
  const radiusInDegrees = 0.04; // Roughly 5km
  const randomAngle = Math.random() * Math.PI * 2;
  const randomDistance = Math.random() * radiusInDegrees;
  
  const offsetLatitude = Math.sin(randomAngle) * randomDistance;
  const offsetLongitude = Math.cos(randomAngle) * randomDistance;
  
  const mechanicLatitude = userLatitude + offsetLatitude;
  const mechanicLongitude = userLongitude + offsetLongitude;
  
  // Calculate distance in km (simplified)
  const latDiff = (mechanicLatitude - userLatitude) * 111;
  const lonDiff = (mechanicLongitude - userLongitude) * 111 * Math.cos(userLatitude * Math.PI / 180);
  const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff);
  
  return {
    latitude: mechanicLatitude,
    longitude: mechanicLongitude,
    distance: parseFloat(distance.toFixed(1))
  };
}
