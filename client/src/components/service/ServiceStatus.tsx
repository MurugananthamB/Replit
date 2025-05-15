import { useQuery } from "@tanstack/react-query";
import { ServiceRequest } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatPrice, getStatusColor, getStatusDisplayText } from "@/lib/utils";
import { ArrowRightCircle, AlertCircle, CheckCircle, Clock, Ban } from "lucide-react";

interface ServiceStatusProps {
  serviceId: number;
  simplified?: boolean;
}

export default function ServiceStatus({ serviceId, simplified = false }: ServiceStatusProps) {
  const { data: service, isLoading } = useQuery({
    queryKey: ["/api/service-requests", serviceId],
    queryFn: async () => {
      const res = await fetch(`/api/service-requests/${serviceId}`);
      if (!res.ok) throw new Error("Failed to fetch service request");
      return res.json() as Promise<ServiceRequest>;
    },
  });

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <Skeleton className="h-6 w-32 mb-2" />
        <Skeleton className="h-4 w-48" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex items-center text-error">
        <AlertCircle className="h-5 w-5 mr-2" />
        <span>Service not found</span>
      </div>
    );
  }

  const statusColor = getStatusColor(service.status);
  const statusText = getStatusDisplayText(service.status);
  
  // For simplified view, just show the badge
  if (simplified) {
    return (
      <Badge className={`${statusColor.bg} ${statusColor.text}`}>
        {statusText}
      </Badge>
    );
  }

  // Get the icon based on status
  const getStatusIcon = () => {
    switch (service.status) {
      case "pending":
        return <Clock className="h-5 w-5" />;
      case "accepted":
      case "in_progress":
        return <ArrowRightCircle className="h-5 w-5" />;
      case "completed":
        return <CheckCircle className="h-5 w-5" />;
      case "cancelled":
        return <Ban className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <span className={statusColor.text}>
            {getStatusIcon()}
          </span>
          <span className="ml-2 font-medium">{statusText}</span>
        </div>
        <Badge className={`${statusColor.bg} ${statusColor.text}`}>
          {statusText}
        </Badge>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <p className="text-xs text-neutral-500">Created</p>
          <p className="text-sm font-medium">{formatDate(service.createdAt)}</p>
        </div>
        {service.completedDateTime && (
          <div>
            <p className="text-xs text-neutral-500">Completed</p>
            <p className="text-sm font-medium">{formatDate(service.completedDateTime)}</p>
          </div>
        )}
        {service.totalAmount && (
          <div>
            <p className="text-xs text-neutral-500">Amount</p>
            <p className="text-sm font-medium">{formatPrice(service.totalAmount)}</p>
          </div>
        )}
        <div>
          <p className="text-xs text-neutral-500">Payment</p>
          <p className="text-sm font-medium capitalize">{service.paymentStatus || "Pending"}</p>
        </div>
      </div>
    </div>
  );
}
