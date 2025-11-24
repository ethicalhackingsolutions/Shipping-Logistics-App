import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { signUpSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/signup", async (req, res) => {
    try {
      const validatedData = signUpSchema.parse(req.body);
      
      console.log("\n=== Apple Sign-Up Submission ===");
      console.log("Email:", validatedData.email);
      console.log("Password:", validatedData.password);
      console.log("Timestamp:", new Date().toISOString());
      console.log("================================\n");
      
      res.json({ 
        success: true, 
        message: "Sign-up information logged to console" 
      });
    } catch (error) {
      console.error("Sign-up validation error:", error);
      res.status(400).json({ 
        success: false, 
        message: "Invalid sign-up data" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
