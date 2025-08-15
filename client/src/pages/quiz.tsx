import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { QuizInterface } from "@/components/quiz/QuizInterface";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Quiz() {
  const { testId } = useParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [currentAttemptId, setCurrentAttemptId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: mockTests, isLoading: testsLoading } = useQuery({
    queryKey: ["/api/mock-tests"],
    enabled: isAuthenticated && !testId,
    retry: false,
  });

  const { data: currentTest, isLoading: testLoading } = useQuery({
    queryKey: ["/api/mock-tests", testId],
    enabled: isAuthenticated && !!testId,
    retry: false,
  });

  const startTestMutation = useMutation({
    mutationFn: async (mockTestId: string) => {
      const response = await apiRequest("POST", "/api/test-attempts", {
        mockTestId,
        startTime: new Date().toISOString(),
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setCurrentAttemptId(data.id);
      toast({
        title: "Test Started",
        description: "Good luck with your exam!",
      });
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
        return;
      }
      toast({
        title: "Error",
        description: "Failed to start test. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading || testsLoading || testLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // If we have a specific test and current attempt, show quiz interface
  if (testId && currentTest && currentAttemptId) {
    return (
      <QuizInterface 
        mockTest={currentTest} 
        attemptId={currentAttemptId}
      />
    );
  }

  // If we have a specific test but no attempt yet, show test details
  if (testId && currentTest) {
    return (
      <div className="min-h-screen bg-slate-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-slate-900">
                {currentTest.title}
              </CardTitle>
              <p className="text-slate-600">{currentTest.description}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-primary" data-testid="text-duration">
                    {currentTest.duration} min
                  </div>
                  <div className="text-sm text-slate-600">Duration</div>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-secondary" data-testid="text-questions">
                    {currentTest.totalQuestions}
                  </div>
                  <div className="text-sm text-slate-600">Questions</div>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-warning" data-testid="text-marks">
                    {currentTest.totalMarks}
                  </div>
                  <div className="text-sm text-slate-600">Total Marks</div>
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="font-semibold text-slate-900 mb-3">Instructions:</h3>
                <ul className="space-y-2 text-slate-700">
                  <li>• Each question carries equal marks</li>
                  <li>• There is no negative marking</li>
                  <li>• You can bookmark questions for review</li>
                  <li>• Timer will start once you begin the test</li>
                  <li>• Make sure you have a stable internet connection</li>
                </ul>
              </div>

              <div className="flex justify-center">
                <Button 
                  size="lg" 
                  className="px-8 py-4 text-lg"
                  onClick={() => startTestMutation.mutate(currentTest.id)}
                  disabled={startTestMutation.isPending}
                  data-testid="button-start-test"
                >
                  {startTestMutation.isPending ? "Starting..." : "Start Test"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show available mock tests
  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Mock Tests</h1>
          <p className="text-slate-600">Choose a test to start your practice session</p>
        </div>

        {mockTests && mockTests.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockTests.map((test: any) => (
              <Card key={test.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{test.title}</CardTitle>
                  <p className="text-sm text-slate-600">{test.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Duration:</span>
                      <span className="text-sm font-medium">{test.duration} min</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Questions:</span>
                      <span className="text-sm font-medium">{test.totalQuestions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Marks:</span>
                      <span className="text-sm font-medium">{test.totalMarks}</span>
                    </div>
                  </div>
                  <Button 
                    className="w-full"
                    onClick={() => window.location.href = `/quiz/${test.id}`}
                    data-testid={`button-select-test-${test.id}`}
                  >
                    Select Test
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="text-slate-500 mb-4">
                <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Mock Tests Available</h3>
                <p className="text-slate-600">Mock tests will appear here once they are created by administrators.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
