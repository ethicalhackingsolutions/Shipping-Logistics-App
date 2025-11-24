import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("driver"), // admin or driver
});

export const distributionCenters = pgTable("distribution_centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: numeric("latitude").notNull(),
  longitude: numeric("longitude").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const packages = pgTable("packages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  packageCode: text("package_code").notNull().unique(), // SL-[Center name]-[5 digits]
  centerId: varchar("center_id").notNull(),
  destination: text("destination").notNull(),
  destinationLat: numeric("destination_lat").notNull(),
  destinationLng: numeric("destination_lng").notNull(),
  weight: numeric("weight").notNull(),
  status: text("status").notNull().default("pending"), // pending, in_transit, delivered
  assignedDriverId: varchar("assigned_driver_id"),
  deliveryPhoto: text("delivery_photo"), // Base64 encoded photo
  deliveryConfirmed: timestamp("delivery_confirmed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  packageId: varchar("package_id").notNull(),
  customerId: text("customer_id").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const transfers = pgTable("transfers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  packageId: varchar("package_id").notNull(),
  fromCenterId: varchar("from_center_id").notNull(),
  toCenterId: varchar("to_center_id").notNull(),
  status: text("status").notNull().default("pending"), // pending, in_transit, received
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCenterSchema = createInsertSchema(distributionCenters).omit({
  id: true,
  createdAt: true,
}).extend({
  latitude: z.union([z.string(), z.number()]).transform((val) => String(val)),
  longitude: z.union([z.string(), z.number()]).transform((val) => String(val)),
});

export const insertPackageSchema = createInsertSchema(packages).omit({
  id: true,
  createdAt: true,
  packageCode: true,
}).extend({
  centerId: z.string(),
  destination: z.string(),
  destinationLat: z.union([z.string(), z.number()]).transform((val) => String(val)),
  destinationLng: z.union([z.string(), z.number()]).transform((val) => String(val)),
  weight: z.union([z.string(), z.number()]).transform((val) => String(val)),
  status: z.string().default("pending"),
  assignedDriverId: z.string().optional().nullable(),
  deliveryPhoto: z.string().optional().nullable(),
  deliveryConfirmed: z.date().optional().nullable(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export const insertTransferSchema = createInsertSchema(transfers).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type DistributionCenter = typeof distributionCenters.$inferSelect;
export type InsertCenter = z.infer<typeof insertCenterSchema>;
export type Package = typeof packages.$inferSelect;
export type InsertPackage = z.infer<typeof insertPackageSchema>;

export interface PackageWithCode extends Package {
  packageCode: string;
}
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Transfer = typeof transfers.$inferSelect;
export type InsertTransfer = z.infer<typeof insertTransferSchema>;
