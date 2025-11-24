import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Package, Check, Clock, Truck, AlertCircle } from "lucide-react";

interface PackageData {
  id: string;
  packageCode: string;
  destination: string;
  weight: string;
  status: string;
  deliveryPhoto: string | null;
  deliveryConfirmed: string | null;
}

interface Transfer {
  id: string;
  packageId: string;
  fromCenterId: string;
  toCenterId: string;
  status: string;
}

export default function ClientPortal() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [packageCode, setPackageCode] = useState("");
  const [packageData, setPackageData] = useState<PackageData | null>(null);
  const [transfer, setTransfer] = useState<Transfer | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageCode.trim()) {
      toast({ title: "Error", description: "Please enter a package code", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/packages/code/${packageCode}`);
      const data = await response.json();

      if (data.success) {
        setPackageData(data.data);
        
        // Check for active transfers
        const transfersRes = await fetch("/api/transfers");
        const transfersData = await transfersRes.json();
        const activeTransfer = transfersData.data?.find(
          (t: Transfer) => t.packageId === data.data.id && (t.status === "pending" || t.status === "in_transit")
        );
        setTransfer(activeTransfer || null);
      } else {
        toast({ title: "Not Found", description: "Package code not found", variant: "destructive" });
        setPackageData(null);
        setTransfer(null);
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to retrieve package", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case "in_transit":
        return <Truck className="w-5 h-5 text-blue-600" />;
      case "delivered":
        return <Check className="w-5 h-5 text-green-600" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in_transit":
        return "bg-blue-100 text-blue-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending Pickup";
      case "in_transit":
        return "In Transit";
      case "delivered":
        return "Delivered";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back-to-login"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Package Tracking</h1>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto p-6">
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Track Your Package</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Enter your package code (e.g., SL-GASTONLN-12345)"
              value={packageCode}
              onChange={(e) => setPackageCode(e.target.value)}
              data-testid="input-package-code"
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-search-package"
            >
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </form>
        </Card>

        {packageData && (
          <div className="space-y-6">
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Package Code</p>
                    <p className="text-lg font-semibold text-gray-900">{packageData.packageCode}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(packageData.status)}
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(packageData.status)}`}>
                      {getStatusText(packageData.status)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Destination</p>
                    <p className="font-medium text-gray-900">{packageData.destination}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Weight</p>
                    <p className="font-medium text-gray-900">{packageData.weight} lbs</p>
                  </div>
                </div>

                {packageData.deliveryConfirmed && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-gray-600 mb-2">Delivery Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(packageData.deliveryConfirmed).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {packageData.deliveryPhoto && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Photo</h3>
                <img
                  src={packageData.deliveryPhoto}
                  alt="Delivery proof"
                  className="w-full rounded-lg"
                  data-testid="img-delivery-proof"
                />
              </Card>
            )}

            {transfer && (
              <Card className="p-4 bg-purple-50 border border-purple-200">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-purple-900 mb-1">Transfer in Progress</p>
                    <p className="text-sm text-purple-800">
                      Your package is being transferred to another distribution center. Transfer status: <span className="font-semibold">{transfer.status}</span>
                    </p>
                  </div>
                </div>
              </Card>
            )}

            {packageData.status === "pending" && !transfer && (
              <Card className="p-4 bg-yellow-50 border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  Your package is pending pickup. It will be picked up soon by one of our drivers.
                </p>
              </Card>
            )}

            {packageData.status === "in_transit" && !transfer && (
              <Card className="p-4 bg-blue-50 border border-blue-200">
                <p className="text-sm text-blue-800">
                  Your package is on its way! The driver will deliver it shortly.
                </p>
              </Card>
            )}

            {packageData.status === "delivered" && (
              <Card className="p-4 bg-green-50 border border-green-200">
                <p className="text-sm text-green-800">
                  Your package has been delivered successfully! See the photo above for proof of delivery.
                </p>
              </Card>
            )}
          </div>
        )}

        {!packageData && packageCode && !isLoading && (
          <Card className="p-6 text-center">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No package found with code: {packageCode}</p>
          </Card>
        )}

        {!packageCode && !packageData && (
          <Card className="p-6 text-center bg-gray-100">
            <p className="text-gray-600">Enter your package code to track your delivery</p>
          </Card>
        )}
      </main>
    </div>
  );
}
