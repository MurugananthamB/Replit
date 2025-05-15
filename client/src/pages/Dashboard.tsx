import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import Header from "@/components/layout/Header";
import QuickActions from "@/components/dashboard/QuickActions";
import ActiveServiceRequest from "@/components/dashboard/ActiveServiceRequest";
import VehiclesSection from "@/components/dashboard/VehiclesSection";
import RecentServicesSection from "@/components/dashboard/RecentServicesSection";
import SpecialOffersSection from "@/components/dashboard/SpecialOffersSection";
import AIChat from "@/components/chat/AIChat";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [showAIChat, setShowAIChat] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 lg:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <div className="text-2xl font-bold text-primary">
              <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow flex">
        {/* Sidebar for Larger Screens */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-grow p-4 sm:p-6 lg:px-8 pb-20 lg:pb-6">
          <div className="max-w-7xl mx-auto">
            {/* Dashboard Header */}
            <div className="hidden lg:block">
              <Header title="Dashboard" />
            </div>

            {/* Quick Actions */}
            <QuickActions />

            {/* Active Service Request */}
            <ActiveServiceRequest />

            {/* Your Vehicles Section */}
            <VehiclesSection />

            {/* Recent Services */}
            <RecentServicesSection />

            {/* Special Offers */}
            <SpecialOffersSection />
          </div>
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* AI Chatbot Widget */}
      <div className="fixed bottom-20 lg:bottom-6 right-6 z-40">
        <Button 
          onClick={() => setShowAIChat(!showAIChat)} 
          className="h-14 w-14 rounded-full shadow-lg"
          size="icon"
        >
          <HelpCircle className="h-6 w-6" />
        </Button>
      </div>

      {showAIChat && <AIChat isOpen={showAIChat} onClose={() => setShowAIChat(false)} />}
    </div>
  );
}
