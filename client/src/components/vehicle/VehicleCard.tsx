import { useState } from "react";
import { Car, Pencil, Trash2 } from "lucide-react";
import { Vehicle } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatPrice, getVehicleImage } from "@/lib/utils";
import RequestServiceModal from "@/components/service/RequestServiceModal";
import AddVehicleForm from "./AddVehicleForm";

interface VehicleCardProps {
  vehicle: Vehicle;
}

export default function VehicleCard({ vehicle }: VehicleCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Delete vehicle mutation
  const deleteVehicle = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/vehicles/${vehicle.id}`, undefined);
    },
    onSuccess: () => {
      toast({
        title: "Vehicle deleted",
        description: "Your vehicle has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete vehicle: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleDelete = () => {
    deleteVehicle.mutate();
    setIsDeleteDialogOpen(false);
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Vehicle image */}
        <div className="h-32 bg-neutral-100 overflow-hidden">
          <img 
            src={vehicle.vehicleImage || getVehicleImage(vehicle.model)} 
            alt={`${vehicle.make} ${vehicle.model}`} 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-4">
          <div className="flex justify-between mb-2">
            <h3 className="font-semibold">{vehicle.make} {vehicle.model}</h3>
            <Badge variant="success">Active</Badge>
          </div>
          <div className="space-y-1 text-sm text-neutral-600">
            <div className="flex justify-between">
              <span>Registration</span>
              <span className="font-medium">{vehicle.registrationNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Last Service</span>
              <span className="font-medium">
                {vehicle.lastServiceDate 
                  ? formatDate(vehicle.lastServiceDate) 
                  : "Not available"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>FASTag Balance</span>
              <span className="font-medium">{formatPrice(vehicle.fastagBalance || 0)}</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between">
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="text-primary border-primary hover:bg-primary-light/10"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Pencil className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-error border-error hover:bg-error/10"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </div>
            <Button 
              size="sm" 
              onClick={() => setIsRequestModalOpen(true)}
            >
              <Car className="h-4 w-4 mr-1" />
              Request Service
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete your {vehicle.make} {vehicle.model} ({vehicle.registrationNumber}) from your account.
              You won't be able to see your service history for this vehicle anymore.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-error text-white hover:bg-error/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Vehicle Modal */}
      <AddVehicleForm
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        vehicleToEdit={vehicle}
      />

      {/* Request Service Modal */}
      <RequestServiceModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />
    </>
  );
}
