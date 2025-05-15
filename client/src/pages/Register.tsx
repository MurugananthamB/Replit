import RegisterForm from "@/components/auth/RegisterForm";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

export default function Register() {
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
          <h1 className="text-3xl font-bold mt-12 mb-4">Join Our Network</h1>
          <p className="text-white/80 text-lg mb-6">
            Create an account to access on-demand mechanic services, track your vehicle maintenance, and enjoy seamless FASTag recharges.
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
              <h3 className="font-medium">Verified Mechanics</h3>
              <p className="text-white/70 text-sm">All our mechanics are experienced and vetted</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium">Service History</h3>
              <p className="text-white/70 text-sm">Keep track of all your vehicle maintenance</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="font-medium">Easy FASTag Management</h3>
              <p className="text-white/70 text-sm">Recharge and manage FASTag for all your vehicles</p>
            </div>
          </div>
        </div>
        <div className="text-sm text-white/60">
          &copy; {new Date().getFullYear()} NiMuLo. All rights reserved.
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24 bg-white overflow-y-auto">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="md:hidden text-center mb-8">
            <div className="text-3xl font-bold text-primary">
              <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
            </div>
          </div>
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
