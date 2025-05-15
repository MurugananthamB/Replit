import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { StarRating } from "./StarRating";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

// Review schema with validation
const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  comment: z.string().min(5, "Please provide a comment of at least 5 characters"),
  isRefundRequested: z.boolean().default(false),
  refundReason: z.string().optional(),
  refundAmount: z.number().optional(),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  serviceRequestId: number;
  mechanicId: number;
  serviceCost: number;
  onSuccess?: () => void;
}

export function ReviewForm({ serviceRequestId, mechanicId, serviceCost, onSuccess }: ReviewFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showRefundSection, setShowRefundSection] = useState(false);

  // Form setup
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0,
      comment: "",
      isRefundRequested: false,
      refundReason: "",
      refundAmount: 0,
    },
  });

  // Submit review mutation
  const reviewMutation = useMutation({
    mutationFn: async (data: ReviewFormValues) => {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceRequestId,
          mechanicId,
          rating: data.rating,
          comment: data.comment,
          isRefundRequested: data.isRefundRequested,
          refundReason: data.isRefundRequested ? data.refundReason : undefined,
          refundAmount: data.isRefundRequested ? data.refundAmount : undefined,
          refundStatus: data.isRefundRequested ? "requested" : "none",
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to submit review");
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests', serviceRequestId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['/api/mechanics', mechanicId.toString()] });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error submitting review",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: ReviewFormValues) => {
    reviewMutation.mutate(data);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Leave a Review</CardTitle>
        <CardDescription>Share your experience with the mechanic service</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <StarRating
                      value={field.value}
                      onChange={(rating) => field.onChange(rating)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Share your experience with the service..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-medium">Request a Refund</h4>
                  <p className="text-sm text-muted-foreground">
                    If you were not satisfied with the service
                  </p>
                </div>
                <Switch
                  checked={showRefundSection}
                  onCheckedChange={(checked) => {
                    setShowRefundSection(checked);
                    form.setValue("isRefundRequested", checked);
                    if (!checked) {
                      form.setValue("refundReason", "");
                      form.setValue("refundAmount", 0);
                    }
                  }}
                />
              </div>

              {showRefundSection && (
                <div className="space-y-4 mt-4 p-4 bg-muted rounded-md">
                  <FormField
                    control={form.control}
                    name="refundReason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason for Refund</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Please explain why you're requesting a refund..."
                            className="min-h-[80px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="refundAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Refund Amount</FormLabel>
                        <div className="flex items-center gap-2">
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => form.setValue("refundAmount", serviceCost * 0.25)}
                          >
                            25%
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => form.setValue("refundAmount", serviceCost * 0.5)}
                          >
                            50%
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => form.setValue("refundAmount", serviceCost * 0.75)}
                          >
                            75%
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => form.setValue("refundAmount", serviceCost)}
                          >
                            100%
                          </Button>
                          <FormControl>
                            <input
                              type="number"
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              placeholder="Amount"
                              min={0}
                              max={serviceCost}
                              value={field.value || 0}
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Maximum refund amount: ${serviceCost.toFixed(2)}
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Review"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}