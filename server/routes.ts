import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { 
  insertUserSchema, 
  insertVehicleSchema, 
  insertServiceRequestSchema,
  insertPaymentSchema,
  insertReviewSchema,
  insertChatMessageSchema,
  insertAiChatSessionSchema,
  insertAiChatMessageSchema
} from "@shared/schema";
import { WebSocketServer } from "ws";
import { handleAiChatMessage } from "./openai";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import MemoryStore from "memorystore";
import mechanicMatchingRouter from "./mechanic-matching";

// Types for review endpoints
interface CreateReviewRequest {
  serviceRequestId: number;
  mechanicId: number;
  rating: number;
  comment: string;
  isRefundRequested: boolean;
  refundReason?: string;
  refundAmount?: number;
  refundStatus: string;
}

interface UpdateRefundStatusRequest {
  reviewId: number;
  refundStatus: string;
  refundProcessedAt?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Set up WebSocket server for real-time chat
  const wss = new WebSocketServer({ server: httpServer });
  const clients = new Map();

  wss.on("connection", (ws, req) => {
    // Handle WebSocket connections for real-time chat
    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "auth") {
          // Store user connection
          clients.set(data.userId, ws);
        } else if (data.type === "chatMessage") {
          // Handle chat message
          const { serviceRequestId, senderId, receiverId, message } = data;
          
          // Save message to database
          const savedMessage = await storage.createChatMessage({
            serviceRequestId,
            senderId,
            receiverId,
            message,
            isRead: false
          });
          
          // Send message to recipient if online
          const recipientWs = clients.get(receiverId);
          if (recipientWs) {
            recipientWs.send(JSON.stringify({ 
              type: "chatMessage", 
              message: savedMessage 
            }));
          }
          
          // Send confirmation to sender
          ws.send(JSON.stringify({ 
            type: "messageSent", 
            message: savedMessage 
          }));
        }
      } catch (error) {
        console.error("WebSocket error:", error);
      }
    });
    
    ws.on("close", () => {
      // Remove client from the map when disconnected
      for (const [userId, clientWs] of clients.entries()) {
        if (clientWs === ws) {
          clients.delete(userId);
          break;
        }
      }
    });
  });

  // Set up session middleware
  const MemoryStoreSession = MemoryStore(session);
  app.use(session({
    store: new MemoryStoreSession({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    secret: process.env.SESSION_SECRET || "nimulo-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Set up passport for authentication
  app.use(passport.initialize());
  app.use(passport.session());
  
  passport.use(new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return done(null, false, { message: "Incorrect username." });
      }
      
      if (user.password !== password) { // In production, use proper password hashing
        return done(null, false, { message: "Incorrect password." });
      }
      
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));
  
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });
  
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Authentication middleware
  const isAuthenticated = (req: Request, res: Response, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // ====================
  // Auth Routes
  // ====================
  
  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.status(401).json({ message: info.message });
      }
      req.logIn(user, (err) => {
        if (err) {
          return next(err);
        }
        return res.json({ user: { ...user, password: undefined } });
      });
    })(req, res, next);
  });
  
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Error logging out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });
  
  app.get("/api/auth/user", (req, res) => {
    if (req.isAuthenticated()) {
      const user = req.user as any;
      return res.json({ user: { ...user, password: undefined } });
    }
    res.status(401).json({ message: "Not authenticated" });
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      // Create new user
      const user = await storage.createUser(userData);
      
      // Log in the user
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Error logging in after registration" });
        }
        return res.status(201).json({ user: { ...user, password: undefined } });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // User Routes
  // ====================
  
  app.get("/api/users/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.put("/api/users/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const updates = req.body;
      
      // Ensure user cannot change their role
      delete updates.role;
      
      const updatedUser = await storage.updateUser(user.id, updates);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ ...updatedUser, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Vehicle Routes
  // ====================
  
  app.get("/api/vehicles", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const vehicles = await storage.getVehiclesByUserId(user.id);
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.get("/api/vehicles/:id", isAuthenticated, async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const vehicle = await storage.getVehicle(vehicleId);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }
      
      const user = req.user as any;
      if (vehicle.userId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/vehicles", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const vehicleData = insertVehicleSchema.parse({
        ...req.body,
        userId: user.id
      });
      
      // Check if registration number already exists
      const existingVehicle = await storage.getVehicleByRegistration(vehicleData.registrationNumber);
      if (existingVehicle) {
        return res.status(400).json({ message: "Vehicle with this registration number already exists" });
      }
      
      const vehicle = await storage.createVehicle(vehicleData);
      res.status(201).json(vehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.put("/api/vehicles/:id", isAuthenticated, async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const vehicle = await storage.getVehicle(vehicleId);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }
      
      const user = req.user as any;
      if (vehicle.userId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updates = req.body;
      // Prevent changing userId
      delete updates.userId;
      
      const updatedVehicle = await storage.updateVehicle(vehicleId, updates);
      res.json(updatedVehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.delete("/api/vehicles/:id", isAuthenticated, async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const vehicle = await storage.getVehicle(vehicleId);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }
      
      const user = req.user as any;
      if (vehicle.userId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteVehicle(vehicleId);
      res.json({ message: "Vehicle deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Service Request Routes
  // ====================
  
  app.get("/api/service-requests", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const status = req.query.status as string | undefined;
      
      let serviceRequests;
      if (user.role === "mechanic") {
        const mechanic = await storage.getMechanicByUserId(user.id);
        if (!mechanic) {
          return res.status(404).json({ message: "Mechanic profile not found" });
        }
        serviceRequests = await storage.getMechanicServiceRequests(mechanic.id, status);
      } else {
        serviceRequests = await storage.getUserServiceRequests(user.id, status);
      }
      
      res.json(serviceRequests);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.get("/api/service-requests/:id", isAuthenticated, async (req, res) => {
    try {
      const requestId = parseInt(req.params.id);
      const serviceRequest = await storage.getServiceRequest(requestId);
      
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      const user = req.user as any;
      if (user.role !== "admin" && serviceRequest.userId !== user.id) {
        // Check if mechanic is assigned to this request
        if (user.role === "mechanic") {
          const mechanic = await storage.getMechanicByUserId(user.id);
          if (!mechanic || serviceRequest.mechanicId !== mechanic.id) {
            return res.status(403).json({ message: "Access denied" });
          }
        } else {
          return res.status(403).json({ message: "Access denied" });
        }
      }
      
      res.json(serviceRequest);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/service-requests", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const requestData = insertServiceRequestSchema.parse({
        ...req.body,
        userId: user.id,
        requestedDateTime: new Date()
      });
      
      // Verify vehicle belongs to user
      const vehicle = await storage.getVehicle(requestData.vehicleId);
      if (!vehicle || vehicle.userId !== user.id) {
        return res.status(400).json({ message: "Invalid vehicle" });
      }
      
      const serviceRequest = await storage.createServiceRequest(requestData);
      res.status(201).json(serviceRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.put("/api/service-requests/:id", isAuthenticated, async (req, res) => {
    try {
      const requestId = parseInt(req.params.id);
      const serviceRequest = await storage.getServiceRequest(requestId);
      
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      const user = req.user as any;
      const updates = req.body;
      
      // Only allow mechanic to update certain fields
      if (user.role === "mechanic") {
        const mechanic = await storage.getMechanicByUserId(user.id);
        if (!mechanic) {
          return res.status(404).json({ message: "Mechanic profile not found" });
        }
        
        // If mechanic is not assigned to this request and trying to accept it
        if (!serviceRequest.mechanicId && updates.status === "accepted") {
          updates.mechanicId = mechanic.id;
        } 
        // If mechanic is assigned to this request
        else if (serviceRequest.mechanicId === mechanic.id) {
          // Only allow status, estimatedArrivalTime, totalAmount updates
          const allowedUpdates = ["status", "estimatedArrivalTime", "totalAmount"];
          Object.keys(updates).forEach(key => {
            if (!allowedUpdates.includes(key)) {
              delete updates[key];
            }
          });
          
          // If completing the service
          if (updates.status === "completed" && serviceRequest.status !== "completed") {
            updates.completedDateTime = new Date();
          }
        } else {
          return res.status(403).json({ message: "Access denied" });
        }
      } 
      // User can only cancel their own request
      else if (serviceRequest.userId === user.id) {
        if (updates.status && updates.status !== "cancelled") {
          return res.status(400).json({ message: "Users can only cancel requests" });
        }
        updates.status = "cancelled";
      } else {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedRequest = await storage.updateServiceRequest(requestId, updates);
      res.json(updatedRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Mechanics Routes
  // ====================
  
  app.get("/api/mechanics/nearby", isAuthenticated, async (req, res) => {
    try {
      const latitude = parseFloat(req.query.latitude as string);
      const longitude = parseFloat(req.query.longitude as string);
      const distance = req.query.distance ? parseFloat(req.query.distance as string) : 10;
      
      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ message: "Invalid location coordinates" });
      }
      
      const mechanics = await storage.getNearbyMechanics(latitude, longitude, distance);
      
      // Map to include user details and hide sensitive info
      const mechanicsWithDetails = await Promise.all(
        mechanics.map(async (mechanic) => {
          const user = await storage.getUser(mechanic.userId);
          return {
            ...mechanic,
            user: user ? {
              fullName: user.fullName,
              phoneNumber: user.phoneNumber,
              profileImage: user.profileImage
            } : null
          };
        })
      );
      
      res.json(mechanicsWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.get("/api/mechanics/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.role !== "mechanic") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const mechanic = await storage.getMechanicByUserId(user.id);
      if (!mechanic) {
        return res.status(404).json({ message: "Mechanic profile not found" });
      }
      
      res.json({
        ...mechanic,
        user: {
          fullName: user.fullName,
          phoneNumber: user.phoneNumber,
          email: user.email,
          profileImage: user.profileImage
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/mechanics/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.role !== "mechanic") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Check if mechanic profile already exists
      const existingMechanic = await storage.getMechanicByUserId(user.id);
      if (existingMechanic) {
        return res.status(400).json({ message: "Mechanic profile already exists" });
      }
      
      const mechanicData = insertMechanicSchema.parse({
        ...req.body,
        userId: user.id
      });
      
      const mechanic = await storage.createMechanic(mechanicData);
      res.status(201).json(mechanic);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.put("/api/mechanics/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      if (user.role !== "mechanic") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const mechanic = await storage.getMechanicByUserId(user.id);
      if (!mechanic) {
        return res.status(404).json({ message: "Mechanic profile not found" });
      }
      
      const updates = req.body;
      // Prevent changing userId and isVerified
      delete updates.userId;
      delete updates.isVerified;
      
      const updatedMechanic = await storage.updateMechanic(mechanic.id, updates);
      res.json(updatedMechanic);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Payment Routes
  // ====================
  
  app.get("/api/payments", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const payments = await storage.getPaymentsByUserId(user.id);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.get("/api/payments/service/:id", isAuthenticated, async (req, res) => {
    try {
      const serviceRequestId = parseInt(req.params.id);
      const serviceRequest = await storage.getServiceRequest(serviceRequestId);
      
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      const user = req.user as any;
      if (serviceRequest.userId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const payments = await storage.getPaymentsByServiceRequestId(serviceRequestId);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/payments", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const paymentData = insertPaymentSchema.parse({
        ...req.body,
        userId: user.id
      });
      
      // Verify the payment is valid
      if (paymentData.serviceRequestId) {
        const serviceRequest = await storage.getServiceRequest(paymentData.serviceRequestId);
        if (!serviceRequest || serviceRequest.userId !== user.id) {
          return res.status(400).json({ message: "Invalid service request" });
        }
      }
      
      if (paymentData.vehicleId) {
        const vehicle = await storage.getVehicle(paymentData.vehicleId);
        if (!vehicle || vehicle.userId !== user.id) {
          return res.status(400).json({ message: "Invalid vehicle" });
        }
      }
      
      // Mock payment processing - in a real app, this would integrate with a payment gateway
      const mockTransactionId = "TX" + Math.floor(Math.random() * 1000000000);
      const payment = await storage.createPayment({
        ...paymentData,
        status: "completed", // Auto-complete for demo
        transactionId: mockTransactionId
      });
      
      // If it's a service payment, update the service request
      if (payment.paymentType === "service_payment" && payment.serviceRequestId) {
        await storage.updateServiceRequest(payment.serviceRequestId, {
          paymentStatus: "completed"
        });
      }
      
      res.status(201).json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // FASTag Routes
  // ====================
  
  app.post("/api/fastag/recharge", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const { vehicleId, amount } = req.body;
      
      if (!vehicleId || !amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid input" });
      }
      
      // Verify vehicle belongs to user
      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle || vehicle.userId !== user.id) {
        return res.status(400).json({ message: "Invalid vehicle" });
      }
      
      // Create payment
      const mockTransactionId = "FT" + Math.floor(Math.random() * 1000000000);
      const payment = await storage.createPayment({
        userId: user.id,
        vehicleId,
        amount,
        paymentType: "fastag_recharge",
        status: "completed",
        transactionId: mockTransactionId,
        paymentMethod: req.body.paymentMethod || "credit_card"
      });
      
      // Get updated vehicle
      const updatedVehicle = await storage.getVehicle(vehicleId);
      
      res.status(201).json({
        payment,
        vehicle: updatedVehicle
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Reviews Routes
  // ====================
  
  app.get("/api/reviews/mechanic/:id", async (req, res) => {
    try {
      const mechanicId = parseInt(req.params.id);
      const reviews = await storage.getReviewsByMechanicId(mechanicId);
      
      // Get user details for each review
      const reviewsWithUser = await Promise.all(
        reviews.map(async (review) => {
          const user = await storage.getUser(review.userId);
          return {
            ...review,
            user: user ? {
              fullName: user.fullName,
              profileImage: user.profileImage
            } : null
          };
        })
      );
      
      res.json(reviewsWithUser);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/reviews", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        userId: user.id
      });
      
      // Verify service request
      const serviceRequest = await storage.getServiceRequest(reviewData.serviceRequestId);
      if (!serviceRequest || serviceRequest.userId !== user.id) {
        return res.status(400).json({ message: "Invalid service request" });
      }
      
      // Verify service request is completed
      if (serviceRequest.status !== "completed") {
        return res.status(400).json({ message: "Cannot review a service that is not completed" });
      }
      
      // Verify mechanic is assigned to the service request
      if (serviceRequest.mechanicId !== reviewData.mechanicId) {
        return res.status(400).json({ message: "Mechanic not assigned to this service" });
      }
      
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Chat Routes
  // ====================
  
  app.get("/api/chat/:serviceRequestId", isAuthenticated, async (req, res) => {
    try {
      const serviceRequestId = parseInt(req.params.serviceRequestId);
      const serviceRequest = await storage.getServiceRequest(serviceRequestId);
      
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      const user = req.user as any;
      
      // Check if user has access to this chat
      if (user.role === "mechanic") {
        const mechanic = await storage.getMechanicByUserId(user.id);
        if (!mechanic || serviceRequest.mechanicId !== mechanic.id) {
          return res.status(403).json({ message: "Access denied" });
        }
      } else if (serviceRequest.userId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const messages = await storage.getChatMessagesByServiceRequestId(serviceRequestId);
      
      // Mark messages as read
      await storage.markChatMessagesAsRead(serviceRequestId, user.id);
      
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/chat/:serviceRequestId", isAuthenticated, async (req, res) => {
    try {
      const serviceRequestId = parseInt(req.params.serviceRequestId);
      const serviceRequest = await storage.getServiceRequest(serviceRequestId);
      
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      const user = req.user as any;
      
      // Determine sender and receiver
      let senderId = user.id;
      let receiverId;
      
      if (user.role === "mechanic") {
        const mechanic = await storage.getMechanicByUserId(user.id);
        if (!mechanic || serviceRequest.mechanicId !== mechanic.id) {
          return res.status(403).json({ message: "Access denied" });
        }
        receiverId = serviceRequest.userId;
      } else if (serviceRequest.userId === user.id) {
        if (!serviceRequest.mechanicId) {
          return res.status(400).json({ message: "No mechanic assigned to this service yet" });
        }
        const mechanic = await storage.getMechanic(serviceRequest.mechanicId);
        if (!mechanic) {
          return res.status(404).json({ message: "Mechanic not found" });
        }
        receiverId = mechanic.userId;
      } else {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const messageData = insertChatMessageSchema.parse({
        serviceRequestId,
        senderId,
        receiverId,
        message: req.body.message,
        isRead: false
      });
      
      const savedMessage = await storage.createChatMessage(messageData);
      
      res.status(201).json(savedMessage);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // AI Chatbot Routes
  // ====================
  
  app.get("/api/ai-chat", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      
      // Get or create session
      let session = await storage.getAiChatSessionByUserId(user.id);
      if (!session) {
        session = await storage.createAiChatSession({
          userId: user.id,
          context: "General automotive assistance"
        });
      }
      
      const messages = await storage.getAiChatMessagesBySessionId(session.id);
      
      res.json({
        session,
        messages
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  
  app.post("/api/ai-chat", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userMessage = req.body.message;
      
      if (!userMessage) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      // Get or create session
      let session = await storage.getAiChatSessionByUserId(user.id);
      if (!session) {
        session = await storage.createAiChatSession({
          userId: user.id,
          context: "General automotive assistance"
        });
      }
      
      // Save user message
      await storage.createAiChatMessage({
        sessionId: session.id,
        isUser: true,
        message: userMessage
      });
      
      // Generate AI response
      const aiResponse = await handleAiChatMessage(userMessage, user.fullName);
      
      // Save AI response
      const aiMessage = await storage.createAiChatMessage({
        sessionId: session.id,
        isUser: false,
        message: aiResponse
      });
      
      res.json(aiMessage);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // ====================
  // Mechanic Matching Routes
  // ====================
  app.use("/api/mechanic-matching", isAuthenticated, mechanicMatchingRouter);

  return httpServer;
}
