import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Vehicle } from "@shared/schema";
import VehicleCard from "@/components/vehicle/VehicleCard";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusCircle } from "lucide-react";
import AddVehicleForm from "@/components/vehicle/AddVehicleForm";

export default function VehiclesSection() {
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json() as Promise<Vehicle[]>;
    },
  });

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-neutral-900">Your Vehicles</h2>
        <button 
          onClick={() => setIsAddVehicleOpen(true)}
          className="text-sm text-primary font-medium hover:text-primary-dark"
        >
          Add New
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <Skeleton className="h-32 w-full" />
              <div className="p-4">
                <Skeleton className="h-6 w-32 mb-2" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            </div>
          ))
        ) : (
          <>
            {/* Vehicle Cards */}
            {vehicles?.map((vehicle) => (
              <VehicleCard 
                key={vehicle.id} 
                vehicle={vehicle} 
              />
            ))}
            
            {/* Add New Vehicle Card */}
            <div 
              onClick={() => setIsAddVehicleOpen(true)}
              className="bg-neutral-50 rounded-xl border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center p-6 h-full cursor-pointer hover:bg-neutral-100 transition-colors"
            >
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                <PlusCircle className="h-8 w-8 text-neutral-400" />
              </div>
              <h3 className="font-semibold text-neutral-800 mb-2">Add a Vehicle</h3>
              <p className="text-sm text-neutral-500 text-center mb-4">Add your vehicle details for faster service requests</p>
              <button 
                type="button" 
                className="px-4 py-2 bg-white border border-neutral-200 rounded-md text-sm font-medium text-neutral-800 hover:bg-neutral-50"
              >
                Add Vehicle
              </button>
            </div>
          </>
        )}
      </div>

      <AddVehicleForm 
        isOpen={isAddVehicleOpen} 
        onClose={() => setIsAddVehicleOpen(false)} 
      />
    </div>
  );
}
