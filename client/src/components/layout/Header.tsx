import { Bell } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          className="p-2 rounded-full text-neutral-400 hover:text-primary-light relative"
        >
          <Bell className="h-6 w-6" />
          <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-secondary"></span>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="focus:outline-none">
            <div className="relative">
              <span className="flex items-center space-x-1 cursor-pointer">
                <div className="flex-shrink-0">
                  <img
                    src={user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}`}
                    alt="User profile"
                    className="h-9 w-9 rounded-full object-cover"
                  />
                </div>
                <span className="text-sm font-medium text-neutral-700">{user.fullName.split(' ')[0]}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-neutral-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{user.fullName}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => window.location.href = "/profile"}>
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.location.href = "/vehicles"}>
              My Vehicles
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.location.href = "/service-history"}>
              Service History
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => logout()}>
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
