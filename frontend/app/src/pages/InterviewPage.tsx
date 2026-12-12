import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mic, Video, Clock, AlertTriangle, VideoOff, MicOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const InterviewPage = () => {
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const totalQuestions = 8;
  const candidateData = JSON.parse(localStorage.getItem("candidateData") || "{}");

  
  const questions = [
    "What is Laravel and why is it used?",
    "What is a migration in Laravel?",
    "Explain the MVC architecture in Laravel.",
    "What is Laravel Mix?",
    "What is Artisan in Laravel?",
    "How do you create a new Laravel project?",
    "What does tap() do?",
    "How is rate limiting implemented?",
    "Define a global scope?"
  ];

  
  useEffect(() => {
    initializeCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleNextQuestion();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion]);

  const initializeCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera and microphone access for the interview.",
        variant: "destructive"
      });
    }
  };

  const toggleCamera = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isCameraOn;
        setIsCameraOn(!isCameraOn);
      }
    }
  };

  const toggleMic = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isMicOn;
        setIsMicOn(!isMicOn);
      }
    }
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    
  };

  const handleNextQuestion = () => {
    if (currentQuestion >= totalQuestions) {
      navigate("/interview/complete");
    } else {
      setCurrentQuestion(prev => prev + 1);
      setTimeLeft(60);
      setIsRecording(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (currentQuestion / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b py-4">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-semibold">Interview in Progress</h1>
              <p className="text-sm text-muted-foreground">
                {candidateData.jobRole} - {candidateData.level}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline">
                Question {currentQuestion} of {totalQuestions}
              </Badge>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4" />
                <span className={timeLeft <= 10 ? "text-destructive font-bold" : "text-muted-foreground"}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </div>
          <Progress value={progressPercentage} className="mt-4" />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Feed */}
          <div className="lg:col-span-1">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Video Feed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {!isCameraOn && (
                    <div className="absolute inset-0 bg-muted flex items-center justify-center">
                      <VideoOff className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <div className="w-3 h-3 bg-destructive rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant={isCameraOn ? "outline" : "destructive"} 
                    size="sm" 
                    className="flex-1"
                    onClick={toggleCamera}
                  >
                    {isCameraOn ? <Video className="w-4 h-4 mr-2" /> : <VideoOff className="w-4 h-4 mr-2" />}
                    {isCameraOn ? "Camera On" : "Camera Off"}
                  </Button>
                  <Button 
                    variant={isMicOn ? "outline" : "destructive"} 
                    size="sm" 
                    className="flex-1"
                    onClick={toggleMic}
                  >
                    {isMicOn ? <Mic className="w-4 h-4 mr-2" /> : <MicOff className="w-4 h-4 mr-2" />}
                    {isMicOn ? "Mic On" : "Mic Off"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Interview Guidelines */}
            <Card className="card-elevated mt-4">
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p>• Look directly at the camera</p>
                <p>• Speak clearly and at normal pace</p>
                <p>• Stay focused on the interview</p>
                <p>• Switching tabs may be detected</p>
              </CardContent>
            </Card>
          </div>

          {/* Question & Response */}
          <div className="lg:col-span-2">
            <Card className="card-glow h-full">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Interview Question {currentQuestion}</span>
                  <Badge variant={timeLeft <= 10 ? "destructive" : "secondary"}>
                    {formatTime(timeLeft)} remaining
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col h-full">
                <div className="flex-1">
                  <div className="bg-muted/50 rounded-lg p-6 mb-6">
                    <p className="text-lg leading-relaxed">
                      {questions[currentQuestion - 1]}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-destructive animate-pulse' : 'bg-muted'}`}></div>
                      <span className="text-sm text-muted-foreground">
                        {isRecording ? "Recording your response..." : "Click to start recording"}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {!isRecording ? (
                        <Button onClick={handleStartRecording} className="btn-professional">
                          <Mic className="w-4 h-4 mr-2" />
                          Start Recording
                        </Button>
                      ) : (
                        <Button onClick={handleStopRecording} variant="destructive">
                          <Mic className="w-4 h-4 mr-2" />
                          Stop Recording
                        </Button>
                      )}
                      
                      <Button onClick={handleNextQuestion} variant="outline">
                        {currentQuestion >= totalQuestions ? "Complete Interview" : "Next Question"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewPage;