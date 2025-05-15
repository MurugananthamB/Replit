import { Express, Request, Response } from "express";
import { z } from "zod";
import { insertUserSchema } from "@shared/schema";
import { storage } from "../storage";
import passport from "passport";

// Login credentials schema
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export default function registerAuthRoutes(app: Express) {

  // ====================
  // Auth Routes
  // ====================
  
  // Debug route to help with authentication issues
  app.get("/api/auth/login-debug", async (req, res) => {
    console.log("Starting debug login process");
    
    try {
      // Fetch a test user from the database and log them in directly
      const user = await storage.getUserByUsername("testuser");
      
      if (!user) {
        console.log("Debug login failed: Test user not found");
        return res.status(404).json({ message: "Test user not found" });
      }
      
      console.log("Debug login found user:", JSON.stringify({ 
        id: user.id, 
        username: user.username
      }));
      
      return req.login(user, (err) => {
        if (err) {
          console.log("Debug login failed: Error during login", err);
          return res.status(500).json({ message: "Error logging in debug user", error: err.message });
        }
        
        console.log("Debug login successful. Session ID:", req.sessionID);
        
        return res.json({ 
          message: "Debug login successful", 
          user: { ...user, password: undefined },
          sessionID: req.sessionID,
          authenticated: req.isAuthenticated(),
          session: req.session
        });
      });
    } catch (err) {
      console.log("Debug login caught error:", err);
      res.status(500).json({ message: "Error in debug login process", error: err.message });
    }
  });
  
  app.post("/api/auth/login", (req, res, next) => {
    try {
      const credentials = loginSchema.parse(req.body);
      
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
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.format() });
      }
      res.status(500).json({ message: "Server error" });
    }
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

  // Profile routes are defined in the main routes file
}