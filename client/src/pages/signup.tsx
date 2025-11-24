import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema, type SignUpData } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useState } from "react";

export default function SignUp() {
  const { toast } = useToast();
  const [showSuccess, setShowSuccess] = useState(false);

  const form = useForm<SignUpData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signUpMutation = useMutation({
    mutationFn: async (data: SignUpData) => {
      return await apiRequest("POST", "/api/signup", data);
    },
    onSuccess: () => {
      setShowSuccess(true);
      toast({
        title: "Success",
        description: "Your information has been submitted successfully.",
      });
      setTimeout(() => {
        setShowSuccess(false);
        form.reset();
      }, 3000);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SignUpData) => {
    signUpMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <svg
            className="w-12 h-12 mb-8"
            viewBox="0 0 24 24"
            fill="currentColor"
            data-testid="logo-apple"
          >
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
          </svg>

          <h1
            className="text-4xl font-bold text-foreground mb-2 tracking-tight"
            data-testid="heading-title"
          >
            Sign in to continue
          </h1>
          <p className="text-base text-muted-foreground" data-testid="text-subtitle">
            Use your Apple ID to access all Apple services
          </p>
        </div>

        <div className="bg-card rounded-3xl shadow-sm p-8 border border-card-border">
          {showSuccess ? (
            <div
              className="flex flex-col items-center justify-center py-12"
              data-testid="success-message"
            >
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                <svg
                  className="w-8 h-8 text-green-600 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-lg font-medium text-foreground">Successfully submitted!</p>
              <p className="text-sm text-muted-foreground mt-2">
                Check the console for your information
              </p>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-foreground">
                        Email or Apple ID
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="name@example.com"
                          className="h-12 text-base rounded-lg border-input focus:ring-4 focus:ring-ring/20 transition-all duration-200"
                          disabled={signUpMutation.isPending}
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-foreground">
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          placeholder="Enter your password"
                          className="h-12 text-base rounded-lg border-input focus:ring-4 focus:ring-ring/20 transition-all duration-200"
                          disabled={signUpMutation.isPending}
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground active:scale-[0.98] transition-transform duration-100"
                  disabled={signUpMutation.isPending}
                  data-testid="button-submit"
                >
                  {signUpMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>

                <div className="space-y-2 text-center mt-6">
                  <button
                    type="button"
                    className="text-sm font-medium text-primary hover:opacity-80 transition-opacity block w-full"
                    data-testid="link-forgot"
                  >
                    Forgot Apple ID or password?
                  </button>
                  <button
                    type="button"
                    className="text-sm font-medium text-primary hover:opacity-80 transition-opacity block w-full"
                    data-testid="link-create"
                  >
                    Don't have an Apple ID? Create yours now
                  </button>
                </div>
              </form>
            </Form>
          )}
        </div>

        <p className="text-xs text-center text-muted-foreground mt-8" data-testid="text-footer">
          By signing in, you agree to Apple's Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
