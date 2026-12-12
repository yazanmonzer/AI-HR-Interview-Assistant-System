import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Brain, Shield, Award } from "lucide-react";

const CandidateHome = () => {
  const navigate = useNavigate();
  const candidateData = JSON.parse(localStorage.getItem("candidateData") || "{}");

  const handleStartInterview = () => {
    navigate("/interview/loading");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-hero text-primary-foreground py-6">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">AI HR ASSISTANT</h1>
              <p className="text-primary-foreground/80">Advanced Interview Intelligence</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">WELCOME</p>
              <p className="font-semibold">{candidateData.name}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Interview Setup Card */}
        <div className="max-w-4xl mx-auto">
          <Card className="card-glow mb-8">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold mb-2">Ready for Your Interview?</CardTitle>
              <CardDescription className="text-lg">
                You're interviewing for <Badge variant="outline" className="mx-1">{candidateData.jobRole}</Badge> 
                at <Badge variant="outline" className="mx-1">{candidateData.level}</Badge> level
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button onClick={handleStartInterview} className="btn-hero text-lg">
                Start Interview
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                The interview will begin immediately after you click the button
              </p>
            </CardContent>
          </Card>

          {/* Company Information */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  About RecruitEase AI
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  We're a cutting-edge technology company specializing in AI-powered recruitment solutions. 
                  Our platform helps companies identify top talent through intelligent interviews and 
                  comprehensive candidate assessment.
                </p>
              </CardContent>
            </Card>

            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  Our Services
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• AI-powered interview analysis</li>
                  <li>• Real-time candidate evaluation</li>
                  <li>• Skill-based assessment tools</li>
                  <li>• Comprehensive reporting dashboards</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Interview Features */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="text-center">What to Expect in Your Interview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Brain className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">AI-Generated Questions</h3>
                  <p className="text-sm text-muted-foreground">
                    Tailored questions based on your role and experience level
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">Secure Environment</h3>
                  <p className="text-sm text-muted-foreground">
                    Protected interview space with integrity monitoring
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Award className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">Fair Assessment</h3>
                  <p className="text-sm text-muted-foreground">
                    Objective evaluation based on your responses and skills
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CandidateHome;