import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import Header from "@/components/layout/Header";
import FastagRecharge from "@/components/payment/FastagRecharge";
import { useQuery } from "@tanstack/react-query";
import { Vehicle, Payment } from "@shared/schema";
import { formatDate, formatPrice } from "@/lib/utils";
import { CreditCard, Clock, CheckCircle, AlertTriangle, Info, ArrowUpRight } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function FastagPayments() {
  const [activeTab, setActiveTab] = useState("recharge");

  // Fetch vehicles
  const { data: vehicles, isLoading: isLoadingVehicles } = useQuery({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json() as Promise<Vehicle[]>;
    },
  });

  // Fetch payment history
  const { data: payments, isLoading: isLoadingPayments } = useQuery({
    queryKey: ["/api/payments"],
    queryFn: async () => {
      const res = await fetch("/api/payments");
      if (!res.ok) throw new Error("Failed to fetch payment history");
      return res.json() as Promise<Payment[]>;
    },
  });

  // Filter for fastag recharges only
  const fastagPayments = payments 
    ? payments
        .filter(payment => payment.paymentType === "fastag_recharge")
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [];

  // Calculate total fastag balance for all vehicles
  const totalFastagBalance = vehicles 
    ? vehicles.reduce((sum, vehicle) => sum + (vehicle.fastagBalance || 0), 0)
    : 0;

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
            <div className="mb-6">
              <Header title="FASTag & Payments" />
              <p className="text-neutral-500 mt-1">Manage your FASTag recharges and view payment history</p>
            </div>

            {/* FASTag Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="bg-gradient-to-br from-primary to-primary-light text-white">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-white/80 mb-1">Total FASTag Balance</p>
                      <p className="text-3xl font-bold">
                        {isLoadingVehicles 
                          ? <Skeleton className="h-9 w-24 bg-white/20" /> 
                          : formatPrice(totalFastagBalance)
                        }
                      </p>
                    </div>
                    <div className="bg-white/20 p-2 rounded-full">
                      <CreditCard className="h-6 w-6" />
                    </div>
                  </div>
                  
                  <div className="mt-5 text-sm">
                    <p className="text-white/80">
                      {isLoadingVehicles 
                        ? <Skeleton className="h-4 w-40 bg-white/20" />
                        : `Across ${vehicles?.length || 0} vehicles`
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-neutral-500 mb-1">Last Recharge</p>
                      <p className="text-2xl font-bold">
                        {isLoadingPayments ? (
                          <Skeleton className="h-8 w-24" />
                        ) : fastagPayments.length > 0 ? (
                          formatPrice(fastagPayments[0].amount)
                        ) : (
                          "No recharges"
                        )}
                      </p>
                    </div>
                    <div className="bg-neutral-100 p-2 rounded-full">
                      <Clock className="h-6 w-6 text-neutral-500" />
                    </div>
                  </div>
                  
                  <div className="mt-5 text-sm">
                    <p className="text-neutral-500">
                      {isLoadingPayments ? (
                        <Skeleton className="h-4 w-40" />
                      ) : fastagPayments.length > 0 ? (
                        `On ${formatDate(fastagPayments[0].createdAt)}`
                      ) : (
                        "No recharge history"
                      )}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-neutral-500 mb-1">Total Recharges</p>
                      <p className="text-2xl font-bold">
                        {isLoadingPayments 
                          ? <Skeleton className="h-8 w-24" /> 
                          : fastagPayments.length
                        }
                      </p>
                    </div>
                    <div className="bg-neutral-100 p-2 rounded-full">
                      <CreditCard className="h-6 w-6 text-neutral-500" />
                    </div>
                  </div>
                  
                  <div className="mt-5 text-sm">
                    <p className="text-neutral-500">
                      {isLoadingPayments ? (
                        <Skeleton className="h-4 w-40" />
                      ) : (
                        `Total: ${formatPrice(
                          fastagPayments.reduce((sum, payment) => sum + payment.amount, 0)
                        )}`
                      )}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for Recharge and History */}
            <Tabs defaultValue="recharge" value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="recharge">Recharge FASTag</TabsTrigger>
                <TabsTrigger value="history">Payment History</TabsTrigger>
              </TabsList>
              
              <TabsContent value="recharge" className="mt-6">
                <FastagRecharge />
              </TabsContent>
              
              <TabsContent value="history" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>
                      View all your FASTag recharge transactions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoadingPayments ? (
                      <div className="space-y-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="flex justify-between items-center">
                            <div className="flex items-center space-x-4">
                              <Skeleton className="h-10 w-10 rounded-full" />
                              <div>
                                <Skeleton className="h-4 w-24 mb-2" />
                                <Skeleton className="h-3 w-32" />
                              </div>
                            </div>
                            <Skeleton className="h-6 w-20" />
                          </div>
                        ))}
                      </div>
                    ) : fastagPayments.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Transaction ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Vehicle</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fastagPayments.map((payment) => {
                            // Find the vehicle for this payment
                            const vehicle = payment.vehicleId && vehicles 
                              ? vehicles.find(v => v.id === payment.vehicleId) 
                              : null;
                            
                            return (
                              <TableRow key={payment.id}>
                                <TableCell className="font-medium">{payment.transactionId}</TableCell>
                                <TableCell>{formatDate(payment.createdAt)}</TableCell>
                                <TableCell>
                                  {vehicle 
                                    ? `${vehicle.make} ${vehicle.model} (${vehicle.registrationNumber})` 
                                    : "Unknown Vehicle"
                                  }
                                </TableCell>
                                <TableCell>{formatPrice(payment.amount)}</TableCell>
                                <TableCell>
                                  <Badge 
                                    variant={payment.status === "completed" ? "success" : "outline"}
                                    className="flex items-center space-x-1 w-fit"
                                  >
                                    {payment.status === "completed" ? (
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                    ) : payment.status === "pending" ? (
                                      <Clock className="h-3 w-3 mr-1" />
                                    ) : (
                                      <AlertTriangle className="h-3 w-3 mr-1" />
                                    )}
                                    <span className="capitalize">{payment.status}</span>
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="text-center py-12">
                        <Info className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-neutral-900 mb-1">No payment history</h3>
                        <p className="text-neutral-500 mb-6">
                          You haven't made any FASTag recharges yet.
                        </p>
                        <button 
                          onClick={() => setActiveTab("recharge")}
                          className="text-primary font-medium hover:underline flex items-center justify-center mx-auto"
                        >
                          Recharge FASTag
                          <ArrowUpRight className="h-4 w-4 ml-1" />
                        </button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* FASTag Info Card */}
            <Card className="bg-neutral-50 border">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary/10 p-2 rounded-full mt-1">
                    <Info className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-lg mb-2">About FASTag</h3>
                    <p className="text-neutral-600 mb-4">
                      FASTag is an electronic toll collection system in India, operated by the National Highway Authority of India (NHAI). 
                      It uses Radio Frequency Identification (RFID) technology to make toll payments directly from the prepaid account linked to it.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <h4 className="font-medium mb-1">Benefits</h4>
                        <ul className="list-disc pl-5 text-neutral-600 space-y-1">
                          <li>Cashless toll payments</li>
                          <li>Reduced waiting time at toll plazas</li>
                          <li>Automated payments with SMS notifications</li>
                          <li>Online recharge facility</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium mb-1">Important Notes</h4>
                        <ul className="list-disc pl-5 text-neutral-600 space-y-1">
                          <li>Keep sufficient balance to avoid penalties</li>
                          <li>FASTag is vehicle specific and cannot be transferred</li>
                          <li>Valid for 5 years from the date of issuance</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
}
