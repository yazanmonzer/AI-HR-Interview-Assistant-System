import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Download, User, Calendar, Clock, AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

const CandidateDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  
  const candidate = {
    id: 1,
    name: "Omar Ahmad",
    email: "OmarAhmad7@email.com",
    jobRole: "Backend Engineer",
    level: "Senior",
    interviewDate: "2024-08-25",
    interviewTime: "14:30",
    duration: "8 minutes",
    finalScore: 85,
    cheatingFlags: 0,
    status: "Completed"
  };

  const questions = [
    {
      id: 1,
      question: "What is Laravel and why is it used?",
      answer: "Laravel is a PHP framework used to build web applications using MVC architecture.",
      score: 88,
      categories: ["Communication", "Experience"],
      duration: "2m 15s"
    },
    {
      id: 2,
      question: "Explain the MVC architecture in Laravel.",
      answer: "MVC separates application logic (Model), UI (View), and request handling (Controller).",
      score: 92,
      categories: ["Technical Skills", "Problem Solving"],
      duration: "2m 45s"
    },
    {
      id: 3,
      question: "How do you approach problem-solving in your development work?",
      answer: "My approach to problem-solving involves breaking down complex issues into smaller components...",
      score: 85,
      categories: ["Problem Solving", "Methodology"],
      duration: "1m 55s"
    },
    {
      id: 4,
      question: "What is a migration in Laravel?",
      answer: "A migration is a version-controlled way to modify the database schema.",
      score: 78,
      categories: ["Technical Skills"],
      duration: "1m 30s"
    }
  ];

  const cheatingLog = [
    
  ];

  const scoreBreakdown = {
    technical: 85,
    communication: 88,
    problemSolving: 87,
    experience: 90
  };

  const handleBack = () => {
    navigate("/admin/dashboard");
  };

  const handleExportReport = () => {
    
    console.log("Exporting report for candidate:", candidate.name);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-hero text-primary-foreground py-6">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleBack}
              className="text-primary-foreground hover:bg-primary-foreground/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">Candidate Details</h1>
              <p className="text-primary-foreground/80">Comprehensive interview analysis and results</p>
            </div>
            <Button 
              variant="secondary" 
              onClick={handleExportReport}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export Report
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Candidate Overview */}
        <Card className="card-glow mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">{candidate.name}</CardTitle>
                  <CardDescription className="text-lg">{candidate.email}</CardDescription>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="outline">{candidate.jobRole}</Badge>
                    <Badge variant="outline">{candidate.level}</Badge>
                    <Badge variant={candidate.status === "Completed" ? "secondary" : "outline"}>
                      {candidate.status}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">{candidate.finalScore}%</div>
                <p className="text-sm text-muted-foreground">Overall Score</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">{candidate.interviewDate}</p>
                  <p className="text-sm text-muted-foreground">Interview Date</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">{candidate.duration}</p>
                  <p className="text-sm text-muted-foreground">Duration</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {candidate.cheatingFlags > 0 ? (
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-accent" />
                )}
                <div>
                  <p className="font-medium">
                    {candidate.cheatingFlags > 0 ? `${candidate.cheatingFlags} Flags` : "Clean"}
                  </p>
                  <p className="text-sm text-muted-foreground">Integrity Check</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">{questions.length}/8</p>
                  <p className="text-sm text-muted-foreground">Questions Completed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Score Breakdown */}
        <Card className="card-elevated mb-8">
          <CardHeader>
            <CardTitle>Score Breakdown</CardTitle>
            <CardDescription>Performance analysis across key areas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Technical Skills</span>
                    <span className="text-primary font-semibold">{scoreBreakdown.technical}%</span>
                  </div>
                  <Progress value={scoreBreakdown.technical} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Communication</span>
                    <span className="text-primary font-semibold">{scoreBreakdown.communication}%</span>
                  </div>
                  <Progress value={scoreBreakdown.communication} className="h-2" />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Problem Solving</span>
                    <span className="text-primary font-semibold">{scoreBreakdown.problemSolving}%</span>
                  </div>
                  <Progress value={scoreBreakdown.problemSolving} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">Experience</span>
                    <span className="text-primary font-semibold">{scoreBreakdown.experience}%</span>
                  </div>
                  <Progress value={scoreBreakdown.experience} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Analysis */}
        <Tabs defaultValue="questions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="questions">Question Analysis</TabsTrigger>
            <TabsTrigger value="integrity">Integrity Report</TabsTrigger>
          </TabsList>

          <TabsContent value="questions">
            <div className="space-y-4">
              {questions.map((q, index) => (
                <Card key={q.id} className="card-elevated">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                        <CardDescription className="mt-2 text-base">
                          {q.question}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{q.score}%</Badge>
                        <Badge variant="outline">{q.duration}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Candidate Response:</h4>
                        <p className="text-muted-foreground leading-relaxed bg-muted/50 p-4 rounded-lg">
                          {q.answer}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Assessment Categories:</h4>
                        <div className="flex gap-2">
                          {q.categories.map((category) => (
                            <Badge key={category} variant="outline">
                              {category}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="integrity">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-accent" />
                  Integrity Report
                </CardTitle>
                <CardDescription>
                  Analysis of candidate behavior during the interview
                </CardDescription>
              </CardHeader>
              <CardContent>
                {cheatingLog.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-accent mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Clean Interview</h3>
                    <p className="text-muted-foreground">
                      No integrity violations detected during this interview. 
                      The candidate maintained proper focus and did not exhibit any suspicious behavior.
                    </p>
                    <div className="grid md:grid-cols-3 gap-4 mt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">0</div>
                        <div className="text-sm text-muted-foreground">Tab Switches</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">0</div>
                        <div className="text-sm text-muted-foreground">Gaze Violations</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-accent">100%</div>
                        <div className="text-sm text-muted-foreground">Focus Time</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* cheating incidents here */}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CandidateDetail;