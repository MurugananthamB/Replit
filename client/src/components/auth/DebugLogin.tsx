import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function DebugLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setLocation] = useLocation();

  const handleDebugLogin = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/auth/login-debug");
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || "Failed to login with debug account");
      }
      
      const data = await response.json();
      
      // Update auth state
      queryClient.setQueryData(["/api/auth/user"], data);
      setLocation("/");
    } catch (err) {
      console.error("Debug login error:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-6 text-center">
      <div className="border-t border-neutral-200 pt-4 mt-4">
        <p className="text-sm text-neutral-500 mb-2">Development Option:</p>
        <Button 
          variant="outline" 
          onClick={handleDebugLogin}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? "Logging in..." : "Quick Login (Test User)"}
        </Button>
        
        {error && (
          <p className="text-sm text-red-500 mt-2">{error}</p>
        )}
        
        <p className="text-xs text-neutral-400 mt-2">
          This button logs you in with the test account
        </p>
      </div>
    </div>
  );
}