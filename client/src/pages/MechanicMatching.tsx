import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation, useParams } from 'wouter';
import MechanicMatchingCard from '@/components/MechanicMatchingCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Loader2, RefreshCw, AlertTriangle, Check, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type MechanicMatch = {
  mechanicId: number;
  fullName: string;
  specialization: string;
  experience: number;
  rating: number | null;
  distance: number;
  eta: number;
  score: number;
  scoreBreakdown: {
    distance: number;
    rating: number;
    specialization: number;
    experience: number;
    responseTime: number;
  }
};

type MatchingResponse = {
  serviceRequestId: number;
  matches: MechanicMatch[];
};

type AutoMatchResponse = {
  serviceRequestId: number;
  matched: boolean;
  alreadyAssigned?: boolean;
  mechanic?: {
    id: number;
    name: string;
    specialization: string;
    experience: number;
    rating: number | null;
  };
  estimatedArrivalTime?: string;
  message?: string;
};

const MechanicMatching: React.FC = () => {
  const [, setLocation] = useLocation();
  const params = useParams<{ serviceRequestId: string }>();
  const serviceRequestId = parseInt(params.serviceRequestId, 10);
  const { toast } = useToast();
  const [selectedMechanicId, setSelectedMechanicId] = useState<number | null>(null);

  // Query service request details
  const { data: serviceRequest, isLoading: isLoadingServiceRequest } = useQuery({
    queryKey: ['/api/service-requests', serviceRequestId],
    queryFn: () => apiRequest(`/api/service-requests/${serviceRequestId}`),
    enabled: !isNaN(serviceRequestId),
  });

  // Query matching mechanics
  const { 
    data: matchingData,
    isLoading: isLoadingMatches,
    isError: isMatchingError,
    refetch: refetchMatches,
  } = useQuery<MatchingResponse>({
    queryKey: ['/api/mechanic-matching/match', serviceRequestId],
    queryFn: () => 
      apiRequest('/api/mechanic-matching/match', {
        method: 'POST',
        body: JSON.stringify({ 
          serviceRequestId,
          autoAssign: false
        }),
      }),
    enabled: !isNaN(serviceRequestId),
  });

  // Auto-match mechanic mutation
  const autoMatchMutation = useMutation({
    mutationFn: () => 
      apiRequest(`/api/mechanic-matching/auto-match/${serviceRequestId}`, {
        method: 'POST'
      }),
    onSuccess: (data: AutoMatchResponse) => {
      if (data.matched) {
        toast({
          title: data.alreadyAssigned 
            ? "Mechanic already assigned" 
            : "Mechanic automatically matched!",
          description: data.alreadyAssigned
            ? `This request is already assigned to ${data.mechanic?.name}`
            : `${data.mechanic?.name} has been assigned to your request.`,
          variant: "default",
        });
        
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ['/api/service-requests', serviceRequestId] });
        queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
        
        // If a mechanic was matched, select them
        if (data.mechanic?.id) {
          setSelectedMechanicId(data.mechanic.id);
        }
      } else {
        toast({
          title: "No suitable mechanics found",
          description: data.message || "Please try again later or select a mechanic manually.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Auto-matching failed",
        description: "There was a problem assigning a mechanic. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Manual mechanic selection mutation
  const selectMechanicMutation = useMutation({
    mutationFn: (mechanicId: number) => 
      apiRequest(`/api/service-requests/${serviceRequestId}`, {
        method: 'PATCH',
        body: JSON.stringify({ 
          mechanicId,
          status: "accepted"
        }),
      }),
    onSuccess: () => {
      toast({
        title: "Mechanic selected!",
        description: "The mechanic has been assigned to your service request.",
        variant: "default",
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests', serviceRequestId] });
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      
      // Redirect to service details page
      setLocation(`/service-details/${serviceRequestId}`);
    },
    onError: (error) => {
      toast({
        title: "Selection failed",
        description: "There was a problem assigning the mechanic. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Set initially selected mechanic if one is already assigned
  useEffect(() => {
    if (serviceRequest?.mechanicId) {
      setSelectedMechanicId(serviceRequest.mechanicId);
    }
  }, [serviceRequest]);

  const handleSelectMechanic = (mechanicId: number) => {
    setSelectedMechanicId(mechanicId);
    selectMechanicMutation.mutate(mechanicId);
  };

  const handleAutoMatch = () => {
    autoMatchMutation.mutate();
  };

  const handleBack = () => {
    setLocation(`/service-details/${serviceRequestId}`);
  };

  const handleCall = (mechanicId: number) => {
    toast({
      title: "Calling mechanic",
      description: "This feature is coming soon.",
      variant: "default",
    });
  };

  const handleMessage = (mechanicId: number) => {
    setLocation(`/chat/${serviceRequestId}`);
  };

  if (isLoadingServiceRequest || isLoadingMatches) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-lg font-medium">Finding the best mechanics for your service request...</p>
        <p className="text-muted-foreground mt-2">We're searching for mechanics based on proximity, ratings, and expertise.</p>
      </div>
    );
  }

  if (isMatchingError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-4">
        <AlertTriangle className="h-8 w-8 text-destructive mb-4" />
        <p className="text-lg font-medium">Failed to find matching mechanics</p>
        <p className="text-muted-foreground mt-2 mb-4">There was an error while searching for mechanics.</p>
        
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Service Details
          </Button>
          
          <Button onClick={() => refetchMatches()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry Matching
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center mb-6">
        <Button variant="ghost" onClick={handleBack} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Mechanic Matching</h1>
          <p className="text-muted-foreground">
            Service Request #{serviceRequestId} - {serviceRequest?.serviceType || 'General Service'}
          </p>
        </div>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Request Details</CardTitle>
          <CardDescription>
            Information about your service request
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium mb-1">Service Type</p>
              <p className="text-muted-foreground text-sm">{serviceRequest?.serviceType || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Vehicle</p>
              <p className="text-muted-foreground text-sm">
                {serviceRequest?.vehicle 
                  ? `${serviceRequest.vehicle.make} ${serviceRequest.vehicle.model} (${serviceRequest.vehicle.year})`
                  : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Status</p>
              <Badge variant={serviceRequest?.mechanicId ? "success" : "default"}>
                {serviceRequest?.status || 'Pending'}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium mb-1">Current Location</p>
              <p className="text-muted-foreground text-sm">
                {serviceRequest?.location?.address || 'Location data unavailable'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Match Results */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Available Mechanics</h2>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetchMatches()}
            disabled={autoMatchMutation.isPending}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button 
            size="sm"
            onClick={handleAutoMatch} 
            disabled={autoMatchMutation.isPending || !!serviceRequest?.mechanicId}
          >
            {autoMatchMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Matching...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Auto-Match Best Mechanic
              </>
            )}
          </Button>
        </div>
      </div>

      {matchingData?.matches.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="flex flex-col items-center">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">No mechanics available</h3>
            <p className="text-muted-foreground mb-4">
              There are no mechanics available in your area at the moment. 
              Please try again later or contact customer support.
            </p>
            <Button onClick={() => refetchMatches()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        </Card>
      ) : (
        <Tabs defaultValue="all">
          <TabsList className="mb-4">
            <TabsTrigger value="all">All Mechanics ({matchingData?.matches.length})</TabsTrigger>
            <TabsTrigger value="top">Top Matches (3)</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-0">
            <div className="grid grid-cols-1 gap-6">
              {matchingData?.matches.map((mechanic) => (
                <MechanicMatchingCard
                  key={mechanic.mechanicId}
                  mechanic={mechanic}
                  isSelected={selectedMechanicId === mechanic.mechanicId}
                  onSelect={() => handleSelectMechanic(mechanic.mechanicId)}
                  onCall={() => handleCall(mechanic.mechanicId)}
                  onMessage={() => handleMessage(mechanic.mechanicId)}
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="top" className="mt-0">
            <div className="grid grid-cols-1 gap-6">
              {matchingData?.matches.slice(0, 3).map((mechanic) => (
                <MechanicMatchingCard
                  key={mechanic.mechanicId}
                  mechanic={mechanic}
                  isSelected={selectedMechanicId === mechanic.mechanicId}
                  onSelect={() => handleSelectMechanic(mechanic.mechanicId)}
                  onCall={() => handleCall(mechanic.mechanicId)}
                  onMessage={() => handleMessage(mechanic.mechanicId)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default MechanicMatching;