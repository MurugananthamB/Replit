import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import {
  Home,
  Package,
  MessageSquare,
  User,
} from "lucide-react";

export default function MobileNav() {
  const [location] = useLocation();

  const navItems = [
    {
      icon: <Home className="h-6 w-6" />,
      label: "Home",
      href: "/",
      active: location === "/",
    },
    {
      icon: <Package className="h-6 w-6" />,
      label: "Services",
      href: "/services",
      active: location === "/services",
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      label: "Chat",
      href: "/help-center",
      active: location === "/help-center",
      badge: true,
    },
    {
      icon: <User className="h-6 w-6" />,
      label: "Profile",
      href: "/profile",
      active: location === "/profile",
    },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-neutral-200 z-50">
      <div className="flex justify-around">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center py-3 px-2",
              item.active ? "text-primary" : "text-neutral-400"
            )}
          >
            <div className="relative">
              {item.icon}
              {item.badge && (
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-secondary rounded-full"></span>
              )}
            </div>
            <span className="text-xs mt-1">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
