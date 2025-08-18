import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import QuestionNavigator from "./QuestionNavigator";
import { 
  Clock, 
  BookOpen, 
  Flag,
  ChevronLeft,
  ChevronRight,
  Save,
  AlertCircle
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface QuizInterfaceProps {
  session: any;
  onComplete: (sessionData: any) => void;
}

export default function QuizInterface({ session, onComplete }: QuizInterfaceProps) {
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [markedQuestions, setMarkedQuestions] = useState<Set<string>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState(session?.duration * 60 || 3600); // in seconds
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const { data: questions = [] } = useQuery({
    queryKey: ["/api/quiz/questions", session?.id],
    enabled: !!session?.id,
  });

  const saveAnswerMutation = useMutation({
    mutationFn: async (answerData: any) => {
      const response = await apiRequest("POST", "/api/quiz/answer", answerData);
      return await response.json();
    },
    onSuccess: () => {
      // Auto-save successful
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to save answer", 
        description: "Your answer will be saved when you navigate",
        variant: "destructive" 
      });
    },
  });

  const submitQuizMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/quiz/submit", { 
        sessionId: session.id,
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId,
          ...answer
        }))
      });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({ title: "Quiz submitted successfully!" });
      onComplete(data);
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to submit quiz", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    },
  });

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleAutoSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  // Auto-save answers
  useEffect(() => {
    const currentQuestion = questions[currentQuestionIndex];
    if (currentQuestion && answers[currentQuestion.id]) {
      const saveTimer = setTimeout(() => {
        saveAnswerMutation.mutate({
          sessionId: session.id,
          questionId: currentQuestion.id,
          ...answers[currentQuestion.id]
        });
      }, 2000); // Save after 2 seconds of inactivity

      return () => clearTimeout(saveTimer);
    }
  }, [answers, currentQuestionIndex]);

  const handleAutoSubmit = () => {
    toast({ 
      title: "Time's up!", 
      description: "Quiz is being submitted automatically",
      variant: "destructive" 
    });
    submitQuizMutation.mutate();
  };

  const handleAnswer = (questionId: string, answerData: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...answerData,
        timestamp: new Date().toISOString()
      }
    }));
  };

  const handleMarkQuestion = (questionId: string) => {
    setMarkedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const navigateToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  const handlePrevious = () => {
    navigateToQuestion(currentQuestionIndex - 1);
  };

  const handleNext = () => {
    navigateToQuestion(currentQuestionIndex + 1);
  };

  const handleSubmit = () => {
    setShowSubmitConfirm(true);
  };

  const confirmSubmit = () => {
    submitQuizMutation.mutate();
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (questionId: string) => {
    if (answers[questionId]) return 'answered';
    if (markedQuestions.has(questionId)) return 'marked';
    return 'not-answered';
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const answeredCount = Object.keys(answers).length;
  const markedCount = markedQuestions.size;
  const notAnsweredCount = questions.length - answeredCount;

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading quiz questions...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {session?.examName || 'Quiz Session'}
              </h1>
              <Badge variant="outline">
                Question {currentQuestionIndex + 1} of {questions.length}
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-lg ${
                timeRemaining < 300 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
              }`}>
                <Clock className="h-4 w-4" />
                <span className="font-mono font-medium" data-testid="timer">
                  {formatTime(timeRemaining)}
                </span>
              </div>
              
              <Button 
                variant="outline"
                onClick={handleSubmit}
                disabled={submitQuizMutation.isPending}
                data-testid="button-submit-quiz"
              >
                <Save className="h-4 w-4 mr-2" />
                Submit Quiz
              </Button>
            </div>
          </div>
          
          <div className="mt-4">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>Progress: {Math.round(progress)}%</span>
              <span>
                Answered: {answeredCount} | Marked: {markedCount} | Remaining: {notAnsweredCount}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigator */}
          <div className="lg:col-span-1">
            <QuestionNavigator
              questions={questions}
              currentIndex={currentQuestionIndex}
              answers={answers}
              markedQuestions={markedQuestions}
              onNavigate={navigateToQuestion}
            />
          </div>

          {/* Main Question Area */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Question {currentQuestionIndex + 1}
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      {currentQuestion.subject?.name || 'General'}
                    </Badge>
                    <Badge variant={currentQuestion.difficulty === 'hard' ? 'destructive' : 
                                   currentQuestion.difficulty === 'medium' ? 'secondary' : 'default'}>
                      {currentQuestion.difficulty || 'Medium'}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-6">
                  {/* Question Text */}
                  <div 
                    className="text-lg leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: currentQuestion.questionText }}
                    data-testid="question-text"
                  />

                  {/* Question Image */}
                  {currentQuestion.imageUrl && (
                    <div className="flex justify-center">
                      <img 
                        src={currentQuestion.imageUrl} 
                        alt="Question illustration"
                        className="max-w-full h-auto rounded-lg border"
                      />
                    </div>
                  )}

                  {/* Answer Options */}
                  <div className="space-y-3">
                    {currentQuestion.type === 'mcq' && (
                      <div className="space-y-3">
                        {currentQuestion.options?.map((option: any, index: number) => (
                          <label
                            key={index}
                            className={`flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                              answers[currentQuestion.id]?.selectedOption === option.id
                                ? 'border-primary bg-primary/5'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            data-testid={`option-${index}`}
                          >
                            <input
                              type="radio"
                              name={`question-${currentQuestion.id}`}
                              value={option.id}
                              checked={answers[currentQuestion.id]?.selectedOption === option.id}
                              onChange={(e) => handleAnswer(currentQuestion.id, {
                                selectedOption: option.id,
                                selectedOptions: [option.id]
                              })}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">
                                  {String.fromCharCode(65 + index)}.
                                </span>
                                <span dangerouslySetInnerHTML={{ __html: option.text }} />
                              </div>
                              {option.imageUrl && (
                                <img 
                                  src={option.imageUrl} 
                                  alt={`Option ${String.fromCharCode(65 + index)}`}
                                  className="mt-2 max-w-xs h-auto rounded border"
                                />
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    )}

                    {currentQuestion.type === 'multi_select' && (
                      <div className="space-y-3">
                        {currentQuestion.options?.map((option: any, index: number) => (
                          <label
                            key={index}
                            className={`flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                              answers[currentQuestion.id]?.selectedOptions?.includes(option.id)
                                ? 'border-primary bg-primary/5'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            data-testid={`option-${index}`}
                          >
                            <input
                              type="checkbox"
                              value={option.id}
                              checked={answers[currentQuestion.id]?.selectedOptions?.includes(option.id) || false}
                              onChange={(e) => {
                                const currentSelections = answers[currentQuestion.id]?.selectedOptions || [];
                                const newSelections = e.target.checked
                                  ? [...currentSelections, option.id]
                                  : currentSelections.filter((id: string) => id !== option.id);
                                
                                handleAnswer(currentQuestion.id, {
                                  selectedOptions: newSelections
                                });
                              }}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">
                                  {String.fromCharCode(65 + index)}.
                                </span>
                                <span dangerouslySetInnerHTML={{ __html: option.text }} />
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}

                    {currentQuestion.type === 'numerical' && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Enter your numerical answer:
                          </label>
                          <input
                            type="number"
                            step="any"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                            value={answers[currentQuestion.id]?.numericalAnswer || ''}
                            onChange={(e) => handleAnswer(currentQuestion.id, {
                              numericalAnswer: parseFloat(e.target.value) || 0
                            })}
                            placeholder="Enter numerical answer"
                            data-testid="numerical-input"
                          />
                        </div>
                        {currentQuestion.unit && (
                          <p className="text-sm text-gray-600">
                            Unit: {currentQuestion.unit}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Navigation and Actions */}
            <div className="flex justify-between items-center mt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
                data-testid="button-previous"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <div className="flex items-center space-x-3">
                <Button
                  variant={markedQuestions.has(currentQuestion.id) ? "default" : "outline"}
                  onClick={() => handleMarkQuestion(currentQuestion.id)}
                  data-testid="button-mark"
                >
                  <Flag className="h-4 w-4 mr-2" />
                  {markedQuestions.has(currentQuestion.id) ? 'Unmark' : 'Mark'}
                </Button>

                <Button
                  onClick={() => {
                    // Clear answer for current question
                    setAnswers(prev => {
                      const newAnswers = { ...prev };
                      delete newAnswers[currentQuestion.id];
                      return newAnswers;
                    });
                  }}
                  variant="outline"
                  data-testid="button-clear"
                >
                  Clear
                </Button>
              </div>

              <Button
                onClick={handleNext}
                disabled={currentQuestionIndex === questions.length - 1}
                data-testid="button-next"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertCircle className="h-5 w-5 mr-2 text-amber-500" />
                Confirm Submission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <AlertDescription>
                    Are you sure you want to submit your quiz? You cannot change your answers after submission.
                  </AlertDescription>
                </Alert>

                <div className="text-sm text-gray-600">
                  <p>Summary:</p>
                  <ul className="mt-2 space-y-1">
                    <li>• Answered: {answeredCount} questions</li>
                    <li>• Marked: {markedCount} questions</li>
                    <li>• Not answered: {notAnsweredCount} questions</li>
                    <li>• Time remaining: {formatTime(timeRemaining)}</li>
                  </ul>
                </div>

                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowSubmitConfirm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={confirmSubmit}
                    disabled={submitQuizMutation.isPending}
                    className="flex-1"
                    data-testid="button-confirm-submit"
                  >
                    {submitQuizMutation.isPending ? 'Submitting...' : 'Submit'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}