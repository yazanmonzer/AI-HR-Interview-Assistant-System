import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const CandidateLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    jobRole: "",
    level: "",
    framework: ""
  });

  const navigate = useNavigate();
  const { toast } = useToast();

  
  const jobRoles = [
    "Backend Engineer",
    "Frontend Engineer",
    "Mobile Developer",
    "SQL Engineer",
    "AI Engineer"
  ];

  
  const frameworksMap: Record<string, string[]> = {
    "Backend Engineer": ["Laravel", "Node.js", "Django"],
    "Frontend Engineer": ["React", "Vue.js", "Angular"],
    "Mobile Developer": ["Flutter"],
    "SQL Engineer": ["SQL"],
    "AI Engineer": ["ML Engineer", "Data Scientist"]
  };

  const levels = ["Junior", "Mid-level", "Senior"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.jobRole || !formData.level || !formData.framework) {
      toast({
        title: "Missing Information",
        description: "Please select job role, level, and framework",
        variant: "destructive"
      });
      return;
    }

    
    localStorage.setItem(
      "candidateData",
      JSON.stringify({
        email: formData.email,
        jobRole: formData.jobRole,
        level: formData.level,
        framework: formData.framework
      })
    );

    toast({
      title: "Login Successful",
      description: `Welcome to your ${formData.framework} interview portal`
    });
    navigate("/candidate/home");
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-md card-glow">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Candidate Login</CardTitle>
          <CardDescription>Sign in and set your interview preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1"
              />
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1"
              />
            </div>

            {/* Job Role */}
            <div>
              <Label htmlFor="jobRole">Job Role</Label>
              <Select
                value={formData.jobRole}
                onValueChange={(value) =>
                  setFormData({ ...formData, jobRole: value, framework: "" })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select your target role" />
                </SelectTrigger>
                <SelectContent>
                  {jobRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Framework (depends on job role) */}
            {formData.jobRole && (
              <div>
                <Label htmlFor="framework">Framework</Label>
                <Select
                  value={formData.framework}
                  onValueChange={(value) => setFormData({ ...formData, framework: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select your framework" />
                  </SelectTrigger>
                  <SelectContent>
                    {frameworksMap[formData.jobRole]?.map((fw) => (
                      <SelectItem key={fw} value={fw}>
                        {fw}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Experience Level */}
            <div>
              <Label htmlFor="level">Experience Level</Label>
              <Select
                value={formData.level}
                onValueChange={(value) => setFormData({ ...formData, level: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select your level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full btn-professional">
              Start Interview Process
            </Button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/candidate/register" className="text-primary hover:underline font-medium">
                Sign up
              </Link>
            </p>
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Are you an HR Admin?{" "}
                <Link to="/admin/login" className="text-primary hover:underline font-medium">
                  Admin Login
                </Link>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CandidateLogin;
