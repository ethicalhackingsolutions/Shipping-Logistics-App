import { type User, type InsertUser, type DistributionCenter, type InsertCenter, type Package, type InsertPackage, type Order, type InsertOrder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  deleteUser(id: string): Promise<boolean>;
  getCenters(): Promise<DistributionCenter[]>;
  getCenter(id: string): Promise<DistributionCenter | undefined>;
  createCenter(center: InsertCenter): Promise<DistributionCenter>;
  updateCenter(id: string, center: Partial<InsertCenter>): Promise<DistributionCenter | undefined>;
  deleteCenter(id: string): Promise<boolean>;
  getPackages(): Promise<Package[]>;
  getPackagesByCenter(centerId: string): Promise<Package[]>;
  getPackage(id: string): Promise<Package | undefined>;
  createPackage(pkg: InsertPackage): Promise<Package>;
  updatePackage(id: string, pkg: Partial<InsertPackage>): Promise<Package | undefined>;
  assignPackageToDriver(packageId: string, driverId: string): Promise<Package | undefined>;
  confirmDelivery(packageId: string, photoData: string): Promise<Package | undefined>;
  getPackageByCode(packageCode: string): Promise<Package | undefined>;
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private centers: Map<string, DistributionCenter>;
  private packages: Map<string, Package>;
  private orders: Map<string, Order>;

  constructor() {
    this.users = new Map();
    this.centers = new Map();
    this.packages = new Map();
    this.orders = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, role: "driver" };
    this.users.set(id, user);
    return user;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getCenters(): Promise<DistributionCenter[]> {
    return Array.from(this.centers.values());
  }

  async getCenter(id: string): Promise<DistributionCenter | undefined> {
    return this.centers.get(id);
  }

  async createCenter(center: InsertCenter): Promise<DistributionCenter> {
    const id = randomUUID();
    const newCenter: DistributionCenter = {
      ...center,
      id,
      createdAt: new Date(),
    };
    this.centers.set(id, newCenter);
    return newCenter;
  }

  async updateCenter(id: string, center: Partial<InsertCenter>): Promise<DistributionCenter | undefined> {
    const existing = this.centers.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...center };
    this.centers.set(id, updated);
    return updated;
  }

  async deleteCenter(id: string): Promise<boolean> {
    return this.centers.delete(id);
  }

  async getPackages(): Promise<Package[]> {
    return Array.from(this.packages.values());
  }

  async getPackagesByCenter(centerId: string): Promise<Package[]> {
    return Array.from(this.packages.values()).filter(
      (pkg) => pkg.centerId === centerId,
    );
  }

  async getPackage(id: string): Promise<Package | undefined> {
    return this.packages.get(id);
  }

  async createPackage(pkg: InsertPackage & { packageCode: string }): Promise<Package> {
    const id = randomUUID();
    const newPackage: any = {
      ...pkg,
      id,
      packageCode: pkg.packageCode,
      status: pkg.status || "pending",
      assignedDriverId: pkg.assignedDriverId || null,
      deliveryPhoto: pkg.deliveryPhoto || null,
      deliveryConfirmed: pkg.deliveryConfirmed || null,
      createdAt: new Date(),
    };
    this.packages.set(id, newPackage);
    return newPackage;
  }

  async updatePackage(id: string, pkg: Partial<InsertPackage>): Promise<Package | undefined> {
    const existing = this.packages.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...pkg };
    this.packages.set(id, updated);
    return updated;
  }

  async assignPackageToDriver(packageId: string, driverId: string): Promise<Package | undefined> {
    const pkg = this.packages.get(packageId);
    if (!pkg) return undefined;
    pkg.assignedDriverId = driverId;
    pkg.status = "in_transit";
    this.packages.set(packageId, pkg);
    return pkg;
  }

  async confirmDelivery(packageId: string, photoData: string): Promise<Package | undefined> {
    const pkg = this.packages.get(packageId);
    if (!pkg) return undefined;
    pkg.status = "delivered";
    pkg.deliveryPhoto = photoData;
    pkg.deliveryConfirmed = new Date();
    this.packages.set(packageId, pkg);
    return pkg;
  }

  async getPackageByCode(packageCode: string): Promise<Package | undefined> {
    return Array.from(this.packages.values()).find((p) => p.packageCode === packageCode);
  }

  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = {
      ...order,
      id,
      status: order.status || "pending",
      createdAt: new Date(),
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }
}

export const storage = new MemStorage();
