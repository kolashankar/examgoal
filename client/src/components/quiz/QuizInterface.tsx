import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { QuestionNavigator } from "./QuestionNavigator";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Clock, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";

interface QuizInterfaceProps {
  mockTest: any;
  attemptId: string;
}

export function QuizInterface({ mockTest, attemptId }: QuizInterfaceProps) {
  const { toast } = useToast();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(mockTest.duration * 60); // Convert to seconds
  const [responses, setResponses] = useState<Record<number, any>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<Set<number>>(new Set());

  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ["/api/questions", { examCategoryId: mockTest.examCategoryId, limit: mockTest.totalQuestions }],
    retry: false,
  });

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleSubmitQuiz();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const updateAttemptMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/test-attempts/${attemptId}`, data);
      return await response.json();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      }
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: async (questionId: string) => {
      if (bookmarkedQuestions.has(currentQuestionIndex)) {
        await apiRequest("DELETE", `/api/bookmarks/${questionId}`);
      } else {
        await apiRequest("POST", "/api/bookmarks", { questionId });
      }
    },
    onSuccess: () => {
      const newBookmarks = new Set(bookmarkedQuestions);
      if (newBookmarks.has(currentQuestionIndex)) {
        newBookmarks.delete(currentQuestionIndex);
      } else {
        newBookmarks.add(currentQuestionIndex);
      }
      setBookmarkedQuestions(newBookmarks);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      }
    },
  });

  const handleSubmitQuiz = () => {
    const correctAnswers = questions?.reduce((count: number, question: any, index: number) => {
      const userResponse = responses[index];
      if (!userResponse) return count;
      
      if (question.type === 'mcq' && userResponse === question.correctAnswer) {
        return count + 1;
      }
      if (question.type === 'multi_select') {
        const correctOptions = JSON.parse(question.correctAnswer);
        const userOptions = userResponse.sort();
        if (JSON.stringify(correctOptions.sort()) === JSON.stringify(userOptions)) {
          return count + 1;
        }
      }
      if (question.type === 'numerical' && parseFloat(userResponse) === parseFloat(question.correctAnswer)) {
        return count + 1;
      }
      return count;
    }, 0) || 0;

    const totalQuestions = questions?.length || 0;
    const incorrectAnswers = Object.keys(responses).length - correctAnswers;
    const unanswered = totalQuestions - Object.keys(responses).length;

    updateAttemptMutation.mutate({
      endTime: new Date().toISOString(),
      duration: mockTest.duration - Math.floor(timeRemaining / 60),
      score: correctAnswers,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      unanswered,
      markedForReview: markedForReview.size,
      isCompleted: true,
      responses: JSON.stringify(responses),
    });

    toast({
      title: "Quiz Submitted",
      description: `You scored ${correctAnswers}/${totalQuestions}`,
    });

    // Redirect to results or dashboard
    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  };

  const handleResponseChange = (value: any) => {
    setResponses(prev => ({
      ...prev,
      [currentQuestionIndex]: value
    }));
  };

  const handleMarkForReview = () => {
    const newMarked = new Set(markedForReview);
    if (newMarked.has(currentQuestionIndex)) {
      newMarked.delete(currentQuestionIndex);
    } else {
      newMarked.add(currentQuestionIndex);
    }
    setMarkedForReview(newMarked);
  };

  const handleClearResponse = () => {
    setResponses(prev => {
      const newResponses = { ...prev };
      delete newResponses[currentQuestionIndex];
      return newResponses;
    });
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index: number) => {
    if (responses[index] !== undefined) return 'answered';
    if (markedForReview.has(index)) return 'marked';
    return 'not-answered';
  };

  if (questionsLoading || !questions) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentResponse = responses[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-white">
      {/* Quiz Header */}
      <div className="bg-slate-900 text-white p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold" data-testid="text-test-title">{mockTest.title}</h1>
            <p className="text-slate-300">Physics Section</p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className={`text-2xl font-bold ${timeRemaining < 300 ? 'text-red-400' : 'text-white'}`} data-testid="text-time-remaining">
                {formatTime(timeRemaining)}
              </div>
              <div className="text-sm text-slate-300">Time Remaining</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold" data-testid="text-question-progress">
                {currentQuestionIndex + 1}/{questions.length}
              </div>
              <div className="text-sm text-slate-300">Questions</div>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-4 max-w-7xl mx-auto">
          <div className="w-full h-2 bg-slate-700 rounded-full">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex max-w-7xl mx-auto">
        {/* Question Area */}
        <div className="flex-1 p-8">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-600">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => bookmarkMutation.mutate(currentQuestion.id)}
                  className={bookmarkedQuestions.has(currentQuestionIndex) ? "text-warning" : "text-slate-400"}
                  data-testid="button-bookmark"
                >
                  <Bookmark className="w-5 h-5" />
                  <span className="ml-1">Bookmark</span>
                </Button>
              </div>
            </div>
            
            <Card>
              <CardContent className="p-6">
                <div className="prose max-w-none">
                  <p className="text-lg text-slate-900 leading-relaxed" data-testid="text-question">
                    {currentQuestion.text}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Answer Options */}
          <div className="mb-8">
            {currentQuestion.type === 'mcq' && (
              <RadioGroup value={currentResponse || ""} onValueChange={handleResponseChange}>
                <div className="space-y-3">
                  {currentQuestion.options?.map((option: string, index: number) => (
                    <div key={index} className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-primary hover:bg-blue-50 transition-all">
                      <RadioGroupItem value={option} id={`option-${index}`} />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        <span className="font-medium text-slate-700 mr-3">{String.fromCharCode(65 + index)}.</span>
                        <span className="text-slate-900">{option}</span>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            )}

            {currentQuestion.type === 'multi_select' && (
              <div className="space-y-3">
                {currentQuestion.options?.map((option: string, index: number) => (
                  <div key={index} className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-primary hover:bg-blue-50 transition-all">
                    <Checkbox
                      id={`option-${index}`}
                      checked={currentResponse?.includes(option) || false}
                      onCheckedChange={(checked) => {
                        const newResponse = currentResponse || [];
                        if (checked) {
                          handleResponseChange([...newResponse, option]);
                        } else {
                          handleResponseChange(newResponse.filter((r: string) => r !== option));
                        }
                      }}
                    />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      <span className="font-medium text-slate-700 mr-3">{String.fromCharCode(65 + index)}.</span>
                      <span className="text-slate-900">{option}</span>
                    </Label>
                  </div>
                ))}
              </div>
            )}

            {currentQuestion.type === 'numerical' && (
              <div className="max-w-xs">
                <Label htmlFor="numerical-answer" className="text-sm font-medium text-slate-700">
                  Enter your answer:
                </Label>
                <Input
                  id="numerical-answer"
                  type="number"
                  step="any"
                  value={currentResponse || ""}
                  onChange={(e) => handleResponseChange(e.target.value)}
                  placeholder="Enter numerical value"
                  className="mt-2"
                  data-testid="input-numerical-answer"
                />
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-200">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={handleClearResponse}
                data-testid="button-clear"
              >
                Clear
              </Button>
              <Button
                variant="outline"
                onClick={handleMarkForReview}
                className={markedForReview.has(currentQuestionIndex) ? "bg-warning text-white" : ""}
                data-testid="button-mark-review"
              >
                {markedForReview.has(currentQuestionIndex) ? "Unmark" : "Mark for Review"}
              </Button>
            </div>
            
            <Button
              onClick={() => setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))}
              disabled={currentQuestionIndex === questions.length - 1}
              data-testid="button-next"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Question Navigator */}
        <QuestionNavigator
          questions={questions}
          currentQuestionIndex={currentQuestionIndex}
          responses={responses}
          markedForReview={markedForReview}
          onQuestionSelect={setCurrentQuestionIndex}
          onSubmitQuiz={handleSubmitQuiz}
          getQuestionStatus={getQuestionStatus}
        />
      </div>
    </div>
  );
}
