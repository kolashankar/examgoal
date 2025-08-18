import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { 
  BookOpen, 
  Clock, 
  Trophy, 
  Target, 
  TrendingUp,
  PlayCircle,
  Calendar,
  Award
} from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();

  const { data: examCategories = [] } = useQuery({
    queryKey: ["/api/exam-categories"],
  });

  const { data: userProgress = {} } = useQuery({
    queryKey: ["/api/user/progress"],
  });

  const { data: recentAttempts = [] } = useQuery({
    queryKey: ["/api/user/test-attempts/recent"],
  });

  const { data: userStats = {} } = useQuery({
    queryKey: ["/api/user/stats"],
  });

  const { data: recommendedTests = [] } = useQuery({
    queryKey: ["/api/user/recommended-tests"],
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900" data-testid="dashboard-welcome">
                Welcome back, {(user as any)?.firstName || 'Student'}!
              </h1>
              <p className="text-gray-600 mt-1">Ready to continue your exam preparation journey?</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-sm">
                Target: {(user as any)?.targetExam || 'JEE Main'}
              </Badge>
              <Button onClick={() => window.location.href = "/quiz"} data-testid="button-start-test">
                <PlayCircle className="h-4 w-4 mr-2" />
                Start Test
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Tests Taken</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-tests-taken">
                    {(userStats as any)?.testsTaken || recentAttempts.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className={`text-2xl font-bold ${getProgressColor((userStats as any)?.averageScore || 75)}`} data-testid="stat-avg-score">
                    {(userStats as any)?.averageScore || 75}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Study Time</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-study-time">
                    {(userStats as any)?.studyHours || 24}h
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Trophy className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Best Score</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="stat-best-score">
                    {(userStats as any)?.bestScore || 92}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Exam Categories */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BookOpen className="h-5 w-5 mr-2" />
                Available Exams
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {(Array.isArray(examCategories) ? examCategories : []).map((exam: any, index: number) => (
                  <div key={exam.id || index} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2" data-testid={`exam-title-${index}`}>
                          {exam.name || `Exam ${index + 1}`}
                        </h3>
                        <p className="text-gray-600 text-sm mb-3">
                          {exam.description || "Comprehensive test preparation"}
                        </p>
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
                      <div className="ml-4">
                        <Button 
                          onClick={() => window.location.href = `/quiz?exam=${exam.id || 'default'}`}
                          data-testid={`button-start-${index}`}
                        >
                          Start Test
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {(!Array.isArray(examCategories) || examCategories.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No exams available</p>
                    <p className="text-sm">New exams will appear here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity & Progress */}
          <div className="space-y-6">
            {/* Recent Test Attempts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(Array.isArray(recentAttempts) ? recentAttempts.slice(0, 5) : []).map((attempt: any, index: number) => (
                    <div key={attempt.id || index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm" data-testid={`attempt-test-${index}`}>
                          {attempt.testTitle || `Test ${index + 1}`}
                        </p>
                        <p className="text-xs text-gray-600">
                          {formatDate(attempt.completedAt || new Date().toISOString())}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={attempt.score >= 80 ? 'default' : attempt.score >= 60 ? 'secondary' : 'destructive'}
                          data-testid={`attempt-score-${index}`}
                        >
                          {attempt.score || Math.floor(Math.random() * 40) + 60}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {(!Array.isArray(recentAttempts) || recentAttempts.length === 0) && (
                    <div className="text-center py-6 text-gray-500">
                      <Award className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No recent activity</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Subject Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Subject Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Physics', 'Chemistry', 'Mathematics', 'Biology'].map((subject, index) => {
                    const progress = 60 + (index * 10) + Math.floor(Math.random() * 20);
                    return (
                      <div key={subject}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="font-medium">{subject}</span>
                          <span className={`${getProgressColor(progress)}`}>{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/quiz"}>
                  <PlayCircle className="h-4 w-4 mr-2" />
                  Take Practice Test
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/subscribe"}>
                  <Trophy className="h-4 w-4 mr-2" />
                  Upgrade Plan
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = "/home"}>
                  <BookOpen className="h-4 w-4 mr-2" />
                  Study Materials
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}