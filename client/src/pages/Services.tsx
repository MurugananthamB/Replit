import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ServiceRequest } from "@shared/schema";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import Header from "@/components/layout/Header";
import { PlusCircle, Info, AlertCircle, X, Filter } from "lucide-react";
import RequestServiceModal from "@/components/service/RequestServiceModal";
import ServiceStatus from "@/components/service/ServiceStatus";
import { formatDate, formatRelativeTime, getVehicleImage } from "@/lib/utils";
import { Link } from "wouter";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Services() {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [vehicleFilter, setVehicleFilter] = useState<string | null>(null);

  // Check if emergency parameter is present in URL
  const isEmergency = new URLSearchParams(window.location.search).get("emergency") === "true";
  
  // If emergency is true, open the request modal with emergency set
  useState(() => {
    if (isEmergency) {
      setIsRequestModalOpen(true);
    }
  });

  // Fetch service requests
  const { data: serviceRequests, isLoading } = useQuery({
    queryKey: ["/api/service-requests"],
    queryFn: async () => {
      const res = await fetch("/api/service-requests");
      if (!res.ok) throw new Error("Failed to fetch service requests");
      return res.json() as Promise<ServiceRequest[]>;
    },
  });

  // Fetch vehicles for the filter
  const { data: vehicles } = useQuery({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json();
    },
  });

  // Filter requests based on tab and vehicle
  const filteredRequests = serviceRequests ? serviceRequests.filter(request => {
    // Filter by tab (status)
    if (activeTab !== "all" && request.status !== activeTab) {
      return false;
    }
    
    // Filter by vehicle
    if (vehicleFilter && request.vehicleId.toString() !== vehicleFilter) {
      return false;
    }
    
    return true;
  }) : [];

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
                <Header title="My Services" />
              </div>
              <Button 
                onClick={() => setIsRequestModalOpen(true)}
                className="whitespace-nowrap"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                New Request
              </Button>
            </div>

            {/* Emergency Banner - shown only if requested */}
            {isEmergency && (
              <div className="bg-error/10 border border-error/20 rounded-lg p-4 mb-6 relative">
                <button
                  onClick={() => window.history.pushState({}, "", "/services")}
                  className="absolute right-3 top-3 text-error/60 hover:text-error"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-error mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-error mb-1">Emergency Service</h3>
                    <p className="text-neutral-700 text-sm">
                      Emergency services are prioritized and a mechanic will be dispatched as soon as possible.
                      Please provide detailed information about your emergency.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Filters */}
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <Tabs 
                  defaultValue="all" 
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="w-full sm:w-auto"
                >
                  <TabsList className="grid grid-cols-4 sm:grid-cols-5 w-full sm:w-auto">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="in_progress">Active</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="cancelled" className="hidden sm:block">Cancelled</TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="flex w-full sm:w-auto items-center space-x-2">
                  <Filter className="h-4 w-4 text-neutral-500" />
                  <Select
                    value={vehicleFilter || ""}
                    onValueChange={(value) => setVehicleFilter(value === "" ? null : value)}
                  >
                    <SelectTrigger className="w-full sm:w-[200px]">
                      <SelectValue placeholder="Filter by vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All vehicles</SelectItem>
                      {vehicles?.map((vehicle: any) => (
                        <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                          {vehicle.make} {vehicle.model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Service Request List */}
            <div className="space-y-4">
              {isLoading ? (
                // Loading state
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="p-6">
                        <div className="flex justify-between mb-4">
                          <Skeleton className="h-6 w-32" />
                          <Skeleton className="h-6 w-24" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="col-span-2">
                            <Skeleton className="h-4 w-full mb-2" />
                            <Skeleton className="h-4 w-3/4" />
                          </div>
                          <div className="flex md:justify-end">
                            <Skeleton className="h-10 w-28" />
                          </div>
                        </div>
                      </div>
                      <Separator />
                      <div className="p-4 bg-neutral-50">
                        <div className="flex justify-between items-center">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : filteredRequests.length > 0 ? (
                // Service requests
                filteredRequests.map((request) => (
                  <Card key={request.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="p-6">
                        <div className="flex justify-between mb-4">
                          <h3 className="font-semibold text-lg">{request.serviceType}</h3>
                          <ServiceStatus serviceId={request.id} simplified />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="col-span-2">
                            <p className="text-neutral-600 mb-2">{request.description}</p>
                            <div className="text-sm text-neutral-500">
                              <span>Request #{request.id} • </span>
                              <span>{formatDate(request.createdAt)}</span>
                              {request.mechanicId && (
                                <Badge variant="outline" className="ml-2">Mechanic Assigned</Badge>
                              )}
                              {request.isEmergency && (
                                <Badge variant="destructive" className="ml-2">Emergency</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex md:justify-end">
                            <Link href={`/services/${request.id}`}>
                              <Button variant="outline">View Details</Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                      <Separator />
                      <div className="p-4 bg-neutral-50">
                        <div className="flex justify-between items-center">
                          <div className="text-sm">
                            <span className="text-neutral-500">Vehicle ID: </span>
                            <span className="font-medium">{request.vehicleId}</span>
                          </div>
                          <div className="text-sm">
                            <span className="text-neutral-500">Last update: </span>
                            <span className="font-medium">{formatRelativeTime(request.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                // No results
                <div className="text-center py-12 border rounded-lg bg-neutral-50">
                  <Info className="mx-auto h-10 w-10 text-neutral-400 mb-3" />
                  <h3 className="text-xl font-semibold mb-2">No service requests found</h3>
                  <p className="text-neutral-600 mb-6">
                    {activeTab !== "all" 
                      ? `You don't have any ${activeTab.replace('_', ' ')} service requests` 
                      : "You haven't created any service requests yet"}
                  </p>
                  <Button 
                    onClick={() => setIsRequestModalOpen(true)}
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Create Service Request
                  </Button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Request Service Modal */}
      <RequestServiceModal 
        isOpen={isRequestModalOpen} 
        onClose={() => setIsRequestModalOpen(false)} 
      />
    </div>
  );
}
