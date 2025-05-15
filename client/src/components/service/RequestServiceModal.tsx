import { useState, useEffect } from "react";
import { X, MapPin } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { insertServiceRequestSchema } from "@shared/schema";
import { useLocation } from "@/hooks/useLocation";
import { useToast } from "@/hooks/use-toast";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface RequestServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Extend the insert schema with client-side validation
const serviceRequestSchema = insertServiceRequestSchema.extend({
  vehicleId: z.number().min(1, "Please select a vehicle"),
  serviceType: z.string().min(1, "Please select a service type"),
  description: z.string().min(10, "Please provide a description of at least 10 characters"),
  requestedDateTime: z.date(),
  isEmergency: z.boolean().default(false),
});

type ServiceRequestFormValues = z.infer<typeof serviceRequestSchema>;

export default function RequestServiceModal({ isOpen, onClose }: RequestServiceModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { latitude, longitude, address, requestLocation } = useLocation();
  const [mapUrl, setMapUrl] = useState("");

  // Fetch user vehicles
  const { data: vehicles, isLoading: isLoadingVehicles } = useQuery({
    queryKey: ["/api/vehicles"],
    enabled: isOpen,
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return await res.json();
    },
  });

  // Create service request mutation
  const createServiceRequest = useMutation({
    mutationFn: async (data: ServiceRequestFormValues) => {
      const response = await apiRequest("POST", "/api/service-requests", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Service request created",
        description: "Your service request has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to create service request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Set up form with react-hook-form
  const form = useForm<ServiceRequestFormValues>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      vehicleId: undefined,
      serviceType: "",
      description: "",
      location: { latitude: latitude || 0, longitude: longitude || 0, address: address || "" },
      isEmergency: false,
      requestedDateTime: new Date(),
    },
  });

  // Update location when it changes
  useEffect(() => {
    if (latitude && longitude) {
      form.setValue("location", {
        latitude,
        longitude,
        address: address || "Current Location",
      });

      // Set map preview URL
      setMapUrl(`https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=15&size=600x300&maptype=roadmap&markers=color:red%7C${latitude},${longitude}&key=YOUR_API_KEY`);
    }
  }, [latitude, longitude, address, form]);

  function onSubmit(data: ServiceRequestFormValues) {
    createServiceRequest.mutate(data);
  }

  const serviceTypes = [
    "Regular Maintenance",
    "Emergency Repair",
    "Battery Service",
    "Tire Service",
    "Engine Issues",
    "AC Service",
    "Brake Problems",
    "Oil Change",
    "Other",
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-neutral-900">Request Service</DialogTitle>
          <button 
            onClick={onClose} 
            className="absolute right-4 top-4 text-neutral-400 hover:text-neutral-500"
          >
            <X className="h-6 w-6" />
          </button>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="vehicleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Vehicle</FormLabel>
                  <Select 
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a vehicle" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {isLoadingVehicles ? (
                        <SelectItem value="loading" disabled>Loading vehicles...</SelectItem>
                      ) : vehicles?.length ? (
                        vehicles.map((vehicle: any) => (
                          <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                            {vehicle.make} {vehicle.model} ({vehicle.registrationNumber})
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>No vehicles found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="serviceType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Type</FormLabel>
                  <Select 
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {serviceTypes.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the issue or service needed"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <div className="flex rounded-md shadow-sm">
                    <FormControl>
                      <Input
                        value={field.value?.address || ""}
                        onChange={(e) => {
                          field.onChange({
                            ...field.value,
                            address: e.target.value,
                          });
                        }}
                        placeholder="Your current location"
                        className="rounded-r-none"
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-l-none border-l-0"
                      onClick={requestLocation}
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="requestedDateTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                        onChange={(e) => {
                          field.onChange(new Date(e.target.value));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormItem>
                <FormLabel>Preferred Time</FormLabel>
                <Select defaultValue="asap">
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asap">As soon as possible</SelectItem>
                    <SelectItem value="morning">Morning (8 AM - 12 PM)</SelectItem>
                    <SelectItem value="afternoon">Afternoon (12 PM - 4 PM)</SelectItem>
                    <SelectItem value="evening">Evening (4 PM - 8 PM)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            </div>

            <FormField
              control={form.control}
              name="isEmergency"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-medium">
                      This is an emergency
                    </FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Emergency requests are prioritized and may have additional charges.
                    </p>
                  </div>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={createServiceRequest.isPending}
            >
              {createServiceRequest.isPending ? "Submitting..." : "Submit Request"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
