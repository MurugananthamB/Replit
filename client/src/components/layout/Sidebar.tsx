import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Home,
  Package,
  FileText,
  Car,
  CreditCard,
  MessageSquare,
  HelpCircle,
  Settings,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const menuItems = [
    {
      title: "Dashboard",
      icon: <Home className="h-5 w-5" />,
      href: "/",
      active: location === "/",
    },
    {
      title: "My Services",
      icon: <Package className="h-5 w-5" />,
      href: "/services",
      active: location === "/services",
    },
    {
      title: "Service History",
      icon: <FileText className="h-5 w-5" />,
      href: "/service-history",
      active: location === "/service-history",
    },
    {
      title: "My Vehicles",
      icon: <Car className="h-5 w-5" />,
      href: "/vehicles",
      active: location === "/vehicles",
    },
    {
      title: "FASTag & Payments",
      icon: <CreditCard className="h-5 w-5" />,
      href: "/fastag-payments",
      active: location === "/fastag-payments",
    },
  ];

  const supportItems = [
    {
      title: "Help Center",
      icon: <HelpCircle className="h-5 w-5" />,
      href: "/help-center",
      active: location === "/help-center",
    },
    {
      title: "Settings",
      icon: <Settings className="h-5 w-5" />,
      href: "/profile",
      active: location === "/profile",
    },
  ];

  return (
    <aside className="hidden lg:block w-64 bg-white border-r border-neutral-100 min-h-screen sticky top-0">
      <div className="p-6">
        <div className="text-2xl font-bold text-primary">
          <span>Ni</span><span className="text-secondary">Mu</span><span>Lo</span>
        </div>
      </div>
      <nav className="mt-3">
        <div className="px-3 pb-2">
          <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Main Menu</p>
        </div>
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center space-x-3 px-6 py-3 text-neutral-600 hover:bg-neutral-50",
              item.active && "text-neutral-900 bg-primary-light/10 border-r-4 border-primary"
            )}
          >
            <span className={cn(item.active ? "text-primary" : "")}>{item.icon}</span>
            <span className={cn("font-medium", item.active && "text-neutral-900")}>{item.title}</span>
          </Link>
        ))}
        <div className="px-3 py-4">
          <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Support</p>
        </div>
        {supportItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center space-x-3 px-6 py-3 text-neutral-600 hover:bg-neutral-50",
              item.active && "text-neutral-900 bg-primary-light/10 border-r-4 border-primary"
            )}
          >
            <span className={cn(item.active ? "text-primary" : "")}>{item.icon}</span>
            <span className={cn("font-medium", item.active && "text-neutral-900")}>{item.title}</span>
          </Link>
        ))}
      </nav>
      <div className="absolute bottom-0 w-full p-4 border-t border-neutral-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src={user.profileImage || "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.fullName)}
              alt="User profile" 
              className="h-10 w-10 rounded-full object-cover" 
            />
            <div>
              <p className="text-sm font-medium text-neutral-900">{user.fullName}</p>
              <p className="text-xs text-neutral-500">{user.email}</p>
            </div>
          </div>
          <button 
            onClick={() => logout()}
            className="p-2 text-neutral-400 hover:text-error rounded-full"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
