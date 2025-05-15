import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
}

export function StarRating({
  value,
  onChange,
  max = 5,
  size = "md",
  readOnly = false,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState(0);

  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return "h-4 w-4";
      case "lg":
        return "h-8 w-8";
      case "md":
      default:
        return "h-6 w-6";
    }
  };

  return (
    <div className="flex items-center">
      {Array.from({ length: max }).map((_, index) => {
        const starValue = index + 1;
        const isFilled = (hoverValue || value) >= starValue;

        return (
          <Star
            key={index}
            className={cn(
              getSizeClasses(),
              "cursor-pointer transition-all duration-100 ease-in-out",
              isFilled
                ? "fill-yellow-400 text-yellow-400"
                : "fill-none text-muted-foreground"
            )}
            onMouseEnter={() => !readOnly && setHoverValue(starValue)}
            onMouseLeave={() => !readOnly && setHoverValue(0)}
            onClick={() => !readOnly && onChange(starValue)}
          />
        );
      })}
      {!readOnly && (
        <span className="ml-2 text-sm text-muted-foreground">
          {value > 0 ? `${value} of ${max}` : "Select rating"}
        </span>
      )}
    </div>
  );
}