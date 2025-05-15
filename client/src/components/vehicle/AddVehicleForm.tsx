import { useState } from "react";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Vehicle, insertVehicleSchema } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface AddVehicleFormProps {
  isOpen: boolean;
  onClose: () => void;
  vehicleToEdit?: Vehicle;
}

// Validate the form data
const vehicleFormSchema = insertVehicleSchema.pick({
  make: true,
  model: true,
  year: true,
  registrationNumber: true,
  color: true,
  fuelType: true,
  vehicleImage: true,
}).extend({
  year: z.coerce.number().min(1990, "Year must be 1990 or later").max(new Date().getFullYear() + 1, "Year cannot be in the future"),
});

type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

export default function AddVehicleForm({ isOpen, onClose, vehicleToEdit }: AddVehicleFormProps) {
  const [selectedFuelType, setSelectedFuelType] = useState(vehicleToEdit?.fuelType || "");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEditing = !!vehicleToEdit;

  // Initialize the form
  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: vehicleToEdit ? {
      make: vehicleToEdit.make,
      model: vehicleToEdit.model,
      year: vehicleToEdit.year,
      registrationNumber: vehicleToEdit.registrationNumber,
      color: vehicleToEdit.color || "",
      fuelType: vehicleToEdit.fuelType || "",
      vehicleImage: vehicleToEdit.vehicleImage || "",
    } : {
      make: "",
      model: "",
      year: new Date().getFullYear(),
      registrationNumber: "",
      color: "",
      fuelType: "",
      vehicleImage: "",
    },
  });

  // Create vehicle mutation
  const createVehicle = useMutation({
    mutationFn: async (data: VehicleFormValues) => {
      const response = await apiRequest("POST", "/api/vehicles", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Vehicle added",
        description: "Your vehicle has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to add vehicle",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update vehicle mutation
  const updateVehicle = useMutation({
    mutationFn: async (data: VehicleFormValues) => {
      const response = await apiRequest("PUT", `/api/vehicles/${vehicleToEdit?.id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Vehicle updated",
        description: "Your vehicle has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to update vehicle",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  function onSubmit(data: VehicleFormValues) {
    if (isEditing) {
      updateVehicle.mutate(data);
    } else {
      createVehicle.mutate(data);
    }
  }

  const carMakes = [
    "Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Honda", "Toyota", "Ford", "Volkswagen", 
    "Renault", "Kia", "MG", "Skoda", "Mercedes-Benz", "BMW", "Audi", "Jeep", "Nissan", "Other"
  ];

  const fuelTypes = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid", "LPG"];
  
  const colors = ["White", "Black", "Silver", "Grey", "Blue", "Red", "Green", "Yellow", "Brown", "Orange", "Purple", "Gold", "Other"];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-neutral-900">
            {isEditing ? "Edit Vehicle" : "Add New Vehicle"}
          </DialogTitle>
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
              name="make"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand/Make</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {carMakes.map((make) => (
                        <SelectItem key={make} value={make}>{make}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Model</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Civic, Swift, i20" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year</FormLabel>
                    <FormControl>
                      <Input type="number" min="1990" max={new Date().getFullYear() + 1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select color" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {colors.map((color) => (
                          <SelectItem key={color} value={color}>{color}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="registrationNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Registration Number</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. KA-01-AB-1234" 
                      {...field} 
                      disabled={isEditing} 
                      className={isEditing ? "bg-neutral-100" : ""}
                    />
                  </FormControl>
                  {isEditing && (
                    <p className="text-xs text-neutral-500">Registration number cannot be changed</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fuelType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fuel Type</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedFuelType(value);
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select fuel type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {fuelTypes.map((fuel) => (
                        <SelectItem key={fuel} value={fuel}>{fuel}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vehicleImage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vehicle Image URL (optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter image URL" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={createVehicle.isPending || updateVehicle.isPending}
            >
              {createVehicle.isPending || updateVehicle.isPending
                ? "Saving..."
                : isEditing 
                  ? "Update Vehicle" 
                  : "Add Vehicle"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
