import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Vehicle } from "@shared/schema";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import Header from "@/components/layout/Header";
import VehicleCard from "@/components/vehicle/VehicleCard";
import AddVehicleForm from "@/components/vehicle/AddVehicleForm";
import { PlusCircle, Car, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Vehicles() {
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
  
  // Fetch vehicles
  const { data: vehicles, isLoading, isError } = useQuery({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json() as Promise<Vehicle[]>;
    },
  });

  return (
    <div className="flex flex-col min-h-screen">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <div className="text-2xl font-bold text-primary">
              <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow flex">
        {/* Sidebar for Larger Screens */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-grow p-4 sm:p-6 lg:px-8 pb-20 lg:pb-6">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
              <div>
                <Header title="My Vehicles" />
                <p className="text-neutral-500 mt-1">Manage your vehicles and FASTag balance</p>
              </div>
              <Button 
                onClick={() => setIsAddVehicleOpen(true)}
                className="whitespace-nowrap"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Add New Vehicle
              </Button>
            </div>

            {/* Vehicles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                // Loading skeletons
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <Skeleton className="h-32 w-full" />
                    <div className="p-4">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                      <div className="mt-4 flex justify-between">
                        <Skeleton className="h-9 w-24" />
                        <Skeleton className="h-9 w-32" />
                      </div>
                    </div>
                  </div>
                ))
              ) : isError ? (
                // Error state
                <div className="col-span-full text-center py-12 border rounded-lg bg-error/5">
                  <Info className="mx-auto h-10 w-10 text-error mb-3" />
                  <h3 className="text-xl font-semibold mb-2">Failed to load vehicles</h3>
                  <p className="text-neutral-600 mb-6">
                    We encountered an error while loading your vehicles. Please try again.
                  </p>
                  <Button 
                    variant="outline"
                    onClick={() => window.location.reload()}
                  >
                    Reload
                  </Button>
                </div>
              ) : vehicles && vehicles.length > 0 ? (
                // Render vehicle cards
                vehicles.map(vehicle => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))
              ) : (
                // Empty state
                <div className="col-span-full text-center py-12 border rounded-lg bg-neutral-50">
                  <Car className="mx-auto h-12 w-12 text-neutral-400 mb-3" />
                  <h3 className="text-xl font-semibold mb-2">No vehicles found</h3>
                  <p className="text-neutral-600 mb-6">
                    Add your vehicles to easily request services and manage FASTag balances
                  </p>
                  <Button 
                    onClick={() => setIsAddVehicleOpen(true)}
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Add Your First Vehicle
                  </Button>
                </div>
              )}

              {/* Add Vehicle Form */}
              {vehicles && vehicles.length > 0 && (
                <div 
                  onClick={() => setIsAddVehicleOpen(true)}
                  className="bg-neutral-50 rounded-xl border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center p-6 h-full min-h-[250px] cursor-pointer hover:bg-neutral-100 transition-colors"
                >
                  <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                    <PlusCircle className="h-8 w-8 text-neutral-400" />
                  </div>
                  <h3 className="font-semibold text-neutral-800 mb-2">Add a Vehicle</h3>
                  <p className="text-sm text-neutral-500 text-center mb-4">
                    Add your vehicle details for faster service requests
                  </p>
                  <Button 
                    variant="outline"
                    size="sm"
                  >
                    Add Vehicle
                  </Button>
                </div>
              )}
            </div>

            {/* Vehicle Tips */}
            <div className="mt-8 bg-primary/5 rounded-xl p-6 border border-primary/10">
              <h3 className="text-lg font-semibold mb-4">Vehicle Maintenance Tips</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex space-x-3">
                  <div className="bg-primary/10 rounded-full p-2 h-min">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Regular Service</h4>
                    <p className="text-sm text-neutral-600">
                      Service your vehicle every 5,000-10,000 km to keep it in optimal condition.
                    </p>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <div className="bg-primary/10 rounded-full p-2 h-min">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Tire Pressure</h4>
                    <p className="text-sm text-neutral-600">
                      Check tire pressure monthly and before long trips for better fuel efficiency.
                    </p>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <div className="bg-primary/10 rounded-full p-2 h-min">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Oil Changes</h4>
                    <p className="text-sm text-neutral-600">
                      Change your oil every 3-6 months depending on your driving habits.
                    </p>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <div className="bg-primary/10 rounded-full p-2 h-min">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Battery Check</h4>
                    <p className="text-sm text-neutral-600">
                      Have your battery tested every 2 years to avoid unexpected breakdowns.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Add Vehicle Modal */}
      <AddVehicleForm 
        isOpen={isAddVehicleOpen} 
        onClose={() => setIsAddVehicleOpen(false)} 
      />
    </div>
  );
}
