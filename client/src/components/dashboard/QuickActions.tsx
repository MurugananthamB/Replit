import { PlusCircle, Info, Car, History } from "lucide-react";
import { useState } from "react";
import RequestServiceModal from "@/components/service/RequestServiceModal";

export default function QuickActions() {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
        <h2 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            type="button" 
            onClick={() => setIsRequestModalOpen(true)}
            className="flex flex-col items-center justify-center p-4 bg-primary-light/5 hover:bg-primary-light/10 rounded-lg transition-colors"
            data-testid="button-new-request"
          >
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-2">
              <PlusCircle className="h-6 w-6 text-white" />
            </div>
            <span className="text-sm font-medium text-neutral-800">New Request</span>
          </button>
          
          <button 
            type="button" 
            onClick={() => window.location.href = "/services?emergency=true"}
            className="flex flex-col items-center justify-center p-4 bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors"
            data-testid="button-emergency"
          >
            <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mb-2">
              <Info className="h-6 w-6 text-white" />
            </div>
            <span className="text-sm font-medium text-neutral-800">Emergency</span>
          </button>
          
          <button 
            type="button" 
            onClick={() => window.location.href = "/service-history"}
            className="flex flex-col items-center justify-center p-4 bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors"
            data-testid="button-history"
          >
            <div className="w-12 h-12 bg-neutral-300 rounded-full flex items-center justify-center mb-2">
              <History className="h-6 w-6 text-white" />
            </div>
            <span className="text-sm font-medium text-neutral-800">History</span>
          </button>
          
          <button 
            type="button" 
            onClick={() => window.location.href = "/vehicles"}
            className="flex flex-col items-center justify-center p-4 bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors"
            data-testid="button-vehicles"
          >
            <div className="w-12 h-12 bg-neutral-300 rounded-full flex items-center justify-center mb-2">
              <Car className="h-6 w-6 text-white" />
            </div>
            <span className="text-sm font-medium text-neutral-800">My Vehicles</span>
          </button>
        </div>
      </div>

      <RequestServiceModal 
        isOpen={isRequestModalOpen} 
        onClose={() => setIsRequestModalOpen(false)} 
      />
    </>
  );
}
