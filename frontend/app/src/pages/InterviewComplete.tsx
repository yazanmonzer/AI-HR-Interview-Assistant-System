import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, User, Calendar, Clock, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const InterviewComplete = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const candidateData = JSON.parse(localStorage.getItem("candidateData") || "{}");

  const handleBackToHome = () => {
    navigate("/candidate/home");
  };

  const handleSignOut = () => {
    localStorage.removeItem("candidateData");
    localStorage.removeItem("isLoggedIn");
    toast({
      title: "Signed out successfully",
      description: "Thank you for using our interview platform"
    });
    navigate("/");
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl card-glow">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-accent" />
          </div>
          <CardTitle className="text-3xl font-bold">Interview Complete!</CardTitle>
          <p className="text-muted-foreground text-lg">
            Thank you for taking the time to interview with us
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Interview Summary */}
          <div className="bg-muted/50 rounded-lg p-6">
            <h3 className="font-semibold mb-4">Interview Summary</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <span>Position: {candidateData.jobRole}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span>Level: {candidateData.level}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <span>Duration: ~8 minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-accent" />
                <span>Questions: 8/8 completed</span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="space-y-4">
            <h3 className="font-semibold">What Happens Next?</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-primary">1</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">AI Analysis</p>
                  <p>Our AI will analyze your responses and provide detailed insights to our HR team.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-primary">2</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">HR Review</p>
                  <p>Our hiring team will review your interview performance and overall fit for the role.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-semibold text-primary">3</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Follow-up</p>
                  <p>We'll contact you within 3-5 business days with an update on your application.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Advice */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
            <h3 className="font-semibold text-primary mb-3">Professional Advice</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Continue developing your technical skills and stay updated with industry trends</p>
              <p>• Practice articulating your experiences and achievements clearly</p>
              <p>• Build projects that demonstrate your problem-solving abilities</p>
              <p>• Consider contributing to open-source projects in your field</p>
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <Button onClick={handleBackToHome} className="btn-professional">
              Return to Home
            </Button>
            <Button onClick={handleSignOut} variant="outline" className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InterviewComplete;