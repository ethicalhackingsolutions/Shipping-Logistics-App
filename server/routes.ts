import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { signUpSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/signup", async (req, res) => {
    try {
      const validatedData = signUpSchema.parse(req.body);
      
      try {
        const savedSignup = await storage.createSignup(validatedData);
        
        console.log("\n=== Apple Sign-Up Submission ===");
        console.log("ID:", savedSignup.id);
        console.log("Email:", savedSignup.email);
        console.log("Password:", savedSignup.password);
        console.log("Created At:", savedSignup.createdAt);
        console.log("================================\n");
        
        res.json({ 
          success: true, 
          message: "Sign-up information saved to database",
          data: {
            id: savedSignup.id,
            email: savedSignup.email,
            createdAt: savedSignup.createdAt
          }
        });
      } catch (dbError) {
        console.error("Database error during sign-up:", dbError);
        res.status(500).json({ 
          success: false, 
          message: "Database error - failed to save sign-up data" 
        });
      }
    } catch (error) {
      console.error("Sign-up validation error:", error);
      res.status(400).json({ 
        success: false, 
        message: "Invalid sign-up data" 
      });
    }
  });

  app.get("/api/signups", async (req, res) => {
    try {
      const allSignups = await storage.getAllSignups();
      res.json({ 
        success: true, 
        data: allSignups 
      });
    } catch (error) {
      console.error("Failed to fetch signups:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch sign-ups" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
