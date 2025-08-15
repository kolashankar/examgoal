import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QuestionNavigatorProps {
  questions: any[];
  currentQuestionIndex: number;
  responses: Record<number, any>;
  markedForReview: Set<number>;
  onQuestionSelect: (index: number) => void;
  onSubmitQuiz: () => void;
  getQuestionStatus: (index: number) => 'answered' | 'marked' | 'not-answered';
}

export function QuestionNavigator({
  questions,
  currentQuestionIndex,
  responses,
  markedForReview,
  onQuestionSelect,
  onSubmitQuiz,
  getQuestionStatus,
}: QuestionNavigatorProps) {
  const answeredCount = Object.keys(responses).length;
  const notAnsweredCount = questions.length - answeredCount;
  const markedCount = markedForReview.size;

  return (
    <div className="w-80 border-l border-slate-200 bg-slate-50 p-6">
      <h4 className="font-semibold text-slate-900 mb-4">Question Navigator</h4>
      
      <div className="grid grid-cols-5 gap-2 mb-6">
        {questions.map((_, index) => {
          const status = getQuestionStatus(index);
          const isCurrent = index === currentQuestionIndex;
          
          let buttonClass = "w-10 h-10 rounded-lg font-medium text-sm transition-colors ";
          
          if (isCurrent) {
            buttonClass += "bg-primary text-white border-2 border-blue-800 ";
          } else if (status === 'answered') {
            buttonClass += "bg-secondary text-white hover:bg-green-600 ";
          } else if (status === 'marked') {
            buttonClass += "bg-warning text-white hover:bg-orange-600 ";
          } else {
            buttonClass += "bg-slate-200 text-slate-700 hover:bg-slate-300 ";
          }

          return (
            <Button
              key={index}
              className={buttonClass}
              onClick={() => onQuestionSelect(index)}
              data-testid={`button-question-${index + 1}`}
            >
              {index + 1}
            </Button>
          );
        })}
      </div>

      <div className="space-y-3 text-sm mb-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-secondary rounded" data-testid="legend-answered"></div>
          <span className="text-slate-600">Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-slate-200 rounded" data-testid="legend-not-answered"></div>
          <span className="text-slate-600">Not Answered ({notAnsweredCount})</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-warning rounded" data-testid="legend-marked"></div>
          <span className="text-slate-600">Marked for Review ({markedCount})</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-primary border-2 border-blue-800 rounded" data-testid="legend-current"></div>
          <span className="text-slate-600">Current Question</span>
        </div>
      </div>

      <Button 
        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold"
        onClick={onSubmitQuiz}
        data-testid="button-submit-quiz"
      >
        Submit Test
      </Button>
    </div>
  );
}
