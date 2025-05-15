import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Car, 
  User, 
  MapPin, 
  Calendar,
  ClipboardList, 
  CreditCard, 
  MessageSquare,
  Loader2,
  CheckCircle,
  XCircle
} from "lucide-react";
import { formatDate, formatPrice, getStatusColor } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { useState } from "react";

// Type definitions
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
  mechanicName?: string;
  vehicleModel: string;
  vehicleRegistration: string;
  createdAt: string;
  completionDate?: string;
  isReviewed?: boolean;
}

interface ServiceItem {
  id: number;
  serviceRequestId: number;
  name: string;
  description?: string;
  price: number;
  createdAt: string;
}

interface Payment {
  id: number;
  serviceRequestId: number;
  userId: number;
  amount: number;
  isPaid: boolean;
  method?: string;
  paidAt?: string;
  createdAt: string;
}

interface ChatMessage {
  id: number;
  serviceRequestId: number;
  senderId: number;
  senderName: string;
  receiverId: number;
  receiverName: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface ServiceDetailsProps {
  id: string;
}

export default function ServiceDetails({ id }: ServiceDetailsProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("details");

  // Fetch service request details
  const { data: serviceRequest = {} as ServiceRequest, isLoading } = useQuery<ServiceRequest>({
    queryKey: ['/api/service-requests', id],
    enabled: !!id
  });

  // Fetch service items
  const { data: serviceItems = [] as ServiceItem[], isLoading: loadingItems } = useQuery<ServiceItem[]>({
    queryKey: ['/api/service-requests', id, 'items'],
    enabled: !!id
  });

  // Fetch chat messages
  const { data: chatMessages = [] as ChatMessage[], isLoading: loadingChat } = useQuery<ChatMessage[]>({
    queryKey: ['/api/service-requests', id, 'chat'],
    enabled: !!id && activeTab === "chat"
  });

  // Fetch payment information
  const { data: payment = {} as Payment, isLoading: loadingPayment } = useQuery<Payment>({
    queryKey: ['/api/service-requests', id, 'payment'],
    enabled: !!id && activeTab === "payment"
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!serviceRequest.id) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold mb-4">Service Request Not Found</h1>
        <p className="mb-6">The service request you're looking for doesn't exist or you don't have access to it.</p>
        <Button onClick={() => setLocation("/")}>Return to Dashboard</Button>
      </div>
    );
  }

  const statusColors = getStatusColor(serviceRequest.status);
  const isCustomer = user?.role !== 'mechanic';
  const isMechanic = user?.role === 'mechanic';

  const isActiveMechanic = isMechanic && serviceRequest.mechanicId === user?.id;
  const isPending = serviceRequest.status === 'pending';
  const isInProgress = serviceRequest.status === 'in_progress';
  const isCompleted = serviceRequest.status === 'completed';

  return (
    <div className="container mx-auto p-4 md:p-6">
      {/* Back navigation */}
      <div className="mb-6">
        <Button variant="ghost" onClick={() => setLocation("/")} className="pl-0">
          ← Back to Dashboard
        </Button>
      </div>

      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Service Request #{serviceRequest.id}</h1>
          <p className="text-muted-foreground mt-1">
            {serviceRequest.serviceType} • {formatDate(serviceRequest.createdAt)}
          </p>
        </div>
        <Badge className={`${statusColors.bg} px-3 py-1 text-base`}>
          {serviceRequest.status.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      {/* Content */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left column - Summary and Actions */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>
                  {isCustomer 
                    ? `Mechanic: ${serviceRequest.mechanicName || 'Not assigned yet'}`
                    : `Customer: ${serviceRequest.customerName}`
                  }
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-muted-foreground" />
                <span>{serviceRequest.vehicleModel} ({serviceRequest.vehicleRegistration})</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{serviceRequest.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Requested: {formatDate(serviceRequest.createdAt)}</span>
              </div>
              {serviceRequest.completionDate && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Completed: {formatDate(serviceRequest.completionDate)}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isCustomer && isPending && !serviceRequest.mechanicId && (
                <Button 
                  className="w-full" 
                  onClick={() => setLocation(`/mechanic-matching/${serviceRequest.id}`)}
                >
                  Find a Mechanic
                </Button>
              )}
            
              {isCustomer && isPending && (
                <Button className="w-full" variant="destructive">Cancel Request</Button>
              )}
              
              {isMechanic && isPending && !isActiveMechanic && (
                <Button className="w-full">Accept Request</Button>
              )}
              
              {isActiveMechanic && isPending && (
                <>
                  <Button className="w-full">Start Service</Button>
                  <Button className="w-full" variant="outline">Update ETA</Button>
                </>
              )}
              
              {isActiveMechanic && isInProgress && (
                <Button className="w-full">Complete Service</Button>
              )}
              
              {isCustomer && isCompleted && !payment?.isPaid && (
                <Button className="w-full">Make Payment</Button>
              )}
              
              <Button className="w-full" variant="outline">
                Contact {isCustomer ? 'Mechanic' : 'Customer'}
              </Button>
              
              {isCompleted && isCustomer && payment?.isPaid && !serviceRequest.isReviewed && (
                <Button className="w-full" variant="secondary">Leave Review</Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column - Tabs */}
        <div className="md:col-span-2">
          <Tabs defaultValue="details" onValueChange={setActiveTab} value={activeTab}>
            <TabsList className="mb-4 grid grid-cols-3">
              <TabsTrigger value="details">
                <ClipboardList className="h-4 w-4 mr-2" />
                Details
              </TabsTrigger>
              <TabsTrigger value="payment">
                <CreditCard className="h-4 w-4 mr-2" />
                Payment
              </TabsTrigger>
              <TabsTrigger value="chat">
                <MessageSquare className="h-4 w-4 mr-2" />
                Chat
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Service Details</CardTitle>
                  <CardDescription>Information about the requested service</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Issue Description</h3>
                      <p className="text-muted-foreground">
                        {serviceRequest.description || 'No description provided.'}
                      </p>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h3 className="font-semibold mb-2">Service Items</h3>
                      {loadingItems ? (
                        <div className="flex justify-center py-4">
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        </div>
                      ) : serviceItems?.length ? (
                        <div className="space-y-2">
                          {serviceItems.map((item) => (
                            <div key={item.id} className="flex justify-between items-center">
                              <span>{item.name}</span>
                              <span className="font-medium">{formatPrice(item.price)}</span>
                            </div>
                          ))}
                          <Separator className="my-2" />
                          <div className="flex justify-between items-center font-bold">
                            <span>Total</span>
                            <span>{formatPrice(serviceItems.reduce((sum, item) => sum + item.price, 0))}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No service items added yet.</p>
                      )}
                    </div>
                    
                    {isActiveMechanic && isInProgress && (
                      <div className="mt-4">
                        <Button>Add Service Item</Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="payment">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Information</CardTitle>
                  <CardDescription>Details about the payment for this service</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingPayment ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : payment ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Payment Status:</span>
                        <Badge className={payment.isPaid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
                          {payment.isPaid ? 'Paid' : 'Pending'}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Amount:</span>
                        <span className="font-medium">{formatPrice(payment.amount)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Payment Method:</span>
                        <span>{payment.method || 'Not specified'}</span>
                      </div>
                      {payment.paidAt && (
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Paid On:</span>
                          <span>{formatDate(payment.paidAt)}</span>
                        </div>
                      )}
                      
                      {isCustomer && !payment.isPaid && isCompleted && (
                        <div className="mt-6">
                          <Button className="w-full">Make Payment</Button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-muted-foreground">No payment information available yet.</p>
                      {isActiveMechanic && isCompleted && (
                        <Button className="mt-4">Generate Invoice</Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="chat">
              <Card>
                <CardHeader>
                  <CardTitle>Chat</CardTitle>
                  <CardDescription>
                    Communication with {isCustomer ? 'mechanic' : 'customer'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingChat ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : chatMessages?.length ? (
                    <div className="space-y-4 max-h-96 overflow-y-auto p-2">
                      {chatMessages.map((message) => (
                        <div 
                          key={message.id} 
                          className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div 
                            className={`max-w-[80%] rounded-lg p-3 ${
                              message.senderId === user?.id 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-muted'
                            }`}
                          >
                            <p>{message.message}</p>
                            <p className="text-xs mt-1 opacity-70">
                              {formatDate(message.createdAt, 'HH:mm')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-muted-foreground">No messages yet.</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Start the conversation by sending a message!
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your message..."
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <Button type="submit">Send</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}