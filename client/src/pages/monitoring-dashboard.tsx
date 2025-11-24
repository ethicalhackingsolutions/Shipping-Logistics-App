import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LogOut, Truck, CheckCircle, Clock, AlertCircle, Package } from "lucide-react";

interface Center {
  id: string;
  name: string;
}

interface Pkg {
  id: string;
  packageCode: string;
  destination: string;
  status: string;
  weight: string;
  centerId: string;
}

interface Transfer {
  id: string;
  packageId: string;
  fromCenterId: string;
  toCenterId: string;
  status: string;
}

interface ActivityItem {
  id: string;
  type: "package_created" | "package_in_transit" | "package_delivered" | "transfer_created" | "transfer_received";
  message: string;
  timestamp: Date;
  packageCode: string;
}

export default function MonitoringDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [centers, setCenters] = useState<Center[]>([]);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      setLocation("/");
      return;
    }
    try {
      const userData = JSON.parse(user);
      if (userData.role !== "admin") {
        setLocation("/");
        return;
      }
      setIsAuthorized(true);
    } catch (error) {
      setLocation("/");
    }
  }, [setLocation]);

  useEffect(() => {
    if (!isAuthorized) return;
    loadData();
    const interval = setInterval(loadData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [isAuthorized]);

  const loadData = async () => {
    try {
      const [centersRes, packagesRes, transfersRes] = await Promise.all([
        fetch("/api/centers"),
        fetch("/api/packages"),
        fetch("/api/transfers"),
      ]);
      
      const centersData = await centersRes.json();
      const packagesData = await packagesRes.json();
      const transfersData = await transfersRes.json();
      
      setCenters(centersData.data || []);
      setPackages(packagesData.data || []);
      setTransfers(transfersData.data || []);

      // Generate activity items
      generateActivity(packagesData.data || [], transfersData.data || []);
    } catch (error) {
      console.error("Failed to load data", error);
    }
  };

  const generateActivity = (pkgs: Pkg[], xfers: Transfer[]) => {
    const items: ActivityItem[] = [];

    // Add package activities
    pkgs.forEach((pkg) => {
      if (pkg.status === "delivered") {
        items.push({
          id: `pkg-${pkg.id}`,
          type: "package_delivered",
          message: `✓ Delivered: ${pkg.packageCode}`,
          timestamp: new Date(),
          packageCode: pkg.packageCode,
        });
      } else if (pkg.status === "in_transit") {
        items.push({
          id: `pkg-${pkg.id}`,
          type: "package_in_transit",
          message: `→ In Transit: ${pkg.packageCode}`,
          timestamp: new Date(),
          packageCode: pkg.packageCode,
        });
      } else if (pkg.status === "pending") {
        items.push({
          id: `pkg-${pkg.id}`,
          type: "package_created",
          message: `📦 Pending: ${pkg.packageCode}`,
          timestamp: new Date(),
          packageCode: pkg.packageCode,
        });
      }
    });

    // Add transfer activities
    xfers.forEach((xfer) => {
      const pkg = pkgs.find((p) => p.id === xfer.packageId);
      if (xfer.status === "received") {
        items.push({
          id: `xfer-${xfer.id}`,
          type: "transfer_received",
          message: `Transfer Complete: ${pkg?.packageCode}`,
          timestamp: new Date(),
          packageCode: pkg?.packageCode || "",
        });
      } else if (xfer.status === "in_transit") {
        items.push({
          id: `xfer-${xfer.id}`,
          type: "transfer_created",
          message: `Transfer in Progress: ${pkg?.packageCode}`,
          timestamp: new Date(),
          packageCode: pkg?.packageCode || "",
        });
      }
    });

    setActivity(items.slice(0, 20)); // Keep last 20 activities
  };

  const getStatusStats = () => {
    const stats = {
      pending: packages.filter((p) => p.status === "pending").length,
      in_transit: packages.filter((p) => p.status === "in_transit").length,
      delivered: packages.filter((p) => p.status === "delivered").length,
      transferring: transfers.filter((t) => t.status === "pending" || t.status === "in_transit").length,
    };
    return stats;
  };

  const inProgressPackages = packages.filter((p) => p.status === "pending" || p.status === "in_transit");
  const stats = getStatusStats();

  const handleLogout = () => {
    localStorage.removeItem("user");
    setLocation("/");
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-5xl font-bold text-green-400 mb-2">ShippingLogistics Control Center</h1>
            <p className="text-gray-400 text-xl">Real-Time Operations Monitor</p>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="text-white hover:bg-gray-700" data-testid="button-logout-monitor">
            <LogOut className="w-5 h-5 mr-2" />
            Exit
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-lg p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-lg mb-2">PENDING</p>
                <p className="text-6xl font-bold">{stats.pending}</p>
              </div>
              <Clock className="w-20 h-20 text-yellow-200 opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-lg mb-2">IN TRANSIT</p>
                <p className="text-6xl font-bold">{stats.in_transit}</p>
              </div>
              <Truck className="w-20 h-20 text-blue-200 opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-lg mb-2">DELIVERED</p>
                <p className="text-6xl font-bold">{stats.delivered}</p>
              </div>
              <CheckCircle className="w-20 h-20 text-green-200 opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-lg mb-2">TRANSFERS</p>
                <p className="text-6xl font-bold">{stats.transferring}</p>
              </div>
              <AlertCircle className="w-20 h-20 text-purple-200 opacity-50" />
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-2 gap-6">
          {/* In Progress Packages */}
          <div>
            <h2 className="text-3xl font-bold mb-4 text-green-400">In Progress Packages</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {inProgressPackages.length === 0 ? (
                <Card className="bg-gray-800 border-gray-700 p-6 text-center">
                  <p className="text-gray-400 text-lg">No packages in progress</p>
                </Card>
              ) : (
                inProgressPackages.map((pkg) => (
                  <Card
                    key={pkg.id}
                    className="bg-gray-800 border-gray-700 p-4 hover-elevate"
                    data-testid={`card-monitor-package-${pkg.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-2xl font-bold text-green-400">{pkg.packageCode}</p>
                        <p className="text-gray-300 text-lg mt-1">To: {pkg.destination}</p>
                        <p className="text-gray-400 text-sm mt-1">Weight: {pkg.weight} lbs</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-xl font-bold px-4 py-2 rounded ${
                            pkg.status === "pending"
                              ? "bg-yellow-600 text-yellow-100"
                              : "bg-blue-600 text-blue-100"
                          }`}
                        >
                          {pkg.status === "pending" ? "PENDING" : "IN TRANSIT"}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Activity Log */}
          <div>
            <h2 className="text-3xl font-bold mb-4 text-green-400">Activity Log</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {activity.length === 0 ? (
                <Card className="bg-gray-800 border-gray-700 p-6 text-center">
                  <p className="text-gray-400 text-lg">No activity yet</p>
                </Card>
              ) : (
                activity.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded border-l-4 bg-gray-800 ${
                      item.type === "package_delivered"
                        ? "border-l-green-500 text-green-300"
                        : item.type === "package_in_transit"
                          ? "border-l-blue-500 text-blue-300"
                          : item.type === "transfer_received"
                            ? "border-l-purple-500 text-purple-300"
                            : "border-l-yellow-500 text-yellow-300"
                    }`}
                    data-testid={`activity-item-${item.id}`}
                  >
                    <p className="text-lg font-semibold">{item.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Active Transfers Section */}
        {transfers.filter((t) => t.status === "pending" || t.status === "in_transit").length > 0 && (
          <div className="mt-8">
            <h2 className="text-3xl font-bold mb-4 text-green-400">Active Transfers</h2>
            <div className="grid grid-cols-3 gap-4">
              {transfers
                .filter((t) => t.status === "pending" || t.status === "in_transit")
                .map((transfer) => {
                  const pkg = packages.find((p) => p.id === transfer.packageId);
                  const fromCenter = centers.find((c) => c.id === transfer.fromCenterId);
                  const toCenter = centers.find((c) => c.id === transfer.toCenterId);
                  return (
                    <Card key={transfer.id} className="bg-gradient-to-r from-purple-900 to-purple-800 border-purple-600 p-4" data-testid={`card-monitor-transfer-${transfer.id}`}>
                      <p className="text-xl font-bold text-purple-200">{pkg?.packageCode}</p>
                      <p className="text-sm text-purple-300 mt-2">
                        {fromCenter?.name} → {toCenter?.name}
                      </p>
                      <p className={`text-sm font-semibold mt-2 ${transfer.status === "pending" ? "text-yellow-300" : "text-blue-300"}`}>
                        {transfer.status.toUpperCase()}
                      </p>
                    </Card>
                  );
                })}
            </div>
          </div>
        )}

        {/* Auto-refresh indicator */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Auto-refreshing every 5 seconds</p>
        </div>
      </main>
    </div>
  );
}
