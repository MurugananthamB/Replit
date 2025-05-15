import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { getStatusColor, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Loader2, UserCheck, Car, Clock, MapPin, Calendar } from "lucide-react";

// Type definition for service request
interface ServiceRequest {
  id: number;
  userId: number;
  mechanicId?: number;
  vehicleId: number;
  serviceType: string;
  description?: string;
  status: string;
  location: string;
  latitude: number;
  longitude: number;
  eta?: number;
  price?: number;
  customerName: string;
  vehicleModel: string;
  vehicleRegistration: string;
  createdAt: string;
  completedAt?: string;
}

// Type definition for mechanic profile
interface MechanicProfile {
  id: number;
  userId: number;
  name: string;
  specialization: string;
  isAvailable: boolean;
  latitude: number;
  longitude: number;
  rating: number;
  createdAt: string;
}

export default function MechanicDashboard() {
  const { user } = useAuth();

  // Fetch mechanic profile
  const { data: mechanic, isLoading: loadingMechanic } = useQuery<MechanicProfile>({
    queryKey: ['/api/mechanics/profile'],
    enabled: !!user && user.role === 'mechanic'
  });

  // Fetch service requests assigned to this mechanic
  const { data: serviceRequests = [] as ServiceRequest[], isLoading: loadingRequests } = useQuery<ServiceRequest[]>({
    queryKey: ['/api/mechanics/service-requests'],
    enabled: !!user && user.role === 'mechanic'
  });

  if (loadingMechanic || loadingRequests) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Mechanic Dashboard</h1>
        <p className="text-muted-foreground">Manage your service requests and availability</p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Active Requests</CardTitle>
            <CardDescription>Current service requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {serviceRequests.filter((sr: any) => ['accepted', 'in_progress'].includes(sr.status)).length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Pending Requests</CardTitle>
            <CardDescription>Awaiting your acceptance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {serviceRequests.filter((sr: any) => sr.status === 'pending').length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Completed Services</CardTitle>
            <CardDescription>Successfully completed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {serviceRequests.filter((sr: any) => sr.status === 'completed').length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active" className="mt-8">
        <TabsList className="mb-4">
          <TabsTrigger value="active">Active Requests</TabsTrigger>
          <TabsTrigger value="pending">Pending Requests</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active">
          <div className="grid gap-4">
            {serviceRequests.filter((sr: any) => ['accepted', 'in_progress'].includes(sr.status)).length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  <p>No active service requests at the moment.</p>
                </CardContent>
              </Card>
            ) : (
              serviceRequests.filter((sr: any) => ['accepted', 'in_progress'].includes(sr.status)).map((request: any) => (
                <Card key={request.id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{request.serviceType}</h3>
                        <div className="flex items-center text-sm text-muted-foreground gap-2 mt-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(request.createdAt)}</span>
                        </div>
                      </div>
                      <Badge className={getStatusColor(request.status).bg}>{request.status}</Badge>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                        <span>Customer: {request.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-muted-foreground" />
                        <span>{request.vehicleModel} ({request.vehicleRegistration})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>ETA: {request.eta || 'N/A'} minutes</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{request.location}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 space-x-2">
                      <Link href={`/services/${request.id}`}>
                        <Button>View Details</Button>
                      </Link>
                      {request.status === 'accepted' && (
                        <Button variant="secondary">Start Service</Button>
                      )}
                      {request.status === 'in_progress' && (
                        <Button variant="secondary">Complete Service</Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="pending">
          <div className="grid gap-4">
            {serviceRequests.filter((sr: any) => sr.status === 'pending').length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  <p>No pending service requests at the moment.</p>
                </CardContent>
              </Card>
            ) : (
              serviceRequests.filter((sr: any) => sr.status === 'pending').map((request: any) => (
                <Card key={request.id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{request.serviceType}</h3>
                        <div className="flex items-center text-sm text-muted-foreground gap-2 mt-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(request.createdAt)}</span>
                        </div>
                      </div>
                      <Badge className={getStatusColor('pending').bg}>Pending</Badge>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                        <span>Customer: {request.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-muted-foreground" />
                        <span>{request.vehicleModel} ({request.vehicleRegistration})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{request.location}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 space-x-2">
                      <Link href={`/services/${request.id}`}>
                        <Button>View Details</Button>
                      </Link>
                      <Button variant="secondary">Accept Request</Button>
                      <Button variant="outline">Decline</Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="grid gap-4">
            {serviceRequests.filter((sr: any) => sr.status === 'completed').length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  <p>No completed service requests found.</p>
                </CardContent>
              </Card>
            ) : (
              serviceRequests.filter((sr: any) => sr.status === 'completed').map((request: any) => (
                <Card key={request.id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{request.serviceType}</h3>
                        <div className="flex items-center text-sm text-muted-foreground gap-2 mt-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(request.createdAt)}</span>
                        </div>
                      </div>
                      <Badge className={getStatusColor('completed').bg}>Completed</Badge>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                        <span>Customer: {request.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-muted-foreground" />
                        <span>{request.vehicleModel} ({request.vehicleRegistration})</span>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <Link href={`/services/${request.id}`}>
                        <Button>View Service Details</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}