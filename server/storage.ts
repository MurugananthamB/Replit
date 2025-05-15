import { 
  type User, type InsertUser, users,
  type Mechanic, type InsertMechanic, mechanics,
  type Vehicle, type InsertVehicle, vehicles,
  type ServiceRequest, type InsertServiceRequest, serviceRequests,
  type ServiceItem, type InsertServiceItem, serviceItems,
  type Review, type InsertReview, reviews,
  type Payment, type InsertPayment, payments,
  type ChatMessage, type InsertChatMessage, chatMessages,
  type AiChatSession, type InsertAiChatSession, aiChatSessions,
  type AiChatMessage, type InsertAiChatMessage, aiChatMessages
} from "@shared/schema";

// Storage interface
export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Mechanic management
  getMechanic(id: number): Promise<Mechanic | undefined>;
  getMechanicByUserId(userId: number): Promise<Mechanic | undefined>;
  getNearbyMechanics(latitude: number, longitude: number, distance?: number): Promise<Mechanic[]>;
  getAvailableMechanics(): Promise<Mechanic[]>;
  createMechanic(mechanic: InsertMechanic): Promise<Mechanic>;
  updateMechanic(id: number, updates: Partial<Mechanic>): Promise<Mechanic | undefined>;

  // Vehicle management
  getVehicle(id: number): Promise<Vehicle | undefined>;
  getVehiclesByUserId(userId: number): Promise<Vehicle[]>;
  getVehicleByRegistration(registrationNumber: string): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: number, updates: Partial<Vehicle>): Promise<Vehicle | undefined>;
  deleteVehicle(id: number): Promise<boolean>;

  // Service request management
  getServiceRequest(id: number): Promise<ServiceRequest | undefined>;
  getUserServiceRequests(userId: number, status?: string): Promise<ServiceRequest[]>;
  getMechanicServiceRequests(mechanicId: number, status?: string): Promise<ServiceRequest[]>;
  getPendingServiceRequests(): Promise<ServiceRequest[]>;
  createServiceRequest(serviceRequest: InsertServiceRequest): Promise<ServiceRequest>;
  updateServiceRequest(id: number, updates: Partial<ServiceRequest>): Promise<ServiceRequest | undefined>;

  // Service items
  getServiceItems(serviceRequestId: number): Promise<ServiceItem[]>;
  createServiceItem(serviceItem: InsertServiceItem): Promise<ServiceItem>;

  // Reviews
  getReview(id: number): Promise<Review | undefined>;
  getReviewsByMechanicId(mechanicId: number): Promise<Review[]>;
  getReviewsByUserId(userId: number): Promise<Review[]>;
  getReviewByServiceRequest(serviceRequestId: number, userId: number): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  updateReview(id: number, updates: Partial<Review>): Promise<Review | undefined>;
  getAllReviews(): Promise<Review[]>;

  // Payments
  getPaymentsByUserId(userId: number): Promise<Payment[]>;
  getPaymentsByServiceRequestId(serviceRequestId: number): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, updates: Partial<Payment>): Promise<Payment | undefined>;

  // Chat
  getChatMessagesByServiceRequestId(serviceRequestId: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  markChatMessagesAsRead(serviceRequestId: number, userId: number): Promise<boolean>;

  // AI Chat
  getAiChatSessionByUserId(userId: number): Promise<AiChatSession | undefined>;
  createAiChatSession(session: InsertAiChatSession): Promise<AiChatSession>;
  getAiChatMessagesBySessionId(sessionId: number): Promise<AiChatMessage[]>;
  createAiChatMessage(message: InsertAiChatMessage): Promise<AiChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private mechanics: Map<number, Mechanic>;
  private vehicles: Map<number, Vehicle>;
  private serviceRequests: Map<number, ServiceRequest>;
  private serviceItems: Map<number, ServiceItem>;
  private reviews: Map<number, Review>;
  private payments: Map<number, Payment>;
  private chatMessages: Map<number, ChatMessage>;
  private aiChatSessions: Map<number, AiChatSession>;
  private aiChatMessages: Map<number, AiChatMessage>;
  
  private currentIds: {
    users: number;
    mechanics: number;
    vehicles: number;
    serviceRequests: number;
    serviceItems: number;
    reviews: number;
    payments: number;
    chatMessages: number;
    aiChatSessions: number;
    aiChatMessages: number;
  };

  constructor() {
    this.users = new Map();
    this.mechanics = new Map();
    this.vehicles = new Map();
    this.serviceRequests = new Map();
    this.serviceItems = new Map();
    this.reviews = new Map();
    this.payments = new Map();
    this.chatMessages = new Map();
    this.aiChatSessions = new Map();
    this.aiChatMessages = new Map();
    
    this.currentIds = {
      users: 1,
      mechanics: 1,
      vehicles: 1,
      serviceRequests: 1,
      serviceItems: 1,
      reviews: 1,
      payments: 1,
      chatMessages: 1,
      aiChatSessions: 1,
      aiChatMessages: 1
    };

    // Initialize with some demo data
    this.seedDemoData();
  }

  // User management
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentIds.users++;
    const createdAt = new Date();
    const user: User = { ...insertUser, id, createdAt };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Mechanic management
  async getMechanic(id: number): Promise<Mechanic | undefined> {
    return this.mechanics.get(id);
  }

  async getMechanicByUserId(userId: number): Promise<Mechanic | undefined> {
    return Array.from(this.mechanics.values()).find(
      (mechanic) => mechanic.userId === userId
    );
  }

  async getNearbyMechanics(latitude: number, longitude: number, distance: number = 10): Promise<Mechanic[]> {
    // Simplified version for memory storage
    // In a real implementation, this would use geospatial queries
    return Array.from(this.mechanics.values()).filter(
      (mechanic) => mechanic.isAvailable && mechanic.isVerified
    );
  }

  async getAvailableMechanics(): Promise<Mechanic[]> {
    return Array.from(this.mechanics.values()).filter(
      (mechanic) => mechanic.isAvailable && mechanic.isVerified
    );
  }

  async createMechanic(insertMechanic: InsertMechanic): Promise<Mechanic> {
    const id = this.currentIds.mechanics++;
    const createdAt = new Date();
    const mechanic: Mechanic = { ...insertMechanic, id, createdAt };
    this.mechanics.set(id, mechanic);
    return mechanic;
  }

  async updateMechanic(id: number, updates: Partial<Mechanic>): Promise<Mechanic | undefined> {
    const mechanic = this.mechanics.get(id);
    if (!mechanic) return undefined;
    
    const updatedMechanic = { ...mechanic, ...updates };
    this.mechanics.set(id, updatedMechanic);
    return updatedMechanic;
  }

  // Vehicle management
  async getVehicle(id: number): Promise<Vehicle | undefined> {
    return this.vehicles.get(id);
  }

  async getVehiclesByUserId(userId: number): Promise<Vehicle[]> {
    return Array.from(this.vehicles.values()).filter(
      (vehicle) => vehicle.userId === userId
    );
  }

  async getVehicleByRegistration(registrationNumber: string): Promise<Vehicle | undefined> {
    return Array.from(this.vehicles.values()).find(
      (vehicle) => vehicle.registrationNumber === registrationNumber
    );
  }

  async createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle> {
    const id = this.currentIds.vehicles++;
    const createdAt = new Date();
    const vehicle: Vehicle = { ...insertVehicle, id, createdAt };
    this.vehicles.set(id, vehicle);
    return vehicle;
  }

  async updateVehicle(id: number, updates: Partial<Vehicle>): Promise<Vehicle | undefined> {
    const vehicle = this.vehicles.get(id);
    if (!vehicle) return undefined;
    
    const updatedVehicle = { ...vehicle, ...updates };
    this.vehicles.set(id, updatedVehicle);
    return updatedVehicle;
  }

  async deleteVehicle(id: number): Promise<boolean> {
    return this.vehicles.delete(id);
  }

  // Service request management
  async getServiceRequest(id: number): Promise<ServiceRequest | undefined> {
    return this.serviceRequests.get(id);
  }

  async getUserServiceRequests(userId: number, status?: string): Promise<ServiceRequest[]> {
    const requests = Array.from(this.serviceRequests.values()).filter(
      (request) => request.userId === userId
    );
    
    if (status) {
      return requests.filter(request => request.status === status);
    }
    
    return requests;
  }

  async getMechanicServiceRequests(mechanicId: number, status?: string): Promise<ServiceRequest[]> {
    const requests = Array.from(this.serviceRequests.values()).filter(
      (request) => request.mechanicId === mechanicId
    );
    
    if (status) {
      return requests.filter(request => request.status === status);
    }
    
    return requests;
  }

  async getPendingServiceRequests(): Promise<ServiceRequest[]> {
    return Array.from(this.serviceRequests.values()).filter(
      (request) => request.status === "pending"
    );
  }

  async createServiceRequest(insertServiceRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const id = this.currentIds.serviceRequests++;
    const createdAt = new Date();
    const serviceRequest: ServiceRequest = { ...insertServiceRequest, id, createdAt };
    this.serviceRequests.set(id, serviceRequest);
    return serviceRequest;
  }

  async updateServiceRequest(id: number, updates: Partial<ServiceRequest>): Promise<ServiceRequest | undefined> {
    const serviceRequest = this.serviceRequests.get(id);
    if (!serviceRequest) return undefined;
    
    const updatedServiceRequest = { ...serviceRequest, ...updates };
    this.serviceRequests.set(id, updatedServiceRequest);
    return updatedServiceRequest;
  }

  // Service items
  async getServiceItems(serviceRequestId: number): Promise<ServiceItem[]> {
    return Array.from(this.serviceItems.values()).filter(
      (item) => item.serviceRequestId === serviceRequestId
    );
  }

  async createServiceItem(insertServiceItem: InsertServiceItem): Promise<ServiceItem> {
    const id = this.currentIds.serviceItems++;
    const createdAt = new Date();
    const serviceItem: ServiceItem = { ...insertServiceItem, id, createdAt };
    this.serviceItems.set(id, serviceItem);
    return serviceItem;
  }

  // Reviews
  async getReview(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getReviewsByMechanicId(mechanicId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      (review) => review.mechanicId === mechanicId
    );
  }

  async getReviewsByUserId(userId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      (review) => review.userId === userId
    );
  }

  async getReviewByServiceRequest(serviceRequestId: number, userId: number): Promise<Review | undefined> {
    return Array.from(this.reviews.values()).find(
      (review) => review.serviceRequestId === serviceRequestId && review.userId === userId
    );
  }

  async getAllReviews(): Promise<Review[]> {
    return Array.from(this.reviews.values());
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.currentIds.reviews++;
    const createdAt = new Date();
    const review: Review = { ...insertReview, id, createdAt };
    this.reviews.set(id, review);
  }
  
  async updateReview(id: number, updates: Partial<Review>): Promise<Review | undefined> {
    const existingReview = this.reviews.get(id);
    if (!existingReview) {
      return undefined;
    }
    
    const updatedReview = { ...existingReview, ...updates };
    this.reviews.set(id, updatedReview);
    return updatedReview;
    
    // Update mechanic average rating
    const mechanicReviews = await this.getReviewsByMechanicId(review.mechanicId);
    if (mechanicReviews.length > 0) {
      const totalRating = mechanicReviews.reduce((sum, rev) => sum + rev.rating, 0);
      const averageRating = totalRating / mechanicReviews.length;
      
      const mechanic = await this.getMechanic(review.mechanicId);
      if (mechanic) {
        await this.updateMechanic(mechanic.id, { averageRating });
      }
    }
    
    return review;
  }

  // Payments
  async getPaymentsByUserId(userId: number): Promise<Payment[]> {
    return Array.from(this.payments.values()).filter(
      (payment) => payment.userId === userId
    );
  }

  async getPaymentsByServiceRequestId(serviceRequestId: number): Promise<Payment[]> {
    return Array.from(this.payments.values()).filter(
      (payment) => payment.serviceRequestId === serviceRequestId
    );
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = this.currentIds.payments++;
    const createdAt = new Date();
    const payment: Payment = { ...insertPayment, id, createdAt };
    this.payments.set(id, payment);
    
    // Handle FASTag recharge
    if (payment.paymentType === "fastag_recharge" && payment.vehicleId && payment.status === "completed") {
      const vehicle = await this.getVehicle(payment.vehicleId);
      if (vehicle) {
        const updatedBalance = (vehicle.fastagBalance || 0) + payment.amount;
        await this.updateVehicle(vehicle.id, { fastagBalance: updatedBalance });
      }
    }
    
    return payment;
  }

  async updatePayment(id: number, updates: Partial<Payment>): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;
    
    const updatedPayment = { ...payment, ...updates };
    this.payments.set(id, updatedPayment);
    
    // If the payment status changed to completed and it's a FASTag recharge
    if (updates.status === "completed" && payment.status !== "completed" && 
        payment.paymentType === "fastag_recharge" && payment.vehicleId) {
      const vehicle = await this.getVehicle(payment.vehicleId);
      if (vehicle) {
        const updatedBalance = (vehicle.fastagBalance || 0) + payment.amount;
        await this.updateVehicle(vehicle.id, { fastagBalance: updatedBalance });
      }
    }
    
    return updatedPayment;
  }

  // Chat
  async getChatMessagesByServiceRequestId(serviceRequestId: number): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter((message) => message.serviceRequestId === serviceRequestId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = this.currentIds.chatMessages++;
    const createdAt = new Date();
    const message: ChatMessage = { ...insertMessage, id, createdAt };
    this.chatMessages.set(id, message);
    return message;
  }

  async markChatMessagesAsRead(serviceRequestId: number, userId: number): Promise<boolean> {
    const messages = await this.getChatMessagesByServiceRequestId(serviceRequestId);
    
    for (const message of messages) {
      if (message.receiverId === userId && !message.isRead) {
        await this.chatMessages.set(message.id, { ...message, isRead: true });
      }
    }
    
    return true;
  }

  // AI Chat
  async getAiChatSessionByUserId(userId: number): Promise<AiChatSession | undefined> {
    return Array.from(this.aiChatSessions.values()).find(
      (session) => session.userId === userId
    );
  }

  async createAiChatSession(insertSession: InsertAiChatSession): Promise<AiChatSession> {
    const id = this.currentIds.aiChatSessions++;
    const createdAt = new Date();
    const session: AiChatSession = { ...insertSession, id, createdAt };
    this.aiChatSessions.set(id, session);
    return session;
  }

  async getAiChatMessagesBySessionId(sessionId: number): Promise<AiChatMessage[]> {
    return Array.from(this.aiChatMessages.values())
      .filter((message) => message.sessionId === sessionId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createAiChatMessage(insertMessage: InsertAiChatMessage): Promise<AiChatMessage> {
    const id = this.currentIds.aiChatMessages++;
    const createdAt = new Date();
    const message: AiChatMessage = { ...insertMessage, id, createdAt };
    this.aiChatMessages.set(id, message);
    return message;
  }

  // Seed demo data for testing
  private async seedDemoData() {
    // Create demo user
    const user = await this.createUser({
      username: "alexjohnson",
      password: "password123",
      email: "alex.j@example.com",
      fullName: "Alex Johnson",
      phoneNumber: "+91-9876543210",
      address: "123 Main St, Bangalore",
      role: "user",
      profileImage: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    });

    // Create mechanic user
    const mechanicUser = await this.createUser({
      username: "mikereynolds",
      password: "password123",
      email: "mike.r@example.com",
      fullName: "Mike Reynolds",
      phoneNumber: "+91-9876543211",
      address: "456 Service Rd, Bangalore",
      role: "mechanic",
      profileImage: "https://images.unsplash.com/photo-1567784177951-6fa58317e16b?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    });

    // Create mechanic profile
    const mechanic = await this.createMechanic({
      userId: mechanicUser.id,
      specialization: "Engine specialist",
      experience: 8,
      bio: "Specialized in engine repair and diagnostics with 8 years of experience.",
      isVerified: true,
      isAvailable: true,
      location: { latitude: 12.9716, longitude: 77.5946 }
    });

    // Create vehicles
    const hondaCivic = await this.createVehicle({
      userId: user.id,
      make: "Honda",
      model: "Civic",
      year: 2020,
      registrationNumber: "KA-01-AB-1234",
      color: "Silver",
      fuelType: "Petrol",
      vehicleImage: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      fastagBalance: 425,
      lastServiceDate: new Date("2023-06-21")
    });

    const toyotaFortuner = await this.createVehicle({
      userId: user.id,
      make: "Toyota",
      model: "Fortuner",
      year: 2021,
      registrationNumber: "KA-05-CD-5678",
      color: "White",
      fuelType: "Diesel",
      vehicleImage: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
      fastagBalance: 1250,
      lastServiceDate: new Date("2023-08-02")
    });

    // Create service requests
    const activeServiceRequest = await this.createServiceRequest({
      userId: user.id,
      vehicleId: hondaCivic.id,
      mechanicId: mechanic.id,
      serviceType: "Engine Overheating",
      description: "Car is overheating after driving for 15 minutes",
      location: { latitude: 12.9716, longitude: 77.5946, address: "123 Main St, Bangalore" },
      status: "in_progress",
      isEmergency: false,
      totalAmount: 2500,
      escrowAmount: 2500,
      paymentStatus: "escrow",
      estimatedArrivalTime: new Date(Date.now() + 12 * 60 * 1000), // 12 minutes from now
      requestedDateTime: new Date()
    });

    // Create completed service requests (history)
    const completedService1 = await this.createServiceRequest({
      userId: user.id,
      vehicleId: hondaCivic.id,
      mechanicId: mechanic.id,
      serviceType: "Oil Change & Filter",
      description: "Regular maintenance - oil and filter change",
      location: { latitude: 12.9716, longitude: 77.5946, address: "123 Main St, Bangalore" },
      status: "completed",
      isEmergency: false,
      totalAmount: 2350,
      escrowAmount: 2350,
      paymentStatus: "completed",
      requestedDateTime: new Date("2023-08-21"),
      completedDateTime: new Date("2023-08-21")
    });

    const completedService2 = await this.createServiceRequest({
      userId: user.id,
      vehicleId: toyotaFortuner.id,
      mechanicId: mechanic.id,
      serviceType: "Brake Pad Replacement",
      description: "Front brake pads need replacement",
      location: { latitude: 12.9716, longitude: 77.5946, address: "123 Main St, Bangalore" },
      status: "completed",
      isEmergency: false,
      totalAmount: 4800,
      escrowAmount: 4800,
      paymentStatus: "completed",
      requestedDateTime: new Date("2023-08-02"),
      completedDateTime: new Date("2023-08-02")
    });

    const completedService3 = await this.createServiceRequest({
      userId: user.id,
      vehicleId: hondaCivic.id,
      mechanicId: mechanic.id,
      serviceType: "Battery Replacement",
      description: "Car not starting, need new battery",
      location: { latitude: 12.9716, longitude: 77.5946, address: "123 Main St, Bangalore" },
      status: "completed",
      isEmergency: false,
      totalAmount: 5200,
      escrowAmount: 5200,
      paymentStatus: "completed",
      requestedDateTime: new Date("2023-07-15"),
      completedDateTime: new Date("2023-07-15")
    });

    // Create chat messages for active service
    await this.createChatMessage({
      serviceRequestId: activeServiceRequest.id,
      senderId: user.id,
      receiverId: mechanicUser.id,
      message: "Hi, when do you expect to arrive?",
      isRead: true
    });

    await this.createChatMessage({
      serviceRequestId: activeServiceRequest.id,
      senderId: mechanicUser.id,
      receiverId: user.id,
      message: "I'll be there in about 12 minutes. I'm on my way.",
      isRead: false
    });

    // Create payments
    await this.createPayment({
      userId: user.id,
      serviceRequestId: completedService1.id,
      amount: 2350,
      paymentType: "service_payment",
      status: "completed",
      transactionId: "TX123456789",
      paymentMethod: "credit_card"
    });

    await this.createPayment({
      userId: user.id,
      serviceRequestId: completedService2.id,
      amount: 4800,
      paymentType: "service_payment",
      status: "completed",
      transactionId: "TX123456790",
      paymentMethod: "credit_card"
    });

    await this.createPayment({
      userId: user.id,
      serviceRequestId: completedService3.id,
      amount: 5200,
      paymentType: "service_payment",
      status: "completed",
      transactionId: "TX123456791",
      paymentMethod: "credit_card"
    });

    // Create FASTag recharge payments
    await this.createPayment({
      userId: user.id,
      vehicleId: hondaCivic.id,
      amount: 500,
      paymentType: "fastag_recharge",
      status: "completed",
      transactionId: "TX123456792",
      paymentMethod: "credit_card"
    });

    await this.createPayment({
      userId: user.id,
      vehicleId: toyotaFortuner.id,
      amount: 1000,
      paymentType: "fastag_recharge",
      status: "completed",
      transactionId: "TX123456793",
      paymentMethod: "credit_card"
    });

    // Create reviews
    await this.createReview({
      serviceRequestId: completedService1.id,
      userId: user.id,
      mechanicId: mechanic.id,
      rating: 5,
      comment: "Excellent service, very professional."
    });

    await this.createReview({
      serviceRequestId: completedService2.id,
      userId: user.id,
      mechanicId: mechanic.id,
      rating: 4,
      comment: "Good service, arrived on time."
    });

    await this.createReview({
      serviceRequestId: completedService3.id,
      userId: user.id,
      mechanicId: mechanic.id,
      rating: 5,
      comment: "Fast and efficient. Fixed my battery issue quickly."
    });
  }
}

import { DatabaseStorage } from "./database-storage";

// Use PostgreSQL database storage instead of in-memory storage
export const storage = new DatabaseStorage();
