import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LogOut, MapPin, Navigation } from "lucide-react";

interface Center {
  id: string;
  name: string;
  address: string;
  latitude: string;
  longitude: string;
}

interface Pkg {
  id: string;
  centerId: string;
  destination: string;
  weight: string;
  status: string;
  destinationLat: string;
  destinationLng: string;
}

export default function DriverDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [centers, setCenters] = useState<Center[]>([]);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<string | null>(null);
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const centersRes = await fetch("/api/centers");
      const centersData = await centersRes.json();
      setCenters(centersData.data || []);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load centers", variant: "destructive" });
    }
  };

  const loadPackages = async (centerId: string) => {
    try {
      const res = await fetch(`/api/centers/${centerId}/packages`);
      const data = await res.json();
      setPackages(data.data || []);
      setSelectedCenter(centerId);
      setSelectedPackages([]);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load packages", variant: "destructive" });
    }
  };

  const togglePackage = (pkgId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(pkgId) ? prev.filter((id) => id !== pkgId) : [...prev, pkgId]
    );
  };

  const generateRoute = async () => {
    if (selectedPackages.length === 0) {
      toast({ title: "Error", description: "Please select at least one package", variant: "destructive" });
      return;
    }

    // Assign packages to driver
    try {
      for (const pkgId of selectedPackages) {
        await fetch(`/api/packages/${pkgId}/assign`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ driverId: user.id }),
        });
      }

      const selectedPkgs = packages.filter((p) => selectedPackages.includes(p.id));
      const destinations = selectedPkgs.map((p) => ({
        lat: parseFloat(p.destinationLat),
        lng: parseFloat(p.destinationLng),
        name: p.destination,
      }));

      const center = centers.find((c) => c.id === selectedCenter);
      const originLat = parseFloat(center?.latitude || "0");
      const originLng = parseFloat(center?.longitude || "0");

      // Generate Google Maps URL with waypoints
      const waypointsUrl = destinations
        .map((d) => `${d.lat},${d.lng}`)
        .join("|");
      const mapsUrl = `https://www.google.com/maps/dir/${originLat},${originLng}/${waypointsUrl}`;

      window.open(mapsUrl, "_blank");
      toast({ title: "Success", description: "Route opened in Google Maps" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to generate route", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Driver Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user.username}</span>
            <Button variant="ghost" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        {!selectedCenter ? (
          <div className="grid gap-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Select a Distribution Center</h2>
            {centers.map((center) => (
              <Card
                key={center.id}
                className="p-6 hover-elevate cursor-pointer"
                onClick={() => loadPackages(center.id)}
                data-testid={`card-center-select-${center.id}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{center.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{center.address}</p>
                  </div>
                  <MapPin className="w-5 h-5 text-green-600" />
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <Button variant="outline" onClick={() => setSelectedCenter(null)} data-testid="button-back-to-centers">
              Back to Centers
            </Button>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Packages at {centers.find((c) => c.id === selectedCenter)?.name}
              </h2>

              <div className="grid gap-4 mb-6">
                {packages.map((pkg) => (
                  <Card key={pkg.id} className="p-4 hover-elevate" data-testid={`card-package-select-${pkg.id}`}>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPackages.includes(pkg.id)}
                        onChange={() => togglePackage(pkg.id)}
                        data-testid={`checkbox-package-${pkg.id}`}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{pkg.destination}</h3>
                        <p className="text-sm text-gray-600">Weight: {pkg.weight} lbs</p>
                        <span
                          className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                            pkg.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : pkg.status === "in_transit"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {pkg.status}
                        </span>
                      </div>
                    </label>
                  </Card>
                ))}
              </div>

              {selectedPackages.length > 0 && (
                <Button
                  onClick={generateRoute}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  data-testid="button-generate-route"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Generate Route ({selectedPackages.length} packages)
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
