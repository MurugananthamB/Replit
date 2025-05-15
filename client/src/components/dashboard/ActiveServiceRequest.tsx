import { useState, useEffect } from "react";
import { MessageSquare, Phone } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ServiceRequest, Vehicle, User } from "@shared/schema";
import { calculateETA, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "@/hooks/useLocation";
import { initializeMap, addUserMarker, addMechanicMarker } from "@/lib/map";
import MechanicChat from "@/components/chat/MechanicChat";

export default function ActiveServiceRequest() {
  const { latitude, longitude } = useLocation();
  const [showChat, setShowChat] = useState(false);
  const [mechanicLocation, setMechanicLocation] = useState<{latitude: number; longitude: number; distance: number} | null>(null);
  const [mapInitialized, setMapInitialized] = useState(false);

  // Get active service request
  const { data: activeRequests, isLoading } = useQuery({
    queryKey: ["/api/service-requests", "active"],
    queryFn: async () => {
      const res = await fetch("/api/service-requests?status=in_progress");
      if (!res.ok) throw new Error("Failed to fetch active service requests");
      return res.json() as Promise<ServiceRequest[]>;
    },
  });

  const activeRequest = activeRequests && activeRequests.length > 0 ? activeRequests[0] : null;

  // Get vehicle details
  const { data: vehicle } = useQuery({
    queryKey: ["/api/vehicles", activeRequest?.vehicleId],
    enabled: !!activeRequest?.vehicleId,
    queryFn: async () => {
      const res = await fetch(`/api/vehicles/${activeRequest?.vehicleId}`);
      if (!res.ok) throw new Error("Failed to fetch vehicle");
      return res.json() as Promise<Vehicle>;
    },
  });

  // Get mechanic details if assigned
  const { data: mechanic } = useQuery({
    queryKey: ["/api/mechanics", activeRequest?.mechanicId],
    enabled: !!activeRequest?.mechanicId,
    queryFn: async () => {
      // In a real app, we would fetch the mechanic details from the API
      // For demo purposes, we'll use mock data
      return {
        id: activeRequest?.mechanicId,
        fullName: "Mike Reynolds",
        profileImage: "https://images.unsplash.com/photo-1567784177951-6fa58317e16b?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
        rating: 4.8,
        phoneNumber: "+91-9876543211"
      } as unknown as User;
    },
  });

  // Initialize map when component mounts and location is available
  useEffect(() => {
    if (!mapInitialized && activeRequest && latitude && longitude) {
      // Wait for DOM to be ready
      setTimeout(() => {
        const mapContainer = document.getElementById('service-map');
        if (mapContainer) {
          const map = initializeMap('service-map', latitude, longitude);
          addUserMarker(map, latitude, longitude);
          const result = addMechanicMarker(map, null, latitude, longitude);
          setMechanicLocation(result.location);
          setMapInitialized(true);
        }
      }, 500);
    }
  }, [activeRequest, latitude, longitude, mapInitialized]);

  if (isLoading) {
    return (
      <div className="mb-6 bg-white rounded-xl p-4 shadow-sm">
        <Skeleton className="h-7 w-48 mb-3" />
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    );
  }

  if (!activeRequest) {
    return null; // No active service request
  }

  const estimatedArrival = activeRequest.estimatedArrivalTime 
    ? formatRelativeTime(activeRequest.estimatedArrivalTime)
    : `${calculateETA(mechanicLocation?.distance || 3.2)} minutes`;

  return (
    <div className="mb-6 bg-white rounded-xl p-4 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary-light/10 rounded-bl-full"></div>
      <h2 className="text-lg font-semibold text-neutral-900 mb-3">Active Service</h2>
      
      <div className="border-l-4 border-secondary rounded-r-lg p-4 bg-secondary/5 mb-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <div className="text-sm text-neutral-500">Request #{activeRequest.id}</div>
            <h3 className="font-semibold text-neutral-900">{activeRequest.serviceType}</h3>
          </div>
          <Badge variant="secondary">In Progress</Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-xs text-neutral-500 mb-1">Mechanic</p>
            {mechanic ? (
              <div className="flex items-center">
                <img 
                  src={mechanic.profileImage} 
                  alt="Mechanic profile" 
                  className="h-8 w-8 rounded-full object-cover mr-2" 
                />
                <div>
                  <p className="text-sm font-medium leading-none">{mechanic.fullName}</p>
                  <div className="flex items-center mt-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-xs ml-1">4.8</span>
                  </div>
                </div>
              </div>
            ) : (
              <Skeleton className="h-8 w-full" />
            )}
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Vehicle</p>
            {vehicle ? (
              <div className="flex items-center">
                <div className="h-8 w-8 bg-neutral-100 rounded-full flex items-center justify-center mr-2">
                  <Car className="h-4 w-4 text-neutral-500" />
                </div>
                <div>
                  <p className="text-sm font-medium leading-none">{vehicle.make} {vehicle.model}</p>
                  <p className="text-xs text-neutral-500 mt-1">{vehicle.registrationNumber}</p>
                </div>
              </div>
            ) : (
              <Skeleton className="h-8 w-full" />
            )}
          </div>
        </div>

        {/* Map display showing mechanic location */}
        <div className="mb-4 bg-neutral-100 rounded-lg overflow-hidden relative" style={{height: "180px"}}>
          <div id="service-map" className="w-full h-full"></div>
          <div className="absolute bottom-0 left-0 right-0 bg-white/90 p-3">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-neutral-500">Estimated arrival</p>
                <p className="text-sm font-semibold">{estimatedArrival}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Distance</p>
                <p className="text-sm font-semibold">{mechanicLocation?.distance || 3.2} km away</p>
              </div>
              <div>
                <button 
                  type="button" 
                  className="text-primary text-sm font-medium"
                  onClick={() => window.location.href = `/services/${activeRequest.id}`}
                >
                  Track
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <Button 
            className="flex-1" 
            onClick={() => setShowChat(true)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Chat
          </Button>
          <Button 
            className="flex-1" 
            variant="success"
            onClick={() => window.open(`tel:${mechanic?.phoneNumber || '+91-9876543211'}`)}
          >
            <Phone className="h-4 w-4 mr-2" />
            Call
          </Button>
        </div>
      </div>

      {showChat && activeRequest && (
        <MechanicChat 
          serviceRequestId={activeRequest.id} 
          onClose={() => setShowChat(false)} 
          isOpen={showChat}
        />
      )}
    </div>
  );
}
