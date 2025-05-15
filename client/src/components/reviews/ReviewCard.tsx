import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "./StarRating";
import { AlertCircle, DollarSign, UserIcon } from "lucide-react";

export interface ReviewData {
  id: number;
  serviceRequestId: number;
  userId: number;
  mechanicId: number;
  rating: number;
  comment: string;
  userName?: string;
  userImage?: string;
  isRefundRequested: boolean;
  refundReason?: string;
  refundStatus: "none" | "requested" | "approved" | "rejected";
  refundAmount?: number;
  refundProcessedAt?: string;
  createdAt: string;
}

interface ReviewCardProps {
  review: ReviewData;
  isDetailed?: boolean;
  isMechanicView?: boolean;
}

export function ReviewCard({ review, isDetailed = false, isMechanicView = false }: ReviewCardProps) {
  const getRefundStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "requested":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            {review.userImage ? (
              <img
                src={review.userImage}
                alt={review.userName || "User"}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <UserIcon className="h-4 w-4" />
              </div>
            )}
            <div>
              <CardTitle className="text-base">{review.userName || "Anonymous User"}</CardTitle>
              <CardDescription className="text-xs">{formatDate(review.createdAt)}</CardDescription>
            </div>
          </div>
          <StarRating value={review.rating} readOnly size="sm" onChange={() => {}} />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm">{review.comment}</p>

        {(isDetailed || isMechanicView) && review.isRefundRequested && (
          <div className="mt-4 p-3 bg-muted rounded-md">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <span>Refund Requested</span>
              </div>
              <Badge className={getRefundStatusColor(review.refundStatus)}>
                {review.refundStatus.charAt(0).toUpperCase() + review.refundStatus.slice(1)}
              </Badge>
            </div>
            
            {review.refundReason && (
              <div className="mt-2">
                <p className="text-xs text-muted-foreground">Reason:</p>
                <p className="text-sm mt-1">{review.refundReason}</p>
              </div>
            )}
            
            {review.refundAmount && (
              <div className="flex items-center gap-1 mt-2 text-sm">
                <DollarSign className="h-4 w-4" />
                <span>Amount: ${review.refundAmount.toFixed(2)}</span>
              </div>
            )}
            
            {review.refundProcessedAt && review.refundStatus === "approved" && (
              <p className="text-xs text-muted-foreground mt-2">
                Processed on {formatDate(review.refundProcessedAt)}
              </p>
            )}
          </div>
        )}
      </CardContent>
      {isMechanicView && review.isRefundRequested && review.refundStatus === "requested" && (
        <CardFooter className="pt-0 flex justify-end gap-2">
          <Badge variant="outline" className="cursor-pointer hover:bg-green-50">
            Approve Refund
          </Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-red-50">
            Reject Refund
          </Badge>
        </CardFooter>
      )}
    </Card>
  );
}