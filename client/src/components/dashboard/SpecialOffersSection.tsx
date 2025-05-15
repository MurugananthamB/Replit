import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function SpecialOffersSection() {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-neutral-900">Special Offers</h2>
        <Link 
          href="/profile" 
          className="text-sm text-primary font-medium hover:text-primary-dark"
        >
          View All
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Premium Membership Offer */}
        <div className="bg-gradient-to-r from-primary to-primary-light rounded-xl overflow-hidden shadow-sm">
          <div className="p-6 text-white">
            <h3 className="text-xl font-bold mb-2">Premium Membership</h3>
            <p className="text-white/80 mb-4">Get priority service, free towing, and 10% off on all repairs</p>
            <div className="flex items-baseline mb-4">
              <span className="text-2xl font-bold">₹2,999</span>
              <span className="text-white/80 ml-2 line-through">₹4,999</span>
              <span className="ml-2 bg-white/20 text-white text-xs font-semibold px-2 py-0.5 rounded">SAVE 40%</span>
            </div>
            <button 
              type="button" 
              onClick={() => window.location.href = "/profile?tab=subscription"}
              className="w-full bg-white text-primary font-medium py-2 px-4 rounded hover:bg-opacity-90 transition-colors"
            >
              Subscribe Now
            </button>
          </div>
        </div>

        {/* FASTag Offer */}
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-neutral-100">
          <div className="p-6">
            <div className="flex justify-between">
              <div>
                <h3 className="text-xl font-bold text-neutral-900 mb-2">FASTag Recharge Offer</h3>
                <p className="text-neutral-600 mb-4">Get 5% cashback on FASTag recharges above ₹1,000</p>
              </div>
              <div className="h-16 w-16 bg-secondary/10 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
            </div>
            <div className="mt-4">
              <button 
                type="button" 
                onClick={() => window.location.href = "/fastag-payments"}
                className="w-full bg-secondary text-white font-medium py-2 px-4 rounded hover:bg-secondary-dark transition-colors"
              >
                Recharge Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
