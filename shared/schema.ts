import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  address: text("address"),
  role: text("role").notNull().default("user"),
  profileImage: text("profile_image"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  fullName: true,
  phoneNumber: true,
  address: true,
  role: true,
  profileImage: true,
});

// Mechanics
export const mechanics = pgTable("mechanics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  specialization: text("specialization").notNull(),
  experience: integer("experience").notNull(),
  bio: text("bio"),
  isVerified: boolean("is_verified").notNull().default(false),
  isAvailable: boolean("is_available").notNull().default(true),
  averageRating: doublePrecision("average_rating"),
  location: jsonb("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMechanicSchema = createInsertSchema(mechanics).pick({
  userId: true,
  specialization: true,
  experience: true,
  bio: true,
  isVerified: true,
  isAvailable: true,
  location: true,
});

// Vehicles
export const vehicles = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  registrationNumber: text("registration_number").notNull().unique(),
  color: text("color"),
  fuelType: text("fuel_type"),
  vehicleImage: text("vehicle_image"),
  fastagBalance: doublePrecision("fastag_balance").default(0),
  lastServiceDate: timestamp("last_service_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVehicleSchema = createInsertSchema(vehicles).pick({
  userId: true,
  make: true,
  model: true,
  year: true,
  registrationNumber: true,
  color: true,
  fuelType: true,
  vehicleImage: true,
  fastagBalance: true,
  lastServiceDate: true,
});

// Service Requests
export const serviceRequestStatuses = ["pending", "accepted", "in_progress", "completed", "cancelled"] as const;

export const serviceRequests = pgTable("service_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  vehicleId: integer("vehicle_id").notNull().references(() => vehicles.id),
  mechanicId: integer("mechanic_id").references(() => mechanics.id),
  serviceType: text("service_type").notNull(),
  description: text("description").notNull(),
  location: jsonb("location").notNull(),
  status: text("status").notNull().default("pending"),
  isEmergency: boolean("is_emergency").notNull().default(false),
  totalAmount: doublePrecision("total_amount"),
  escrowAmount: doublePrecision("escrow_amount"),
  paymentStatus: text("payment_status").default("pending"),
  estimatedArrivalTime: timestamp("estimated_arrival_time"),
  requestedDateTime: timestamp("requested_date_time").notNull(),
  completedDateTime: timestamp("completed_date_time"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceRequestSchema = createInsertSchema(serviceRequests).pick({
  userId: true,
  vehicleId: true,
  mechanicId: true,
  serviceType: true,
  description: true,
  location: true,
  status: true,
  isEmergency: true,
  totalAmount: true,
  escrowAmount: true,
  paymentStatus: true,
  estimatedArrivalTime: true,
  requestedDateTime: true,
});

// Service Items (details of services performed)
export const serviceItems = pgTable("service_items", {
  id: serial("id").primaryKey(),
  serviceRequestId: integer("service_request_id").notNull().references(() => serviceRequests.id),
  name: text("name").notNull(),
  description: text("description"),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: doublePrecision("unit_price").notNull(),
  totalPrice: doublePrecision("total_price").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceItemSchema = createInsertSchema(serviceItems).pick({
  serviceRequestId: true,
  name: true,
  description: true,
  quantity: true,
  unitPrice: true,
  totalPrice: true,
});

// Reviews and Ratings
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  serviceRequestId: integer("service_request_id").notNull().references(() => serviceRequests.id),
  userId: integer("user_id").notNull().references(() => users.id),
  mechanicId: integer("mechanic_id").notNull().references(() => mechanics.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  isRefundRequested: boolean("is_refund_requested").default(false),
  refundReason: text("refund_reason"),
  refundStatus: text("refund_status").default("none"), // none, requested, approved, rejected
  refundAmount: doublePrecision("refund_amount"),
  refundProcessedAt: timestamp("refund_processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  serviceRequestId: true,
  userId: true,
  mechanicId: true,
  rating: true,
  comment: true,
  isRefundRequested: true,
  refundReason: true,
  refundStatus: true,
  refundAmount: true,
});

// Payments
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  serviceRequestId: integer("service_request_id").references(() => serviceRequests.id),
  vehicleId: integer("vehicle_id").references(() => vehicles.id),
  amount: doublePrecision("amount").notNull(),
  paymentType: text("payment_type").notNull(), // service_payment, fastag_recharge
  status: text("status").notNull().default("pending"),
  transactionId: text("transaction_id"),
  paymentMethod: text("payment_method"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).pick({
  userId: true,
  serviceRequestId: true,
  vehicleId: true,
  amount: true,
  paymentType: true,
  status: true,
  transactionId: true,
  paymentMethod: true,
});

// Chat Messages
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  serviceRequestId: integer("service_request_id").notNull().references(() => serviceRequests.id),
  senderId: integer("sender_id").notNull().references(() => users.id),
  receiverId: integer("receiver_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  serviceRequestId: true,
  senderId: true,
  receiverId: true,
  message: true,
  isRead: true,
});

// AI Chat Sessions
export const aiChatSessions = pgTable("ai_chat_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  context: text("context"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAiChatSessionSchema = createInsertSchema(aiChatSessions).pick({
  userId: true,
  context: true,
});

// AI Chat Messages
export const aiChatMessages = pgTable("ai_chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => aiChatSessions.id),
  isUser: boolean("is_user").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAiChatMessageSchema = createInsertSchema(aiChatMessages).pick({
  sessionId: true,
  isUser: true,
  message: true,
});

// Export types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Mechanic = typeof mechanics.$inferSelect;
export type InsertMechanic = z.infer<typeof insertMechanicSchema>;

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;

export type ServiceItem = typeof serviceItems.$inferSelect;
export type InsertServiceItem = z.infer<typeof insertServiceItemSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export type AiChatSession = typeof aiChatSessions.$inferSelect;
export type InsertAiChatSession = z.infer<typeof insertAiChatSessionSchema>;

export type AiChatMessage = typeof aiChatMessages.$inferSelect;
export type InsertAiChatMessage = z.infer<typeof insertAiChatMessageSchema>;
