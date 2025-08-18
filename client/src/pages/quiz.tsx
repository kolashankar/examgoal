import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import QuizInterface from "@/components/quiz/QuizInterface";
import { 
  Clock, 
  BookOpen, 
  Target,
  Play,
  AlertCircle
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Quiz() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location, navigate] = useLocation();
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentSession, setCurrentSession] = useState<any>(null);

  // Get exam ID from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const examId = urlParams.get('exam');
    if (examId) {
      setSelectedExam(examId);
    }
  }, [location]);

  const { data: examCategories = [] } = useQuery({
    queryKey: ["/api/exam-categories"],
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["/api/subjects", selectedExam],
    enabled: !!selectedExam,
  });

  const { data: userProgress = {} } = useQuery({
    queryKey: ["/api/user/progress"],
    enabled: !!user,
  });

  const startQuizMutation = useMutation({
    mutationFn: async (params: { examId: string; subjectIds?: string[]; questionCount?: number }) => {
      const response = await apiRequest("POST", "/api/quiz/start", params);
      return await response.json();
    },
    onSuccess: (data) => {
      setCurrentSession(data.session);
      setQuizStarted(true);
      toast({ title: "Quiz started successfully!" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to start quiz", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    },
  });

  const handleExamSelect = (examId: string) => {
    setSelectedExam(examId);
    setSelectedSubjects([]);
    // Update URL without page refresh
    const url = new URL(window.location.href);
    url.searchParams.set('exam', examId);
    window.history.pushState({}, '', url.toString());
  };

  const handleSubjectToggle = (subjectId: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subjectId) 
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleStartQuiz = () => {
    if (!selectedExam) {
      toast({ title: "Please select an exam", variant: "destructive" });
      return;
    }

    startQuizMutation.mutate({
      examId: selectedExam,
      subjectIds: selectedSubjects.length > 0 ? selectedSubjects : undefined,
      questionCount: 30 // Default question count
    });
  };

  const handleQuizComplete = (sessionData: any) => {
    setQuizStarted(false);
    setCurrentSession(null);
    queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    navigate("/home");
  };

  const selectedExamData = examCategories.find((exam: any) => exam.id === selectedExam);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
            <p className="text-gray-600 mb-4">Please sign in to access the quiz</p>
            <Button onClick={() => window.location.href = "/api/login"}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (quizStarted && currentSession) {
    return (
      <QuizInterface 
        session={currentSession} 
        onComplete={handleQuizComplete}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                onClick={() => navigate("/home")}
                data-testid="button-back-home"
              >
                ← Back to Home
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Start New Quiz</h1>
                <p className="text-gray-600 mt-1">Choose your exam and subjects to begin practice</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Exam Selection */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="h-5 w-5 mr-2" />
                  Select Exam
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {examCategories.map((exam: any) => (
                    <div
                      key={exam.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedExam === exam.id
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleExamSelect(exam.id)}
                      data-testid={`exam-option-${exam.id}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-2">{exam.name}</h3>
                          <p className="text-gray-600 text-sm mb-3">{exam.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {exam.duration || 180} min
                            </span>
                            <span className="flex items-center">
                              <Target className="h-4 w-4 mr-1" />
                              {exam.totalMarks || 300} marks
                            </span>
                            <Badge variant="outline">
                              {exam.subjects?.length || 3} subjects
                            </Badge>
                          </div>
                        </div>
                        {selectedExam === exam.id && (
                          <div className="ml-4">
                            <Badge className="bg-primary text-white">Selected</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {examCategories.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No exams available</p>
                      <p className="text-sm">Please contact support</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Subject Selection */}
            {selectedExam && subjects.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Select Subjects (Optional)</CardTitle>
                  <p className="text-sm text-gray-600">
                    Leave empty to include all subjects
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {subjects.map((subject: any) => (
                      <div
                        key={subject.id}
                        className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedSubjects.includes(subject.id)
                            ? 'border-primary bg-primary/5'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleSubjectToggle(subject.id)}
                        data-testid={`subject-option-${subject.id}`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-medium">{subject.name}</h4>
                            <p className="text-sm text-gray-600">
                              {subject.questionCount || 100} questions
                            </p>
                          </div>
                          {selectedSubjects.includes(subject.id) && (
                            <Badge className="bg-primary text-white">✓</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Quiz Settings & Start */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Quiz Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedExamData && (
                  <>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Selected Exam</h4>
                      <p className="text-sm text-gray-600">{selectedExamData.name}</p>
                    </div>
                    
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Subjects</h4>
                      <p className="text-sm text-gray-600">
                        {selectedSubjects.length > 0 
                          ? `${selectedSubjects.length} selected`
                          : 'All subjects'
                        }
                      </p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Questions</h4>
                      <p className="text-sm text-gray-600">30 questions</p>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Duration</h4>
                      <p className="text-sm text-gray-600">
                        {selectedExamData.duration || 45} minutes
                      </p>
                    </div>

                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleStartQuiz}
                      disabled={!selectedExam || startQuizMutation.isPending}
                      data-testid="button-start-quiz"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      {startQuizMutation.isPending ? 'Starting...' : 'Start Quiz'}
                    </Button>
                  </>
                )}

                {!selectedExam && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Please select an exam to configure quiz settings.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Previous Attempts */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Your Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Tests Taken</span>
                    <span className="font-medium">
                      {(userProgress as any)?.testsTaken || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Average Score</span>
                    <span className="font-medium">
                      {(userProgress as any)?.averageScore || 0}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Best Score</span>
                    <span className="font-medium text-green-600">
                      {(userProgress as any)?.bestScore || 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}