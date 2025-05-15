import LoginForm from "@/components/auth/LoginForm";
import DebugLogin from "@/components/auth/DebugLogin";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

export default function Login() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/");
    }
  }, [isAuthenticated, setLocation]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Side - Background */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-primary to-primary-dark text-white p-12 flex-col justify-between">
        <div>
          <div className="text-3xl font-bold">
            <span>Ni</span><span className="text-white/80">Mu</span><span>Lo</span>
          </div>
          <h1 className="text-3xl font-bold mt-12 mb-4">On-call Mechanic Services</h1>
          <p className="text-white/80 text-lg mb-6">
            Request a mechanic, track their arrival, and get your vehicle back on the road quickly with our reliable on-call mechanic services.
          </p>
        </div>
        <div className="space-y-6">
          <div className="flex items-start space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium">24/7 Emergency Services</h3>
              <p className="text-white/70 text-sm">Get help whenever you need it, day or night</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium">Real-time Tracking</h3>
              <p className="text-white/70 text-sm">Know exactly when your mechanic will arrive</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium">Secure Payments</h3>
              <p className="text-white/70 text-sm">Pay only after the service is completed with our escrow system</p>
            </div>
          </div>
        </div>
        <div className="text-sm text-white/60">
          &copy; {new Date().getFullYear()} NiMuLo. All rights reserved.
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="md:hidden text-center mb-8">
            <div className="text-3xl font-bold text-primary">
              <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
            </div>
          </div>
          <LoginForm />
          <DebugLogin />
        </div>
      </div>
    </div>
  );
}
