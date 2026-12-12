import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const InterviewLoading = () => {
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            navigate("/interview");
          }, 500);
          return 100;
        }
        return prev + (100 / 15); 
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-lg card-glow">
        <CardContent className="p-8 text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 pulse-primary">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <div className="w-6 h-6 bg-primary-foreground rounded-full animate-bounce"></div>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Preparing Your Interview
            </h1>
            <p className="text-muted-foreground">
              Our AI is generating personalized questions for you...
            </p>
          </div>

          <div className="space-y-4">
            <Progress value={progress} className="w-full h-3" />
            <p className="text-sm text-muted-foreground">
              {Math.round(progress)}% Complete
            </p>
          </div>

          <div className="mt-8 space-y-2 text-sm text-muted-foreground">
            <p>✓ Analyzing your profile and preferences</p>
            <p>✓ Generating role-specific questions</p>
            <p>✓ Preparing evaluation framework</p>
            <p className={progress > 80 ? "text-primary font-medium" : ""}>
              {progress > 80 ? "✓" : "○"} Setting up interview environment
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InterviewLoading;