import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Pencil, Trash2, Plus, Search } from "lucide-react";

export default function AdminQuestions() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);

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

  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ["/api/questions", { subjectId: selectedSubject, limit: 50 }],
    enabled: isAuthenticated && (user?.role === 'admin' || user?.role === 'super_admin'),
    retry: false,
  });

  const { data: examCategories } = useQuery({
    queryKey: ["/api/exam-categories"],
    enabled: isAuthenticated,
    retry: false,
  });

  const createQuestionMutation = useMutation({
    mutationFn: async (questionData: any) => {
      const response = await apiRequest("POST", "/api/questions", questionData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Question created successfully",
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
        description: "Failed to create question",
        variant: "destructive",
      });
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await apiRequest("PUT", `/api/questions/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setEditingQuestion(null);
      toast({
        title: "Success",
        description: "Question updated successfully",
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
        description: "Failed to update question",
        variant: "destructive",
      });
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/questions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      toast({
        title: "Success",
        description: "Question deleted successfully",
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
        description: "Failed to delete question",
        variant: "destructive",
      });
    },
  });

  const handleCreateQuestion = (formData: FormData) => {
    const questionData = {
      text: formData.get("text") as string,
      type: formData.get("type") as string,
      options: JSON.parse(formData.get("options") as string || "[]"),
      correctAnswer: formData.get("correctAnswer") as string,
      explanation: formData.get("explanation") as string,
      difficulty: parseInt(formData.get("difficulty") as string),
      examCategoryId: formData.get("examCategoryId") as string,
    };

    createQuestionMutation.mutate(questionData);
  };

  const handleUpdateQuestion = (formData: FormData) => {
    const questionData = {
      id: editingQuestion.id,
      text: formData.get("text") as string,
      type: formData.get("type") as string,
      options: JSON.parse(formData.get("options") as string || "[]"),
      correctAnswer: formData.get("correctAnswer") as string,
      explanation: formData.get("explanation") as string,
      difficulty: parseInt(formData.get("difficulty") as string),
      examCategoryId: formData.get("examCategoryId") as string,
    };

    updateQuestionMutation.mutate(questionData);
  };

  const filteredQuestions = questions?.filter((q: any) =>
    q.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading || questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'super_admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h2>
            <p className="text-slate-600 mb-4">You don't have permission to access this page.</p>
            <Button onClick={() => window.location.href = "/"}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Questions Management</h1>
            <p className="text-slate-600 mt-1">Create and manage exam questions</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-question">
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Question</DialogTitle>
              </DialogHeader>
              
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreateQuestion(new FormData(e.currentTarget));
                }}
                className="space-y-4"
              >
                <div>
                  <Label htmlFor="text">Question Text</Label>
                  <Textarea
                    id="text"
                    name="text"
                    placeholder="Enter the question text"
                    required
                    data-testid="input-question-text"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Question Type</Label>
                    <Select name="type" defaultValue="mcq" required>
                      <SelectTrigger data-testid="select-question-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mcq">Multiple Choice</SelectItem>
                        <SelectItem value="multi_select">Multi Select</SelectItem>
                        <SelectItem value="numerical">Numerical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="difficulty">Difficulty (1-5)</Label>
                    <Input
                      id="difficulty"
                      name="difficulty"
                      type="number"
                      min="1"
                      max="5"
                      defaultValue="1"
                      required
                      data-testid="input-difficulty"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="examCategoryId">Exam Category</Label>
                  <Select name="examCategoryId" required>
                    <SelectTrigger data-testid="select-exam-category">
                      <SelectValue placeholder="Select exam category" />
                    </SelectTrigger>
                    <SelectContent>
                      {examCategories?.map((category: any) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="options">Options (JSON format for MCQ)</Label>
                  <Textarea
                    id="options"
                    name="options"
                    placeholder='["Option A", "Option B", "Option C", "Option D"]'
                    data-testid="input-options"
                  />
                </div>

                <div>
                  <Label htmlFor="correctAnswer">Correct Answer</Label>
                  <Input
                    id="correctAnswer"
                    name="correctAnswer"
                    placeholder="Enter the correct answer"
                    required
                    data-testid="input-correct-answer"
                  />
                </div>

                <div>
                  <Label htmlFor="explanation">Explanation</Label>
                  <Textarea
                    id="explanation"
                    name="explanation"
                    placeholder="Explain the correct answer"
                    data-testid="input-explanation"
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createQuestionMutation.isPending}
                    data-testid="button-submit-question"
                  >
                    {createQuestionMutation.isPending ? "Creating..." : "Create Question"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <Input
                    placeholder="Search questions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-questions"
                  />
                </div>
              </div>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="w-48" data-testid="select-filter-subject">
                  <SelectValue placeholder="Filter by subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Subjects</SelectItem>
                  {/* Add subject options here */}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Questions List */}
        <div className="space-y-4">
          {filteredQuestions?.length > 0 ? (
            filteredQuestions.map((question: any) => (
              <Card key={question.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">
                          {question.type?.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <Badge variant="secondary">
                          Difficulty: {question.difficulty}/5
                        </Badge>
                      </div>
                      
                      <p className="text-slate-900 font-medium mb-2" data-testid={`text-question-${question.id}`}>
                        {question.text}
                      </p>
                      
                      {question.options && Array.isArray(question.options) && (
                        <div className="text-sm text-slate-600 mb-2">
                          <strong>Options:</strong> {question.options.join(", ")}
                        </div>
                      )}
                      
                      <div className="text-sm text-slate-600">
                        <strong>Correct Answer:</strong> {question.correctAnswer}
                      </div>
                      
                      {question.explanation && (
                        <div className="text-sm text-slate-600 mt-2">
                          <strong>Explanation:</strong> {question.explanation}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingQuestion(question)}
                        data-testid={`button-edit-${question.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteQuestionMutation.mutate(question.id)}
                        disabled={deleteQuestionMutation.isPending}
                        data-testid={`button-delete-${question.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="text-slate-500">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No Questions Found</h3>
                  <p className="text-slate-600">Start by creating your first question.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Edit Question Dialog */}
      <Dialog open={!!editingQuestion} onOpenChange={() => setEditingQuestion(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Question</DialogTitle>
          </DialogHeader>
          
          {editingQuestion && (
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateQuestion(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="edit-text">Question Text</Label>
                <Textarea
                  id="edit-text"
                  name="text"
                  defaultValue={editingQuestion.text}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-type">Question Type</Label>
                  <Select name="type" defaultValue={editingQuestion.type}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mcq">Multiple Choice</SelectItem>
                      <SelectItem value="multi_select">Multi Select</SelectItem>
                      <SelectItem value="numerical">Numerical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="edit-difficulty">Difficulty (1-5)</Label>
                  <Input
                    id="edit-difficulty"
                    name="difficulty"
                    type="number"
                    min="1"
                    max="5"
                    defaultValue={editingQuestion.difficulty}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit-examCategoryId">Exam Category</Label>
                <Select name="examCategoryId" defaultValue={editingQuestion.examCategoryId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {examCategories?.map((category: any) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="edit-options">Options (JSON format)</Label>
                <Textarea
                  id="edit-options"
                  name="options"
                  defaultValue={JSON.stringify(editingQuestion.options || [])}
                />
              </div>

              <div>
                <Label htmlFor="edit-correctAnswer">Correct Answer</Label>
                <Input
                  id="edit-correctAnswer"
                  name="correctAnswer"
                  defaultValue={editingQuestion.correctAnswer}
                  required
                />
              </div>

              <div>
                <Label htmlFor="edit-explanation">Explanation</Label>
                <Textarea
                  id="edit-explanation"
                  name="explanation"
                  defaultValue={editingQuestion.explanation || ""}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setEditingQuestion(null)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateQuestionMutation.isPending}
                >
                  {updateQuestionMutation.isPending ? "Updating..." : "Update Question"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
