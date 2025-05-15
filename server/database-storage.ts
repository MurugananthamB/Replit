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
import { IStorage } from "./storage";
import { db } from "./db";
import { eq, and, desc, sql, isNotNull, or, lte, gte } from "drizzle-orm";

export class DatabaseStorage implements IStorage {
  // User management
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await db.update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  }

  // Mechanic management
  async getMechanic(id: number): Promise<Mechanic | undefined> {
    const [mechanic] = await db.select().from(mechanics).where(eq(mechanics.id, id));
    return mechanic;
  }

  async getMechanicByUserId(userId: number): Promise<Mechanic | undefined> {
    const [mechanic] = await db.select().from(mechanics).where(eq(mechanics.userId, userId));
    return mechanic;
  }

  async getNearbyMechanics(latitude: number, longitude: number, distance: number = 10): Promise<Mechanic[]> {
    // This is a simplified implementation that doesn't consider actual geographic distance
    // In a real app, we would use PostGIS or a similar solution for geospatial queries
    const availableMechanics = await db.select().from(mechanics).where(eq(mechanics.isAvailable, true));
    
    // Filter mechanics with location data
    return availableMechanics.filter(mechanic => {
      if (!mechanic.location) return false;
      
      const loc = mechanic.location as any;
      if (!loc.latitude || !loc.longitude) return false;
      
      // Simple distance calculation - not accurate for geographic coordinates
      const latDiff = latitude - loc.latitude;
      const lonDiff = longitude - loc.longitude;
      const calculatedDistance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff);
      
      return calculatedDistance <= distance;
    });
  }

  async getAvailableMechanics(): Promise<Mechanic[]> {
    return db.select().from(mechanics).where(eq(mechanics.isAvailable, true));
  }

  async createMechanic(mechanic: InsertMechanic): Promise<Mechanic> {
    const [newMechanic] = await db.insert(mechanics).values(mechanic).returning();
    return newMechanic;
  }

  async updateMechanic(id: number, updates: Partial<Mechanic>): Promise<Mechanic | undefined> {
    const [updatedMechanic] = await db.update(mechanics)
      .set(updates)
      .where(eq(mechanics.id, id))
      .returning();
    return updatedMechanic;
  }

  // Vehicle management
  async getVehicle(id: number): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    return vehicle;
  }

  async getVehiclesByUserId(userId: number): Promise<Vehicle[]> {
    return db.select().from(vehicles).where(eq(vehicles.userId, userId));
  }

  async getVehicleByRegistration(registrationNumber: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.registrationNumber, registrationNumber));
    return vehicle;
  }

  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [newVehicle] = await db.insert(vehicles).values(vehicle).returning();
    return newVehicle;
  }

  async updateVehicle(id: number, updates: Partial<Vehicle>): Promise<Vehicle | undefined> {
    const [updatedVehicle] = await db.update(vehicles)
      .set(updates)
      .where(eq(vehicles.id, id))
      .returning();
    return updatedVehicle;
  }

  async deleteVehicle(id: number): Promise<boolean> {
    const [deletedVehicle] = await db.delete(vehicles).where(eq(vehicles.id, id)).returning();
    return !!deletedVehicle;
  }

  // Service request management
  async getServiceRequest(id: number): Promise<ServiceRequest | undefined> {
    const [request] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id));
    return request;
  }

  async getUserServiceRequests(userId: number, status?: string): Promise<ServiceRequest[]> {
    if (status) {
      return db.select()
        .from(serviceRequests)
        .where(and(
          eq(serviceRequests.userId, userId),
          eq(serviceRequests.status, status)
        ))
        .orderBy(desc(serviceRequests.createdAt));
    }
    
    return db.select()
      .from(serviceRequests)
      .where(eq(serviceRequests.userId, userId))
      .orderBy(desc(serviceRequests.createdAt));
  }

  async getMechanicServiceRequests(mechanicId: number, status?: string): Promise<ServiceRequest[]> {
    if (status) {
      return db.select()
        .from(serviceRequests)
        .where(and(
          eq(serviceRequests.mechanicId, mechanicId),
          eq(serviceRequests.status, status)
        ))
        .orderBy(desc(serviceRequests.createdAt));
    }
    
    return db.select()
      .from(serviceRequests)
      .where(eq(serviceRequests.mechanicId, mechanicId))
      .orderBy(desc(serviceRequests.createdAt));
  }

  async getPendingServiceRequests(): Promise<ServiceRequest[]> {
    return db.select()
      .from(serviceRequests)
      .where(eq(serviceRequests.status, "pending"))
      .orderBy(desc(serviceRequests.createdAt));
  }

  async createServiceRequest(serviceRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const [newRequest] = await db.insert(serviceRequests).values(serviceRequest).returning();
    return newRequest;
  }

  async updateServiceRequest(id: number, updates: Partial<ServiceRequest>): Promise<ServiceRequest | undefined> {
    const [updatedRequest] = await db.update(serviceRequests)
      .set(updates)
      .where(eq(serviceRequests.id, id))
      .returning();
    return updatedRequest;
  }

  // Service items
  async getServiceItems(serviceRequestId: number): Promise<ServiceItem[]> {
    return db.select()
      .from(serviceItems)
      .where(eq(serviceItems.serviceRequestId, serviceRequestId));
  }

  async createServiceItem(serviceItem: InsertServiceItem): Promise<ServiceItem> {
    const [newItem] = await db.insert(serviceItems).values(serviceItem).returning();
    return newItem;
  }

  // Reviews
  async getReview(id: number): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review;
  }

  async getReviewsByMechanicId(mechanicId: number): Promise<Review[]> {
    return db.select()
      .from(reviews)
      .where(eq(reviews.mechanicId, mechanicId))
      .orderBy(desc(reviews.createdAt));
  }

  async getReviewsByUserId(userId: number): Promise<Review[]> {
    return db.select()
      .from(reviews)
      .where(eq(reviews.userId, userId))
      .orderBy(desc(reviews.createdAt));
  }

  async getReviewByServiceRequest(serviceRequestId: number, userId: number): Promise<Review | undefined> {
    const [review] = await db.select()
      .from(reviews)
      .where(and(
        eq(reviews.serviceRequestId, serviceRequestId),
        eq(reviews.userId, userId)
      ));
    return review;
  }

  async getAllReviews(): Promise<Review[]> {
    return db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    
    // Update mechanic average rating
    await this.updateMechanicRating(review.mechanicId);
    
    return newReview;
  }

  async updateReview(id: number, updates: Partial<Review>): Promise<Review | undefined> {
    const [updatedReview] = await db.update(reviews)
      .set(updates)
      .where(eq(reviews.id, id))
      .returning();
    
    if (updatedReview) {
      // Update mechanic average rating if the rating changed
      await this.updateMechanicRating(updatedReview.mechanicId);
    }
    
    return updatedReview;
  }

  // Helper method to update mechanic average rating
  private async updateMechanicRating(mechanicId: number): Promise<void> {
    const result = await db.select({
      averageRating: sql`AVG(${reviews.rating})`.as("averageRating")
    })
    .from(reviews)
    .where(eq(reviews.mechanicId, mechanicId));
    
    if (result.length > 0 && result[0].averageRating !== null) {
      await db.update(mechanics)
        .set({ averageRating: result[0].averageRating })
        .where(eq(mechanics.id, mechanicId));
    }
  }

  // Payments
  async getPaymentsByUserId(userId: number): Promise<Payment[]> {
    return db.select()
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt));
  }

  async getPaymentsByServiceRequestId(serviceRequestId: number): Promise<Payment[]> {
    return db.select()
      .from(payments)
      .where(eq(payments.serviceRequestId, serviceRequestId))
      .orderBy(desc(payments.createdAt));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async updatePayment(id: number, updates: Partial<Payment>): Promise<Payment | undefined> {
    const [updatedPayment] = await db.update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return updatedPayment;
  }

  // Chat
  async getChatMessagesByServiceRequestId(serviceRequestId: number): Promise<ChatMessage[]> {
    return db.select()
      .from(chatMessages)
      .where(eq(chatMessages.serviceRequestId, serviceRequestId))
      .orderBy(chatMessages.createdAt);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }

  async markChatMessagesAsRead(serviceRequestId: number, userId: number): Promise<boolean> {
    const result = await db.update(chatMessages)
      .set({ isRead: true })
      .where(and(
        eq(chatMessages.serviceRequestId, serviceRequestId),
        eq(chatMessages.receiverId, userId),
        eq(chatMessages.isRead, false)
      ))
      .returning();
    
    return result.length > 0;
  }

  // AI Chat
  async getAiChatSessionByUserId(userId: number): Promise<AiChatSession | undefined> {
    const [session] = await db.select()
      .from(aiChatSessions)
      .where(eq(aiChatSessions.userId, userId))
      .orderBy(desc(aiChatSessions.createdAt));
    
    return session;
  }

  async createAiChatSession(session: InsertAiChatSession): Promise<AiChatSession> {
    const [newSession] = await db.insert(aiChatSessions).values(session).returning();
    return newSession;
  }

  async getAiChatMessagesBySessionId(sessionId: number): Promise<AiChatMessage[]> {
    return db.select()
      .from(aiChatMessages)
      .where(eq(aiChatMessages.sessionId, sessionId))
      .orderBy(aiChatMessages.createdAt);
  }

  async createAiChatMessage(message: InsertAiChatMessage): Promise<AiChatMessage> {
    const [newMessage] = await db.insert(aiChatMessages).values(message).returning();
    return newMessage;
  }
}