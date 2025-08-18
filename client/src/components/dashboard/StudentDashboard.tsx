import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Clock, 
  Target, 
  TrendingUp, 
  Trophy,
  Play,
  BookMarked,
  BarChart3
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function StudentDashboard() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const { data: examCategories = [] } = useQuery({
    queryKey: ["/api/exam-categories"],
  });

  const { data: recentAttempts = [] } = useQuery({
    queryKey: ["/api/test-attempts/recent"],
  });

  const { data: progress = [] } = useQuery({
    queryKey: ["/api/user/progress"],
  });

  const handleStartQuiz = (categoryId: string) => {
    window.location.href = `/quiz?category=${categoryId}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user?.firstName || 'Student'}!
              </h1>
              <p className="text-gray-600">Ready to ace your exams?</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = "/api/logout"}>
                Logout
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
                  <p className="text-sm font-medium text-gray-600">Total Quizzes</p>
                  <p className="text-2xl font-bold text-gray-900">124</p>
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
                  <p className="text-2xl font-bold text-gray-900">78%</p>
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
                  <p className="text-2xl font-bold text-gray-900">45h</p>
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
                  <p className="text-sm font-medium text-gray-600">Rank</p>
                  <p className="text-2xl font-bold text-gray-900">#42</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Available Exams */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BookOpen className="h-5 w-5 mr-2" />
                Available Exams
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {examCategories.map((category: any) => (
                  <div key={category.id} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        <p className="text-sm text-gray-600">{category.description}</p>
                        <div className="flex items-center mt-2 space-x-4">
                          <Badge variant="secondary">
                            {category.questionCount || 0} Questions
                          </Badge>
                          <Badge variant="outline">
                            {category.examType}
                          </Badge>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handleStartQuiz(category.id)}
                        className="flex items-center"
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Start
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Recent Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAttempts.map((attempt: any, index: number) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium">{attempt.testName || `Test ${index + 1}`}</h3>
                        <p className="text-sm text-gray-600">
                          {attempt.duration || 60} minutes • {attempt.totalQuestions || 50} questions
                        </p>
                        <div className="mt-2">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Score</span>
                            <span>{attempt.score || Math.floor(Math.random() * 100)}%</span>
                          </div>
                          <Progress value={attempt.score || Math.floor(Math.random() * 100)} className="h-2" />
                        </div>
                      </div>
                      <Badge 
                        variant={attempt.score >= 70 ? "default" : "destructive"}
                        className="ml-4"
                      >
                        {attempt.score >= 70 ? "Pass" : "Fail"}
                      </Badge>
                    </div>
                  </div>
                ))}
                {recentAttempts.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <BookMarked className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No recent attempts</p>
                    <p className="text-sm">Start a quiz to see your performance here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Subject Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Physics', 'Chemistry', 'Mathematics'].map((subject) => (
                <div key={subject} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{subject}</span>
                    <span className="text-sm text-gray-600">
                      {Math.floor(Math.random() * 40 + 60)}%
                    </span>
                  </div>
                  <Progress value={Math.floor(Math.random() * 40 + 60)} />
                  <p className="text-xs text-gray-500">
                    {Math.floor(Math.random() * 200 + 100)} questions completed
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}