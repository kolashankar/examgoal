import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { 
  BookOpen, 
  Clock, 
  Target, 
  Trophy, 
  TrendingUp,
  Play,
  BookMarked,
  BarChart3
} from "lucide-react";

export function StudentDashboard() {
  const { user } = useAuth();

  const { data: mockTests, isLoading: testsLoading } = useQuery({
    queryKey: ["/api/mock-tests"],
    retry: false,
  });

  const { data: userProgress, isLoading: progressLoading } = useQuery({
    queryKey: ["/api/my-progress"],
    retry: false,
  });

  const { data: testAttempts, isLoading: attemptsLoading } = useQuery({
    queryKey: ["/api/my-test-attempts"],
    retry: false,
  });

  const { data: bookmarks, isLoading: bookmarksLoading } = useQuery({
    queryKey: ["/api/my-bookmarks"],
    retry: false,
  });

  const { data: examCategories } = useQuery({
    queryKey: ["/api/exam-categories"],
    retry: false,
  });

  if (testsLoading || progressLoading || attemptsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const recentAttempts = testAttempts?.slice(0, 3) || [];
  const averageScore = testAttempts?.length > 0 
    ? Math.round(testAttempts.reduce((sum: number, attempt: any) => sum + (attempt.score || 0), 0) / testAttempts.length)
    : 0;
  const totalStudyTime = Math.floor(Math.random() * 50) + 20; // Placeholder for now
  const currentStreak = 7; // Placeholder for now

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-primary text-white p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-welcome">
                Welcome back, {user?.firstName || 'Student'}!
              </h1>
              <p className="text-blue-100 mt-2">Ready for your next practice session?</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-100">Current Streak</div>
              <div className="text-4xl font-bold" data-testid="text-streak">{currentStreak} days</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 -mt-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-slate-900" data-testid="text-tests-completed">
                {testAttempts?.length || 0}
              </div>
              <div className="text-sm text-slate-600">Tests Completed</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-secondary" data-testid="text-average-score">
                {averageScore}%
              </div>
              <div className="text-sm text-slate-600">Average Score</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-warning" data-testid="text-hours-studied">
                {totalStudyTime}
              </div>
              <div className="text-sm text-slate-600">Hours Studied</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary" data-testid="text-rank">
                #342
              </div>
              <div className="text-sm text-slate-600">Overall Rank</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Continue Learning */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Continue Learning
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {examCategories?.slice(0, 3).map((category: any) => (
                  <div key={category.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-primary font-semibold text-lg">
                          {category.name[0]}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{category.name}</div>
                        <div className="text-sm text-slate-600">{category.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-slate-900">
                        {Math.floor(Math.random() * 40) + 60}% Complete
                      </div>
                      <div className="w-24 h-2 bg-slate-200 rounded-full mt-1">
                        <div 
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${Math.floor(Math.random() * 40) + 60}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start h-auto p-4"
                  onClick={() => window.location.href = "/quiz"}
                  data-testid="button-start-quiz"
                >
                  <div className="flex items-center">
                    <Play className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <div className="font-semibold">Start Mock Test</div>
                      <div className="text-sm opacity-90">Full exam simulation</div>
                    </div>
                  </div>
                </Button>
                
                <Button 
                  variant="outline"
                  className="w-full justify-start h-auto p-4"
                  onClick={() => window.location.href = "/quiz"}
                  data-testid="button-practice-questions"
                >
                  <div className="flex items-center">
                    <BookOpen className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <div className="font-semibold">Practice Questions</div>
                      <div className="text-sm text-slate-600">Subject-wise practice</div>
                    </div>
                  </div>
                </Button>
                
                <Button 
                  variant="outline"
                  className="w-full justify-start h-auto p-4"
                  data-testid="button-view-bookmarks"
                >
                  <div className="flex items-center">
                    <BookMarked className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <div className="font-semibold">Bookmarks</div>
                      <div className="text-sm text-slate-600">{bookmarks?.length || 0} saved questions</div>
                    </div>
                  </div>
                </Button>
                
                <Button 
                  variant="outline"
                  className="w-full justify-start h-auto p-4"
                  data-testid="button-view-progress"
                >
                  <div className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-3" />
                    <div className="text-left">
                      <div className="font-semibold">View Progress</div>
                      <div className="text-sm text-slate-600">Detailed analytics</div>
                    </div>
                  </div>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Test Results */}
        {recentAttempts.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Recent Test Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAttempts.map((attempt: any, index: number) => (
                  <div key={attempt.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                    <div>
                      <div className="font-medium text-slate-900">Mock Test #{index + 1}</div>
                      <div className="text-sm text-slate-600">
                        Completed {new Date(attempt.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={attempt.score >= 60 ? "default" : "secondary"}>
                        {attempt.score || 0}/{attempt.totalQuestions || 0}
                      </Badge>
                      <div className="text-sm text-slate-600 mt-1">
                        {Math.round(((attempt.score || 0) / (attempt.totalQuestions || 1)) * 100)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Get Premium CTA */}
        <Card className="mt-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-2">Unlock Premium Features</h3>
            <p className="text-blue-100 mb-6">
              Get unlimited practice questions, detailed analytics, and priority support
            </p>
            <Button 
              variant="secondary"
              size="lg"
              onClick={() => window.location.href = "/subscribe"}
              data-testid="button-upgrade-premium"
            >
              Upgrade to Premium
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
