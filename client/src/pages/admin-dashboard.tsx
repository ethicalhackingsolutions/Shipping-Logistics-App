import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Truck, MapPin, Package, LogOut, Users, Send } from "lucide-react";

interface Center {
  id: string;
  name: string;
  address: string;
  latitude: string;
  longitude: string;
}

interface Pkg {
  id: string;
  packageCode: string;
  centerId: string;
  destination: string;
  weight: string;
  status: string;
}

interface Employee {
  id: string;
  username: string;
  role: string;
}

interface Transfer {
  id: string;
  packageId: string;
  fromCenterId: string;
  toCenterId: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check admin authorization on mount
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
      }
    } catch (error) {
      setLocation("/");
    }
  }, [setLocation]);
  const [centers, setCenters] = useState<Center[]>([]);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [activeTab, setActiveTab] = useState("centers");
  const [newCenter, setNewCenter] = useState({ name: "", address: "", latitude: "", longitude: "" });
  const [newPackage, setNewPackage] = useState({ centerId: "", destination: "", destinationLat: "", destinationLng: "", weight: "", status: "pending" });
  const [newEmployee, setNewEmployee] = useState({ username: "", password: "" });
  const [newTransfer, setNewTransfer] = useState({ packageId: "", fromCenterId: "", toCenterId: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [centersRes, packagesRes, employeesRes, transfersRes] = await Promise.all([
        fetch("/api/centers"),
        fetch("/api/packages"),
        fetch("/api/employees"),
        fetch("/api/transfers"),
      ]);
      const centersData = await centersRes.json();
      const packagesData = await packagesRes.json();
      const employeesData = await employeesRes.json();
      const transfersData = await transfersRes.json();
      setCenters(centersData.data || []);
      setPackages(packagesData.data || []);
      setEmployees(employeesData.data || []);
      setTransfers(transfersData.data || []);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load data", variant: "destructive" });
    }
  };

  const addCenter = async () => {
    try {
      const response = await fetch("/api/centers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCenter),
      });
      const data = await response.json();
      if (data.success) {
        setCenters([...centers, data.data]);
        setNewCenter({ name: "", address: "", latitude: "", longitude: "" });
        toast({ title: "Success", description: "Distribution center added" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add center", variant: "destructive" });
    }
  };

  const addPackage = async () => {
    try {
      const response = await fetch("/api/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          centerId: newPackage.centerId,
          destination: newPackage.destination,
          destinationLat: parseFloat(newPackage.destinationLat) || 0,
          destinationLng: parseFloat(newPackage.destinationLng) || 0,
          weight: parseFloat(newPackage.weight) || 0,
          status: newPackage.status,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setPackages([...packages, data.data]);
        setNewPackage({ centerId: "", destination: "", destinationLat: "", destinationLng: "", weight: "", status: "pending" });
        toast({ title: "Success", description: "Package added" });
      } else {
        toast({ title: "Error", description: data.message || "Failed to add package", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add package", variant: "destructive" });
    }
  };

  const deleteCenter = async (id: string) => {
    try {
      await fetch(`/api/centers/${id}`, { method: "DELETE" });
      setCenters(centers.filter((c) => c.id !== id));
      toast({ title: "Success", description: "Center deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete center", variant: "destructive" });
    }
  };

  const addEmployee = async () => {
    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEmployee),
      });
      const data = await response.json();
      if (data.success) {
        setEmployees([...employees, data.data]);
        setNewEmployee({ username: "", password: "" });
        toast({ title: "Success", description: "Employee created" });
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to create employee", variant: "destructive" });
    }
  };

  const deleteEmployee = async (id: string) => {
    try {
      await fetch(`/api/employees/${id}`, { method: "DELETE" });
      setEmployees(employees.filter((e) => e.id !== id));
      toast({ title: "Success", description: "Employee deleted" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete employee", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setLocation("/");
  };

  const goToMonitoring = () => {
    setLocation("/monitor");
  };

  const createTransfer = async () => {
    if (!newTransfer.packageId || !newTransfer.toCenterId) {
      toast({ title: "Error", description: "Please select a package and destination center", variant: "destructive" });
      return;
    }

    try {
      const pkg = packages.find(p => p.id === newTransfer.packageId);
      if (!pkg) {
        toast({ title: "Error", description: "Package not found", variant: "destructive" });
        return;
      }

      const response = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: newTransfer.packageId,
          fromCenterId: pkg.centerId,
          toCenterId: newTransfer.toCenterId,
          status: "pending",
        }),
      });
      const data = await response.json();
      if (data.success) {
        setTransfers([...transfers, data.data]);
        setNewTransfer({ packageId: "", fromCenterId: "", toCenterId: "" });
        toast({ title: "Success", description: "Transfer order created" });
      } else {
        toast({ title: "Error", description: data.message || "Failed to create transfer", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to create transfer", variant: "destructive" });
    }
  };

  const updateTransferStatus = async (transferId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/transfers/${transferId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        setTransfers(transfers.map(t => t.id === transferId ? data.data : t));
        toast({ title: "Success", description: "Transfer status updated" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update transfer", variant: "destructive" });
    }
  };

  const getCenterName = (centerId: string) => {
    return centers.find(c => c.id === centerId)?.name || centerId;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={goToMonitoring} data-testid="button-go-monitoring">
              <Send className="w-4 h-4 mr-2" />
              Monitoring
            </Button>
            <Button variant="ghost" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="flex gap-4 mb-6">
          <Button
            variant={activeTab === "centers" ? "default" : "outline"}
            onClick={() => setActiveTab("centers")}
            data-testid="button-tab-centers"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Distribution Centers
          </Button>
          <Button
            variant={activeTab === "packages" ? "default" : "outline"}
            onClick={() => setActiveTab("packages")}
            data-testid="button-tab-packages"
          >
            <Package className="w-4 h-4 mr-2" />
            Packages
          </Button>
          <Button
            variant={activeTab === "employees" ? "default" : "outline"}
            onClick={() => setActiveTab("employees")}
            data-testid="button-tab-employees"
          >
            <Users className="w-4 h-4 mr-2" />
            Employees
          </Button>
          <Button
            variant={activeTab === "transfers" ? "default" : "outline"}
            onClick={() => setActiveTab("transfers")}
            data-testid="button-tab-transfers"
          >
            <Send className="w-4 h-4 mr-2" />
            Transfers
          </Button>
        </div>

        {activeTab === "centers" && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Add New Center</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <Input
                  placeholder="Center Name"
                  value={newCenter.name}
                  onChange={(e) => setNewCenter({ ...newCenter, name: e.target.value })}
                  data-testid="input-center-name"
                />
                <Input
                  placeholder="Address"
                  value={newCenter.address}
                  onChange={(e) => setNewCenter({ ...newCenter, address: e.target.value })}
                  data-testid="input-center-address"
                />
                <Input
                  placeholder="Latitude"
                  value={newCenter.latitude}
                  onChange={(e) => setNewCenter({ ...newCenter, latitude: e.target.value })}
                  data-testid="input-center-latitude"
                />
                <Input
                  placeholder="Longitude"
                  value={newCenter.longitude}
                  onChange={(e) => setNewCenter({ ...newCenter, longitude: e.target.value })}
                  data-testid="input-center-longitude"
                />
              </div>
              <Button onClick={addCenter} data-testid="button-add-center">
                Add Center
              </Button>
            </Card>

            <div className="grid gap-4">
              {centers.map((center) => (
                <Card key={center.id} className="p-4 hover-elevate" data-testid={`card-center-${center.id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-900">{center.name}</h3>
                      <p className="text-sm text-gray-600">{center.address}</p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteCenter(center.id)}
                      data-testid={`button-delete-center-${center.id}`}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "packages" && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Add New Package</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <select
                  value={newPackage.centerId}
                  onChange={(e) => setNewPackage({ ...newPackage, centerId: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                  data-testid="select-center-for-package"
                >
                  <option value="">Select Center</option>
                  {centers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <Input
                  placeholder="Destination Address"
                  value={newPackage.destination}
                  onChange={(e) => setNewPackage({ ...newPackage, destination: e.target.value })}
                  data-testid="input-package-destination"
                />
                <Input
                  type="number"
                  placeholder="Destination Latitude"
                  step="0.0001"
                  value={newPackage.destinationLat}
                  onChange={(e) => setNewPackage({ ...newPackage, destinationLat: e.target.value })}
                  data-testid="input-package-destination-lat"
                />
                <Input
                  type="number"
                  placeholder="Destination Longitude"
                  step="0.0001"
                  value={newPackage.destinationLng}
                  onChange={(e) => setNewPackage({ ...newPackage, destinationLng: e.target.value })}
                  data-testid="input-package-destination-lng"
                />
                <Input
                  type="number"
                  placeholder="Weight (lbs)"
                  step="0.1"
                  value={newPackage.weight}
                  onChange={(e) => setNewPackage({ ...newPackage, weight: e.target.value })}
                  data-testid="input-package-weight"
                />
              </div>
              <Button onClick={addPackage} data-testid="button-add-package">
                Add Package
              </Button>
            </Card>

            <div className="grid gap-4">
              {packages.map((pkg) => (
                <Card key={pkg.id} className="p-4 hover-elevate" data-testid={`card-package-${pkg.id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-900">{pkg.packageCode}</h3>
                      <p className="text-sm text-gray-600">To: {pkg.destination}</p>
                      <p className="text-sm text-gray-600">Weight: {pkg.weight} lbs</p>
                      <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                        pkg.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                        pkg.status === "in_transit" ? "bg-blue-100 text-blue-800" :
                        "bg-green-100 text-green-800"
                      }`}>
                        {pkg.status}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "employees" && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Create New Employee</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <Input
                  placeholder="Username"
                  value={newEmployee.username}
                  onChange={(e) => setNewEmployee({ ...newEmployee, username: e.target.value })}
                  data-testid="input-employee-username"
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={newEmployee.password}
                  onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                  data-testid="input-employee-password"
                />
              </div>
              <Button onClick={addEmployee} data-testid="button-add-employee">
                Create Employee
              </Button>
            </Card>

            <div className="grid gap-4">
              {employees.map((emp) => (
                <Card key={emp.id} className="p-4 hover-elevate" data-testid={`card-employee-${emp.id}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-900">{emp.username}</h3>
                      <p className="text-sm text-gray-600">ID: {emp.id.substring(0, 8)}</p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteEmployee(emp.id)}
                      data-testid={`button-delete-employee-${emp.id}`}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
              {employees.length === 0 && (
                <p className="text-gray-600 text-center py-8">No employees created yet</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "transfers" && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Create Transfer Order</h2>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <select
                  value={newTransfer.packageId}
                  onChange={(e) => setNewTransfer({ ...newTransfer, packageId: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                  data-testid="select-package-for-transfer"
                >
                  <option value="">Select Package</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.packageCode}
                    </option>
                  ))}
                </select>
                <select
                  value={newTransfer.toCenterId}
                  onChange={(e) => setNewTransfer({ ...newTransfer, toCenterId: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                  data-testid="select-destination-center"
                >
                  <option value="">Select Destination Center</option>
                  {centers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <Button onClick={createTransfer} data-testid="button-create-transfer">
                  Create Transfer
                </Button>
              </div>
            </Card>

            <div className="grid gap-4">
              {transfers.map((transfer) => {
                const pkg = packages.find(p => p.id === transfer.packageId);
                return (
                  <Card key={transfer.id} className="p-4 hover-elevate" data-testid={`card-transfer-${transfer.id}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{pkg?.packageCode || "Unknown"}</h3>
                        <p className="text-sm text-gray-600">From: {getCenterName(transfer.fromCenterId)}</p>
                        <p className="text-sm text-gray-600">To: {getCenterName(transfer.toCenterId)}</p>
                        <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                          transfer.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                          transfer.status === "in_transit" ? "bg-blue-100 text-blue-800" :
                          "bg-green-100 text-green-800"
                        }`}>
                          {transfer.status}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {transfer.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateTransferStatus(transfer.id, "in_transit")}
                            data-testid={`button-transit-${transfer.id}`}
                          >
                            Mark In Transit
                          </Button>
                        )}
                        {transfer.status === "in_transit" && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => updateTransferStatus(transfer.id, "received")}
                            data-testid={`button-received-${transfer.id}`}
                          >
                            Mark Received
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
              {transfers.length === 0 && (
                <p className="text-gray-600 text-center py-8">No transfers yet</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
