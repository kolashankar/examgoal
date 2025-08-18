import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  Flag, 
  Circle,
  Grid3X3
} from "lucide-react";

interface QuestionNavigatorProps {
  questions: any[];
  currentIndex: number;
  answers: Record<string, any>;
  markedQuestions: Set<string>;
  onNavigate: (index: number) => void;
}

export default function QuestionNavigator({
  questions,
  currentIndex,
  answers,
  markedQuestions,
  onNavigate
}: QuestionNavigatorProps) {
  const getQuestionStatus = (questionId: string) => {
    if (answers[questionId]) return 'answered';
    if (markedQuestions.has(questionId)) return 'marked';
    return 'not-answered';
  };

  const getStatusColor = (status: string, isActive: boolean) => {
    if (isActive) return 'bg-primary text-white';
    
    switch (status) {
      case 'answered':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'marked':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'answered':
        return <CheckCircle className="h-3 w-3" />;
      case 'marked':
        return <Flag className="h-3 w-3" />;
      default:
        return <Circle className="h-3 w-3" />;
    }
  };

  const answeredCount = questions.filter(q => answers[q.id]).length;
  const markedCount = questions.filter(q => markedQuestions.has(q.id)).length;
  const notAnsweredCount = questions.length - answeredCount;

  return (
    <div className="space-y-4">
      {/* Status Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center">
            <Grid3X3 className="h-4 w-4 mr-2" />
            Question Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm">Answered</span>
            </div>
            <Badge variant="secondary" data-testid="answered-count">
              {answeredCount}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Flag className="h-4 w-4 text-yellow-600" />
              <span className="text-sm">Marked</span>
            </div>
            <Badge variant="secondary" data-testid="marked-count">
              {markedCount}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Circle className="h-4 w-4 text-gray-600" />
              <span className="text-sm">Not Answered</span>
            </div>
            <Badge variant="secondary" data-testid="not-answered-count">
              {notAnsweredCount}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Question Grid */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((question, index) => {
              const status = getQuestionStatus(question.id);
              const isActive = index === currentIndex;
              
              return (
                <Button
                  key={question.id}
                  variant="outline"
                  size="sm"
                  className={`h-10 w-10 p-0 border-2 ${getStatusColor(status, isActive)}`}
                  onClick={() => onNavigate(index)}
                  data-testid={`question-nav-${index + 1}`}
                >
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-xs font-medium">{index + 1}</span>
                    <div className="absolute top-1 right-1">
                      {!isActive && getStatusIcon(status)}
                    </div>
                  </div>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Legend</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-primary rounded border"></div>
            <span className="text-xs">Current</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-100 border-green-300 border rounded flex items-center justify-center">
              <CheckCircle className="h-2 w-2 text-green-600" />
            </div>
            <span className="text-xs">Answered</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-100 border-yellow-300 border rounded flex items-center justify-center">
              <Flag className="h-2 w-2 text-yellow-600" />
            </div>
            <span className="text-xs">Marked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-100 border-gray-300 border rounded flex items-center justify-center">
              <Circle className="h-2 w-2 text-gray-600" />
            </div>
            <span className="text-xs">Not Answered</span>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start text-xs"
            onClick={() => {
              // Navigate to first marked question
              const firstMarked = questions.findIndex(q => markedQuestions.has(q.id));
              if (firstMarked >= 0) onNavigate(firstMarked);
            }}
            disabled={markedCount === 0}
            data-testid="button-first-marked"
          >
            <Flag className="h-3 w-3 mr-2" />
            Go to Marked
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start text-xs"
            onClick={() => {
              // Navigate to first unanswered question
              const firstUnanswered = questions.findIndex(q => !answers[q.id]);
              if (firstUnanswered >= 0) onNavigate(firstUnanswered);
            }}
            disabled={notAnsweredCount === 0}
            data-testid="button-first-unanswered"
          >
            <Circle className="h-3 w-3 mr-2" />
            Go to Unanswered
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}