import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Package, Truck } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isClientPortal, setIsClientPortal] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        if (data.user.role === "admin") {
          setLocation("/admin");
        } else {
          setLocation("/driver");
        }
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid username or password",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white to-green-50">
      <div className="w-full max-w-md p-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">ShippingLogistics</h1>
          <p className="text-gray-600">{isClientPortal ? "Package Tracking" : "Employee Portal"}</p>
        </div>

        {!isClientPortal ? (
          <>
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  data-testid="input-username"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  data-testid="input-password"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                data-testid="button-login"
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-xs text-gray-600 font-medium mb-2">Demo Credentials:</p>
              <p className="text-xs text-gray-600">Admin: ansobasw / bearseatbeets1!</p>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => setIsClientPortal(true)}
                variant="outline"
                className="flex-1"
                data-testid="button-client-portal"
              >
                <Package className="w-4 h-4 mr-2" />
                Track Package
              </Button>
              <Button
                onClick={() => setLocation("/monitor")}
                variant="outline"
                className="flex-1"
                data-testid="button-monitor"
              >
                <Truck className="w-4 h-4 mr-2" />
                Monitor
              </Button>
            </div>
          </>
        ) : (
          <>
            <Button
              onClick={() => setIsClientPortal(false)}
              variant="outline"
              className="w-full mb-6"
              data-testid="button-back-to-employee"
            >
              Back to Employee Login
            </Button>
            <p className="text-center text-gray-600 mb-4">
              Click the button above to go to the employee login, or you can navigate to the client portal directly.
            </p>
            <Button
              onClick={() => setLocation("/client-portal")}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
              data-testid="button-go-to-portal"
            >
              Go to Client Portal
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
