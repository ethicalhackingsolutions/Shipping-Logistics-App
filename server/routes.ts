import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCenterSchema, insertPackageSchema, insertOrderSchema, insertTransferSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    
    // Hardcoded admin credentials
    if (username === "ansobasw" && password === "bearseatbeets1!") {
      const user = {
        id: "admin-1",
        username: "ansobasw",
        role: "admin",
      };
      return res.json({ success: true, user });
    }
    
    // Check database for driver users
    const user = await storage.getUserByUsername(username);
    if (user && password === user.password) {
      return res.json({ success: true, user: { id: user.id, username: user.username, role: user.role } });
    }
    
    res.status(401).json({ success: false, message: "Invalid credentials" });
  });

  // Centers - Admin Only
  app.get("/api/centers", async (req, res) => {
    const centers = await storage.getCenters();
    res.json({ success: true, data: centers });
  });

  app.post("/api/centers", async (req, res) => {
    try {
      const data = insertCenterSchema.parse(req.body);
      const center = await storage.createCenter(data);
      res.json({ success: true, data: center });
    } catch (error: any) {
      console.error("Center validation error:", error);
      res.status(400).json({ success: false, message: "Invalid data", error: error.message });
    }
  });

  app.patch("/api/centers/:id", async (req, res) => {
    try {
      const updated = await storage.updateCenter(req.params.id, req.body);
      if (!updated) return res.status(404).json({ success: false });
      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(400).json({ success: false });
    }
  });

  app.delete("/api/centers/:id", async (req, res) => {
    const success = await storage.deleteCenter(req.params.id);
    res.json({ success });
  });

  // Packages
  app.get("/api/packages", async (req, res) => {
    const packages = await storage.getPackages();
    res.json({ success: true, data: packages });
  });

  app.get("/api/centers/:centerId/packages", async (req, res) => {
    const packages = await storage.getPackagesByCenter(req.params.centerId);
    res.json({ success: true, data: packages });
  });

  app.post("/api/packages", async (req, res) => {
    try {
      const data = insertPackageSchema.parse(req.body);
      
      // Generate package code: SL-[Center name]-[5 random digits]
      const center = await storage.getCenter(data.centerId);
      if (!center) {
        return res.status(400).json({ success: false, message: "Center not found" });
      }
      
      const randomDigits = Math.floor(10000 + Math.random() * 90000);
      const centerName = center.name.replace(/\s+/g, "").substring(0, 10).toUpperCase();
      const packageCode = `SL-${centerName}-${randomDigits}`;
      
      const pkg = await storage.createPackage({ ...data, packageCode });
      res.json({ success: true, data: pkg });
    } catch (error: any) {
      console.error("Package validation error:", error);
      res.status(400).json({ success: false, message: "Invalid data", error: error.message });
    }
  });

  app.patch("/api/packages/:id/assign", async (req, res) => {
    try {
      const { driverId } = req.body;
      const pkg = await storage.assignPackageToDriver(req.params.id, driverId);
      if (!pkg) return res.status(404).json({ success: false });
      res.json({ success: true, data: pkg });
    } catch (error) {
      res.status(400).json({ success: false });
    }
  });

  // Orders
  app.get("/api/orders", async (req, res) => {
    const orders = await storage.getOrders();
    res.json({ success: true, data: orders });
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const data = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(data);
      res.json({ success: true, data: order });
    } catch (error) {
      res.status(400).json({ success: false, message: "Invalid data" });
    }
  });

  // Employees (Drivers)
  app.get("/api/employees", async (req, res) => {
    const users = await storage.getUsers();
    const employees = users.filter((u) => u.role === "driver").map((u) => ({
      id: u.id,
      username: u.username,
      role: u.role,
    }));
    res.json({ success: true, data: employees });
  });

  app.post("/api/employees", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ success: false, message: "Username and password required" });
      }
      
      // Check if username already exists
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ success: false, message: "Username already exists" });
      }

      const employee = await storage.createUser({ username, password });
      res.json({
        success: true,
        data: {
          id: employee.id,
          username: employee.username,
          role: employee.role,
        },
      });
    } catch (error) {
      res.status(400).json({ success: false, message: "Failed to create employee" });
    }
  });

  app.delete("/api/employees/:id", async (req, res) => {
    const success = await storage.deleteUser(req.params.id);
    res.json({ success });
  });

  // Delivery Confirmation
  app.post("/api/packages/:id/confirm-delivery", async (req, res) => {
    try {
      const { photoData } = req.body;
      if (!photoData) {
        return res.status(400).json({ success: false, message: "Photo required" });
      }
      const pkg = await storage.confirmDelivery(req.params.id, photoData);
      if (!pkg) return res.status(404).json({ success: false });
      res.json({ success: true, data: pkg });
    } catch (error) {
      res.status(400).json({ success: false, message: "Failed to confirm delivery" });
    }
  });

  // Client Portal - Get Package by Code
  app.get("/api/packages/code/:packageCode", async (req, res) => {
    try {
      const pkg = await storage.getPackageByCode(req.params.packageCode);
      if (!pkg) {
        return res.status(404).json({ success: false, message: "Package not found" });
      }
      res.json({ success: true, data: pkg });
    } catch (error) {
      res.status(400).json({ success: false, message: "Failed to retrieve package" });
    }
  });

  // Transfers
  app.get("/api/transfers", async (req, res) => {
    const transfers = await storage.getTransfers();
    res.json({ success: true, data: transfers });
  });

  app.post("/api/transfers", async (req, res) => {
    try {
      const data = insertTransferSchema.parse(req.body);
      const transfer = await storage.createTransfer(data);
      res.json({ success: true, data: transfer });
    } catch (error: any) {
      console.error("Transfer validation error:", error);
      res.status(400).json({ success: false, message: "Invalid data", error: error.message });
    }
  });

  app.patch("/api/transfers/:id", async (req, res) => {
    try {
      const updated = await storage.updateTransfer(req.params.id, req.body);
      if (!updated) return res.status(404).json({ success: false });
      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(400).json({ success: false });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
