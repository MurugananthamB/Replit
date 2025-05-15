import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Vehicle } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { CreditCard, Check } from "lucide-react";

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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

// Form validation schema
const rechargeSchema = z.object({
  vehicleId: z.string().min(1, "Please select a vehicle"),
  amount: z.coerce.number().min(100, "Minimum recharge amount is ₹100").max(10000, "Maximum recharge amount is ₹10,000"),
  paymentMethod: z.string().min(1, "Please select a payment method"),
});

type RechargeFormValues = z.infer<typeof rechargeSchema>;

export default function FastagRecharge() {
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [rechargeSuccess, setRechargeSuccess] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user vehicles
  const { data: vehicles, isLoading: isLoadingVehicles } = useQuery({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json() as Promise<Vehicle[]>;
    },
  });

  // Initialize the form
  const form = useForm<RechargeFormValues>({
    resolver: zodResolver(rechargeSchema),
    defaultValues: {
      vehicleId: "",
      amount: 500,
      paymentMethod: "credit_card",
    },
  });

  // Recharge FASTag mutation
  const rechargeFastag = useMutation({
    mutationFn: async (data: RechargeFormValues) => {
      const response = await apiRequest("POST", "/api/fastag/recharge", {
        vehicleId: parseInt(data.vehicleId),
        amount: data.amount,
        paymentMethod: data.paymentMethod,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Recharge successful",
        description: `Your FASTag has been recharged with ${formatPrice(data.payment.amount)}. New balance: ${formatPrice(data.vehicle.fastagBalance)}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      setRechargeSuccess(true);
      
      // Reset form after a few seconds
      setTimeout(() => {
        setRechargeSuccess(false);
        form.reset();
      }, 5000);
    },
    onError: (error) => {
      toast({
        title: "Recharge failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  function onSubmit(data: RechargeFormValues) {
    rechargeFastag.mutate(data);
  }

  // Handle vehicle selection
  const handleVehicleChange = (vehicleId: string) => {
    if (vehicles) {
      const selectedVeh = vehicles.find(v => v.id.toString() === vehicleId);
      setSelectedVehicle(selectedVeh || null);
    }
  };

  // Quick amount options
  const quickAmounts = [200, 500, 1000, 2000];

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>FASTag Recharge</CardTitle>
        <CardDescription>
          Recharge your vehicle's FASTag for seamless toll payments
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rechargeSuccess ? (
          <div className="bg-success/10 text-success p-6 rounded-lg text-center">
            <div className="mx-auto w-12 h-12 bg-success rounded-full flex items-center justify-center mb-3">
              <Check className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-bold mb-2">Recharge Successful!</h3>
            <p>Your FASTag has been recharged successfully.</p>
            <p className="mt-2">
              {selectedVehicle && (
                <span>
                  New balance for {selectedVehicle.make} {selectedVehicle.model}: {formatPrice(selectedVehicle.fastagBalance || 0)}
                </span>
              )}
            </p>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="vehicleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Vehicle</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        handleVehicleChange(value);
                      }}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a vehicle" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isLoadingVehicles ? (
                          <div className="px-2 py-4">
                            <Skeleton className="h-5 w-full" />
                          </div>
                        ) : vehicles && vehicles.length > 0 ? (
                          vehicles.map((vehicle) => (
                            <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                              {vehicle.make} {vehicle.model} ({vehicle.registrationNumber}) - Balance: {formatPrice(vehicle.fastagBalance || 0)}
                            </SelectItem>
                          ))
                        ) : (
                          <div className="px-2 py-4 text-center text-neutral-500">
                            No vehicles found
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedVehicle && (
                <div className="bg-neutral-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center mr-3">
                      <CreditCard className="h-5 w-5 text-neutral-600" />
                    </div>
                    <div>
                      <p className="font-medium">{selectedVehicle.make} {selectedVehicle.model}</p>
                      <p className="text-sm text-neutral-500">{selectedVehicle.registrationNumber}</p>
                    </div>
                    <div className="ml-auto">
                      <p className="text-sm text-neutral-500">Current Balance</p>
                      <p className="font-bold text-lg">{formatPrice(selectedVehicle.fastagBalance || 0)}</p>
                    </div>
                  </div>
                </div>
              )}

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recharge Amount</FormLabel>
                    <div className="space-y-3">
                      <FormControl>
                        <Input
                          type="number"
                          min="100"
                          max="10000"
                          step="100"
                          placeholder="Enter amount"
                          {...field}
                        />
                      </FormControl>
                      <div className="flex flex-wrap gap-2">
                        {quickAmounts.map((amount) => (
                          <Button
                            key={amount}
                            type="button"
                            variant="outline"
                            className={field.value === amount ? "border-primary text-primary" : ""}
                            onClick={() => field.onChange(amount)}
                          >
                            {formatPrice(amount)}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Payment Method</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <div className="flex items-center space-x-2 border rounded-md p-3">
                          <RadioGroupItem value="credit_card" id="credit_card" />
                          <Label htmlFor="credit_card" className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                            Credit/Debit Card
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 border rounded-md p-3">
                          <RadioGroupItem value="upi" id="upi" />
                          <Label htmlFor="upi" className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                            UPI
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2 border rounded-md p-3">
                          <RadioGroupItem value="netbanking" id="netbanking" />
                          <Label htmlFor="netbanking" className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            Net Banking
                          </Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={rechargeFastag.isPending}
              >
                {rechargeFastag.isPending
                  ? "Processing..."
                  : `Pay ${formatPrice(form.watch("amount") || 0)}`}
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-start border-t pt-4">
        <p className="text-sm text-neutral-600">
          <span className="font-medium">Benefits:</span> 5% cashback on recharges above ₹1,000
        </p>
        <p className="text-xs text-neutral-500 mt-1">
          * Recharge amount should be between ₹100 and ₹10,000
        </p>
      </CardFooter>
    </Card>
  );
}
