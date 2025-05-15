import { Express, Request, Response } from "express";
import { z } from "zod";
import { insertVehicleSchema } from "@shared/schema";
import { storage } from "../storage";

export default function registerVehicleRoutes(app: Express, isAuthenticated: (req: Request, res: Response, next: any) => void) {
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
}