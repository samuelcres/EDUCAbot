import { useState } from "react";
import { StarRating } from "@/components/StarRating";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function StarRatingTest() {
  const [interactiveRating1, setInteractiveRating1] = useState(3);
  const [interactiveRating2, setInteractiveRating2] = useState(0);
  const [interactiveRating3, setInteractiveRating3] = useState(4);

  const resetRatings = () => {
    setInteractiveRating1(3);
    setInteractiveRating2(0);
    setInteractiveRating3(4);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">StarRating Component Test</h1>
            <p className="text-muted-foreground">
              Testing all variants and states of the StarRating component
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="grid gap-6">
          {/* Interactive Ratings */}
          <Card>
            <CardHeader>
              <CardTitle>Interactive Ratings</CardTitle>
              <CardDescription>
                Click on stars to change the rating. Hover to see preview effects.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium min-w-[100px]">Medium Size:</span>
                  <StarRating
                    value={interactiveRating1}
                    onChange={setInteractiveRating1}
                    data-testid="interactive-rating-1"
                  />
                  <Badge variant="secondary">{interactiveRating1}/5</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Current rating: {interactiveRating1} stars
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium min-w-[100px]">Start from 0:</span>
                  <StarRating
                    value={interactiveRating2}
                    onChange={setInteractiveRating2}
                    data-testid="interactive-rating-2"
                  />
                  <Badge variant="secondary">{interactiveRating2}/5</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Current rating: {interactiveRating2} stars
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium min-w-[100px]">Large Size:</span>
                  <StarRating
                    value={interactiveRating3}
                    onChange={setInteractiveRating3}
                    size="lg"
                    data-testid="interactive-rating-3"
                  />
                  <Badge variant="secondary">{interactiveRating3}/5</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Current rating: {interactiveRating3} stars
                </p>
              </div>

              <Button onClick={resetRatings} variant="outline" data-testid="button-reset">
                Reset Ratings
              </Button>
            </CardContent>
          </Card>

          {/* Readonly Ratings */}
          <Card>
            <CardHeader>
              <CardTitle>Readonly Ratings</CardTitle>
              <CardDescription>
                Display-only ratings with fractional values support.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">Perfect Score:</span>
                <StarRating value={5} readonly />
                <Badge>5.0/5</Badge>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">High Rating:</span>
                <StarRating value={4.7} readonly />
                <Badge>4.7/5</Badge>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">Good Rating:</span>
                <StarRating value={4.2} readonly />
                <Badge>4.2/5</Badge>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">Average Rating:</span>
                <StarRating value={3.5} readonly />
                <Badge>3.5/5</Badge>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">Low Rating:</span>
                <StarRating value={2.1} readonly />
                <Badge>2.1/5</Badge>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">Poor Rating:</span>
                <StarRating value={1.3} readonly />
                <Badge>1.3/5</Badge>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[120px]">No Rating:</span>
                <StarRating value={0} readonly />
                <Badge variant="outline">0/5</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Size Variants */}
          <Card>
            <CardHeader>
              <CardTitle>Size Variants</CardTitle>
              <CardDescription>
                Different size options for various use cases.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[100px]">Small:</span>
                <StarRating value={4} readonly size="sm" />
                <span className="text-sm text-muted-foreground">For compact layouts</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[100px]">Medium:</span>
                <StarRating value={4} readonly size="md" />
                <span className="text-sm text-muted-foreground">Default size</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-medium min-w-[100px]">Large:</span>
                <StarRating value={4} readonly size="lg" />
                <span className="text-sm text-muted-foreground">For emphasis</span>
              </div>
            </CardContent>
          </Card>

          {/* Usage Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Examples</CardTitle>
              <CardDescription>
                Code examples for implementing the StarRating component.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Interactive Rating:</h4>
                <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
                  <code>{`<StarRating 
  value={rating} 
  onChange={(newRating) => setRating(newRating)} 
/>`}</code>
                </pre>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Readonly Rating:</h4>
                <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
                  <code>{`<StarRating 
  value={4.2} 
  readonly 
/>`}</code>
                </pre>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold">With Custom Size:</h4>
                <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
                  <code>{`<StarRating 
  value={rating} 
  onChange={setRating} 
  size="lg"
/>`}</code>
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}