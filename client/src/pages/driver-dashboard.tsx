import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LogOut, MapPin, Navigation, Check, X } from "lucide-react";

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
  const [deliveryModal, setDeliveryModal] = useState<string | null>(null);
  const [photoData, setPhotoData] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

  const startCamera = async () => {
    try {
      setIsCapturing(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      toast({ title: "Error", description: "Could not access camera", variant: "destructive" });
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
        const imageData = canvasRef.current.toDataURL("image/jpeg");
        setPhotoData(imageData);

        // Stop camera
        const stream = videoRef.current.srcObject as MediaStream;
        stream?.getTracks().forEach((track) => track.stop());
        setIsCapturing(false);
      }
    }
  };

  const retakePhoto = () => {
    setPhotoData(null);
    startCamera();
  };

  const confirmDelivery = async () => {
    if (!deliveryModal || !photoData) {
      toast({ title: "Error", description: "Photo is required", variant: "destructive" });
      return;
    }

    try {
      const response = await fetch(`/api/packages/${deliveryModal}/confirm-delivery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoData }),
      });
      const data = await response.json();
      if (data.success) {
        setPackages(packages.map((p) => (p.id === deliveryModal ? { ...p, status: "delivered" } : p)));
        setDeliveryModal(null);
        setPhotoData(null);
        toast({ title: "Success", description: "Delivery confirmed!" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to confirm delivery", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setLocation("/");
  };

  const getInTransitPackages = () => packages.filter((p) => p.status === "in_transit");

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
                    <div className="flex justify-between items-start gap-4">
                      {pkg.status !== "delivered" && (
                        <label className="flex items-start gap-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={selectedPackages.includes(pkg.id)}
                            onChange={() => togglePackage(pkg.id)}
                            data-testid={`checkbox-package-${pkg.id}`}
                            className="mt-1"
                            disabled={pkg.status === "delivered"}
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
                      )}
                      {pkg.status === "in_transit" && (
                        <Button
                          onClick={() => {
                            setDeliveryModal(pkg.id);
                            startCamera();
                          }}
                          className="bg-green-600 hover:bg-green-700"
                          data-testid={`button-mark-delivered-${pkg.id}`}
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Mark Delivered
                        </Button>
                      )}
                      {pkg.status === "delivered" && (
                        <div className="flex items-center gap-2 text-green-600">
                          <Check className="w-5 h-5" />
                          <span className="font-medium">Delivered</span>
                        </div>
                      )}
                    </div>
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

      {/* Delivery Confirmation Modal */}
      {deliveryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-white">
            <div className="p-6 space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">Confirm Delivery</h2>
              <p className="text-sm text-gray-600">Take a photo of the delivered package to confirm</p>

              {!photoData && (
                <div className="space-y-4">
                  {isCapturing && (
                    <div>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full rounded-lg bg-black"
                        data-testid="video-camera"
                      />
                      <canvas ref={canvasRef} width="300" height="400" className="hidden" />
                      <Button
                        onClick={capturePhoto}
                        className="w-full mt-4 bg-green-600 hover:bg-green-700"
                        data-testid="button-capture-photo"
                      >
                        Capture Photo
                      </Button>
                    </div>
                  )}
                  {!isCapturing && (
                    <Button
                      onClick={startCamera}
                      className="w-full bg-green-600 hover:bg-green-700"
                      data-testid="button-start-camera"
                    >
                      Start Camera
                    </Button>
                  )}
                </div>
              )}

              {photoData && (
                <div className="space-y-4">
                  <img src={photoData} alt="Delivery proof" className="w-full rounded-lg" data-testid="img-delivery-photo" />
                  <div className="flex gap-2">
                    <Button onClick={retakePhoto} variant="outline" className="flex-1" data-testid="button-retake-photo">
                      <X className="w-4 h-4 mr-2" />
                      Retake
                    </Button>
                    <Button onClick={confirmDelivery} className="flex-1 bg-green-600 hover:bg-green-700" data-testid="button-confirm-delivery">
                      <Check className="w-4 h-4 mr-2" />
                      Confirm
                    </Button>
                  </div>
                </div>
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setDeliveryModal(null);
                  setPhotoData(null);
                  if (isCapturing && videoRef.current?.srcObject) {
                    (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
                  }
                  setIsCapturing(false);
                }}
                data-testid="button-close-delivery-modal"
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
