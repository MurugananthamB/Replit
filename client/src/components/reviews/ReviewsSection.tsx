import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ReviewCard, ReviewData } from "./ReviewCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2, Star } from "lucide-react";
import { ReviewForm } from "./ReviewForm";

interface ReviewsSectionProps {
  mechanicId: number;
  serviceRequestId?: number;
  serviceCost?: number;
  isMechanicView?: boolean;
  canLeaveReview?: boolean;
  showRefundSummary?: boolean;
}

export function ReviewsSection({ 
  mechanicId, 
  serviceRequestId, 
  serviceCost = 0,
  isMechanicView = false,
  canLeaveReview = false,
  showRefundSummary = false
}: ReviewsSectionProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  // Fetch reviews for this mechanic
  const { data: reviews = [], isLoading } = useQuery<ReviewData[]>({
    queryKey: ['/api/mechanics', mechanicId, 'reviews'],
    enabled: !!mechanicId,
  });

  // Get refund-related reviews
  const refundRequested = reviews.filter(review => review.isRefundRequested);
  const pendingRefunds = refundRequested.filter(review => review.refundStatus === "requested");
  const approvedRefunds = refundRequested.filter(review => review.refundStatus === "approved");
  const rejectedRefunds = refundRequested.filter(review => review.refundStatus === "rejected");

  // Calculate average rating
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : "N/A";

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Ratings & Reviews</CardTitle>
          <CardDescription>
            See what customers are saying about this mechanic
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-1 text-2xl font-bold">
                <Star className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                <span>{avgRating}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>

            {showRefundSummary && (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-md bg-muted p-2">
                  <p className="font-semibold">{pendingRefunds.length}</p>
                  <p className="text-xs text-muted-foreground">Pending Refunds</p>
                </div>
                <div className="rounded-md bg-muted p-2">
                  <p className="font-semibold">{approvedRefunds.length}</p>
                  <p className="text-xs text-muted-foreground">Approved</p>
                </div>
                <div className="rounded-md bg-muted p-2">
                  <p className="font-semibold">{rejectedRefunds.length}</p>
                  <p className="text-xs text-muted-foreground">Rejected</p>
                </div>
              </div>
            )}

            {canLeaveReview && serviceRequestId && serviceCost > 0 && (
              <Button onClick={() => setShowReviewForm(!showReviewForm)}>
                {showReviewForm ? "Cancel" : "Leave a Review"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Form */}
      {showReviewForm && serviceRequestId && (
        <ReviewForm 
          serviceRequestId={serviceRequestId}
          mechanicId={mechanicId}
          serviceCost={serviceCost}
          onSuccess={() => setShowReviewForm(false)}
        />
      )}

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 mb-4">
            <TabsTrigger value="all">All Reviews</TabsTrigger>
            {isMechanicView && (
              <>
                <TabsTrigger value="refund">
                  Refund Requests ({pendingRefunds.length})
                </TabsTrigger>
                <TabsTrigger value="approved">
                  Approved Refunds
                </TabsTrigger>
                <TabsTrigger value="rejected">
                  Rejected Refunds
                </TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {reviews.map(review => (
              <ReviewCard
                key={review.id}
                review={review}
                isDetailed={false}
                isMechanicView={isMechanicView}
              />
            ))}
          </TabsContent>

          {isMechanicView && (
            <>
              <TabsContent value="refund" className="space-y-4">
                {pendingRefunds.length > 0 ? (
                  pendingRefunds.map(review => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      isDetailed={true}
                      isMechanicView={true}
                    />
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-6 text-center text-muted-foreground">
                      No pending refund requests at this time.
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="approved" className="space-y-4">
                {approvedRefunds.length > 0 ? (
                  approvedRefunds.map(review => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      isDetailed={true}
                      isMechanicView={true}
                    />
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-6 text-center text-muted-foreground">
                      No approved refunds.
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="rejected" className="space-y-4">
                {rejectedRefunds.length > 0 ? (
                  rejectedRefunds.map(review => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      isDetailed={true}
                      isMechanicView={true}
                    />
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-6 text-center text-muted-foreground">
                      No rejected refunds.
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      ) : (
        <Card>
          <CardContent className="py-6 text-center">
            <p className="text-muted-foreground">No reviews yet</p>
            {canLeaveReview && !showReviewForm && (
              <Button className="mt-4" onClick={() => setShowReviewForm(true)}>
                Be the first to leave a review
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}