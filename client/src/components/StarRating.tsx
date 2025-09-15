import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  /** Current rating value (0-5, supports fractional values for display) */
  value: number;
  /** Callback function called when rating changes (only when not readonly) */
  onChange?: (rating: number) => void;
  /** Whether the rating is readonly (default: false) */
  readonly?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Size variant for the stars */
  size?: "sm" | "md" | "lg";
}

export function StarRating({
  value,
  onChange,
  readonly = false,
  className,
  size = "md"
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Clamp value between 0 and 5
  const clampedValue = Math.max(0, Math.min(5, value));
  const displayRating = hoverRating !== null ? hoverRating : clampedValue;

  // Size variants for stars
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6"
  };

  const handleStarClick = (rating: number) => {
    if (!readonly && onChange) {
      onChange(rating);
    }
  };

  const handleStarHover = (rating: number) => {
    if (!readonly) {
      setHoverRating(rating);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoverRating(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (readonly) return;

    let newValue = clampedValue;
    
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        newValue = Math.max(0, clampedValue - 1);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        newValue = Math.min(5, clampedValue + 1);
        break;
      case 'Home':
        e.preventDefault();
        newValue = 0;
        break;
      case 'End':
        e.preventDefault();
        newValue = 5;
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        // Confirm current value - no change needed, just prevent default
        return;
      default:
        return;
    }

    if (onChange && newValue !== clampedValue) {
      onChange(newValue);
    }
  };

  // Determine if a star should be filled based on the display rating
  const getStarFillPercentage = (starIndex: number): number => {
    const starPosition = starIndex + 1;
    if (displayRating >= starPosition) {
      return 100;
    } else if (displayRating > starIndex && displayRating < starPosition) {
      return (displayRating - starIndex) * 100;
    }
    return 0;
  };

  return (
    <div
      className={cn(
        "flex items-center gap-1",
        !readonly && "cursor-pointer",
        className
      )}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleKeyDown}
      role={readonly ? "img" : "slider"}
      aria-label={readonly ? `${clampedValue} de 5 estrellas` : "Calificación"}
      {...(!readonly && {
        "aria-valuemin": 0,
        "aria-valuemax": 5,
        "aria-valuenow": clampedValue,
        tabIndex: 0
      })}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const starRating = index + 1;
        const fillPercentage = getStarFillPercentage(index);
        const isHovered = hoverRating !== null && starRating <= hoverRating;
        const isFilled = fillPercentage > 0;

        return (
          <div
            key={index}
            className={cn(
              "relative transition-all duration-150",
              !readonly && "hover-elevate rounded-sm p-0.5",
              !readonly && isHovered && "scale-110"
            )}
            onClick={() => handleStarClick(starRating)}
            onMouseEnter={() => handleStarHover(starRating)}
            aria-hidden={readonly}
            data-testid={`star-${starRating}`}
          >
            {/* Background star (empty state) */}
            <Star
              className={cn(
                sizeClasses[size],
                "transition-colors duration-150",
                readonly
                  ? "text-muted-foreground/40"
                  : isHovered
                  ? "text-primary/60"
                  : "text-muted-foreground/60"
              )}
              strokeWidth={1.5}
            />
            
            {/* Filled star overlay */}
            {fillPercentage > 0 && (
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath: `inset(0 ${100 - fillPercentage}% 0 0)`
                }}
              >
                <Star
                  className={cn(
                    sizeClasses[size],
                    "transition-colors duration-150",
                    readonly
                      ? "text-primary fill-primary"
                      : isHovered || isFilled
                      ? "text-primary fill-primary"
                      : "text-primary fill-primary"
                  )}
                  strokeWidth={1.5}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}