# ShippingLogistics - Employee Portal

## Overview

A frontend shipping logistics management application for employees with role-based access. Admin users can manage distribution centers, packages, and orders. Truck drivers can view centers, select packages for pickup, and automatically generate Google Maps routes.

## Project Features

### Authentication
- Login page with hardcoded admin credentials (user: ansobasw, pass: bearseatbeets1!)
- Role-based access control (admin vs driver)

### Admin Dashboard
- Manage distribution centers (CRUD operations)
- Create and manage packages at each center
- View order status
- Responsive admin interface

### Driver Dashboard
- View all distribution centers
- Select a center to see available packages
- Multi-select packages for pickup
- Automatic Google Maps route generation with selected destinations

### Design
- Light green color scheme (#229E3A primary)
- Modern Apple-style typography
- Clean, minimalist interface
- Responsive design for desktop and mobile

## Architecture

### Frontend
- React 18 with TypeScript
- Vite for build and dev server
- Wouter for client-side routing
- shadcn/ui components
- Tailwind CSS for styling
- Google Maps integration via direct API

### Backend
- Express.js server
- In-memory storage (can be migrated to PostgreSQL)
- RESTful API with /api prefix
- Hardcoded admin authentication

### Database Schema (Ready for PostgreSQL Migration)
- users: id, username, password, role
- distribution_centers: id, name, address, latitude, longitude
- packages: id, centerId, destination, destinationLat, destinationLng, weight, status, assignedDriverId
- orders: id, packageId, customerId, status

## API Endpoints
- POST /api/auth/login - User authentication
- GET/POST /api/centers - Distribution center CRUD
- PATCH /api/centers/:id - Update center
- DELETE /api/centers/:id - Delete center
- GET /api/packages - Get all packages
- GET /api/centers/:centerId/packages - Get packages by center
- POST /api/packages - Create package
- PATCH /api/packages/:id/assign - Assign package to driver
- GET/POST /api/orders - Order management

## Running the Project
```bash
npm run dev    # Start development server (Express + Vite)
npm run build  # Build for production
npm start      # Run production server
```

## Future Enhancements
- Database migration to PostgreSQL using Drizzle
- Session management with express-session
- Real-time updates with WebSockets
- Package photo capture
- Delivery signature collection
- Advanced route optimization
