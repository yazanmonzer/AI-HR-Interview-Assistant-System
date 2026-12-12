import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, Eye, AlertTriangle, Users, TrendingUp, Clock } from "lucide-react";

const AdminDashboard = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterLevel, setFilterLevel] = useState("all");
  const navigate = useNavigate();
  
  const adminData = JSON.parse(localStorage.getItem("adminData") || "{}");

  // Mock candidate data
  const candidates = [
    {
      id: 1,
      name: "Omar Ahmad",
      email: "OmarAhmad7@email.com",
      jobRole: "Backend Engineer",
      level: "Senior",
      interviewDate: "2024-08-25",
      finalScore: 85,
      cheatingFlags: 0,
      status: "Completed"
    },
    {
      id: 2,
      name: "Sameer Ahmad",
      email: "Sameer789@email.com",
      jobRole: "Data Scientist",
      level: "Mid-level",
      interviewDate: "2024-08-25",
      finalScore: 78,
      cheatingFlags: 1,
      status: "Completed"
    },
    {
      id: 3,
      name: "Sami Omar",
      email: "Sami.Omar@email.com",
      jobRole: "Product Manager",
      level: "Senior",
      interviewDate: "2024-08-24",
      finalScore: 92,
      cheatingFlags: 0,
      status: "Completed"
    },
    {
      id: 4,
      name: "Hadi Ahmad",
      email: "Hadi1999@email.com",
      jobRole: "UX Designer",
      level: "Junior",
      interviewDate: "2024-08-24",
      finalScore: 71,
      cheatingFlags: 2,
      status: "Under Review"
    },
    {
      id: 5,
      name: "Ammar Eid",
      email: "Ammar456@email.com",
      jobRole: "DevOps Engineer",
      level: "Mid-level",
      interviewDate: "2024-08-23",
      finalScore: 88,
      cheatingFlags: 0,
      status: "Completed"
    }
  ];

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || candidate.jobRole === filterRole;
    const matchesLevel = filterLevel === "all" || candidate.level === filterLevel;
    
    return matchesSearch && matchesRole && matchesLevel;
  });

  const handleViewCandidate = (candidateId: number) => {
    navigate(`/admin/candidate/${candidateId}`);
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-accent";
    if (score >= 70) return "text-orange-500";
    return "text-destructive";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 85) return "secondary";
    if (score >= 70) return "outline";
    return "destructive";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-hero text-primary-foreground py-6">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">HR Admin Dashboard</h1>
              <p className="text-primary-foreground/80">Manage interviews and candidate assessments</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">WELCOME</p>
              <p className="font-semibold">{adminData.name}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{candidates.length}</p>
                  <p className="text-sm text-muted-foreground">Total Candidates</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {Math.round(candidates.reduce((acc, c) => acc + c.finalScore, 0) / candidates.length)}
                  </p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {candidates.filter(c => c.cheatingFlags > 0).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Flagged</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {candidates.filter(c => c.status === "Under Review").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="card-elevated mb-6">
          <CardHeader>
            <CardTitle>Candidate Management</CardTitle>
            <CardDescription>Search, filter, and manage all candidate interviews</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="Software Engineer">Software Engineer</SelectItem>
                  <SelectItem value="Data Scientist">Data Scientist</SelectItem>
                  <SelectItem value="Product Manager">Product Manager</SelectItem>
                  <SelectItem value="UX Designer">UX Designer</SelectItem>
                  <SelectItem value="DevOps Engineer">DevOps Engineer</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="Junior">Junior</SelectItem>
                  <SelectItem value="Mid-level">Mid-level</SelectItem>
                  <SelectItem value="Senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Candidates Table */}
        <Card className="card-elevated">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidate</TableHead>
                  <TableHead>Role & Level</TableHead>
                  <TableHead>Interview Date</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Flags</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCandidates.map((candidate) => (
                  <TableRow key={candidate.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{candidate.name}</p>
                        <p className="text-sm text-muted-foreground">{candidate.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{candidate.jobRole}</p>
                        <Badge variant="outline" className="text-xs">
                          {candidate.level}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{candidate.interviewDate}</TableCell>
                    <TableCell>
                      <Badge variant={getScoreBadge(candidate.finalScore)}>
                        {candidate.finalScore}%
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {candidate.cheatingFlags > 0 ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {candidate.cheatingFlags}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Clean</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={candidate.status === "Completed" ? "secondary" : "outline"}>
                        {candidate.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewCandidate(candidate.id)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;