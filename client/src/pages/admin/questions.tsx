import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AdminQuestions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: questions = [] } = useQuery({
    queryKey: ["/api/admin/questions", { search: searchTerm, subject: selectedSubject }],
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["/api/subjects"],
  });

  const createQuestionMutation = useMutation({
    mutationFn: (questionData: any) => apiRequest("/api/admin/questions", {
      method: "POST",
      body: JSON.stringify(questionData),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/questions"] });
      toast({ title: "Question created successfully" });
      setEditingQuestion(null);
    },
    onError: () => {
      toast({ title: "Failed to create question", variant: "destructive" });
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: ({ id, ...data }: any) => apiRequest(`/api/admin/questions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/questions"] });
      toast({ title: "Question updated successfully" });
      setEditingQuestion(null);
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/questions/${id}`, {
      method: "DELETE",
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/questions"] });
      toast({ title: "Question deleted successfully" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const questionData = {
      text: formData.get("text"),
      type: formData.get("type"),
      options: JSON.parse(formData.get("options") as string || "[]"),
      correctAnswer: formData.get("correctAnswer"),
      explanation: formData.get("explanation"),
      subjectId: formData.get("subjectId"),
      difficulty: parseInt(formData.get("difficulty") as string),
    };

    if (editingQuestion) {
      updateQuestionMutation.mutate({ id: editingQuestion.id, ...questionData });
    } else {
      createQuestionMutation.mutate(questionData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Question Management</h1>
              <p className="text-gray-600">Create and manage quiz questions</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = "/admin"}>
                Back to Dashboard
              </Button>
              <Button onClick={() => setEditingQuestion({})}>
                <Plus className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex space-x-4">
              <div className="flex-1">
                <Label htmlFor="search">Search Questions</Label>
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by question text..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="w-48">
                <Label htmlFor="subject">Filter by Subject</Label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="All subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All subjects</SelectItem>
                    {subjects.map((subject: any) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Form Modal */}
        {editingQuestion && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>
                {editingQuestion.id ? "Edit Question" : "Create New Question"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="text">Question Text</Label>
                  <Textarea
                    id="text"
                    name="text"
                    required
                    defaultValue={editingQuestion.text}
                    placeholder="Enter the question text..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Question Type</Label>
                    <Select name="type" defaultValue={editingQuestion.type || "mcq"}>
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
                    <Label htmlFor="difficulty">Difficulty (1-5)</Label>
                    <Input
                      type="number"
                      id="difficulty"
                      name="difficulty"
                      min="1"
                      max="5"
                      defaultValue={editingQuestion.difficulty || 1}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="options">Options (JSON format)</Label>
                  <Textarea
                    id="options"
                    name="options"
                    placeholder='["Option A", "Option B", "Option C", "Option D"]'
                    defaultValue={JSON.stringify(editingQuestion.options || [])}
                  />
                </div>

                <div>
                  <Label htmlFor="correctAnswer">Correct Answer</Label>
                  <Input
                    id="correctAnswer"
                    name="correctAnswer"
                    required
                    defaultValue={editingQuestion.correctAnswer}
                    placeholder="Enter the correct answer..."
                  />
                </div>

                <div>
                  <Label htmlFor="explanation">Explanation</Label>
                  <Textarea
                    id="explanation"
                    name="explanation"
                    defaultValue={editingQuestion.explanation}
                    placeholder="Explain why this is the correct answer..."
                  />
                </div>

                <div>
                  <Label htmlFor="subjectId">Subject</Label>
                  <Select name="subjectId" defaultValue={editingQuestion.subjectId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((subject: any) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex space-x-2">
                  <Button type="submit" disabled={createQuestionMutation.isPending || updateQuestionMutation.isPending}>
                    {editingQuestion.id ? "Update" : "Create"} Question
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setEditingQuestion(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Questions List */}
        <Card>
          <CardHeader>
            <CardTitle>Questions ({questions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {questions.map((question: any) => (
                <div key={question.id} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium mb-2">{question.text}</p>
                      <div className="flex space-x-2 mb-2">
                        <Badge variant="outline">{question.type}</Badge>
                        <Badge variant="secondary">Difficulty: {question.difficulty}</Badge>
                        {question.subject && (
                          <Badge>{question.subject.name}</Badge>
                        )}
                      </div>
                      {question.options && question.options.length > 0 && (
                        <div className="text-sm text-gray-600">
                          Options: {question.options.join(", ")}
                        </div>
                      )}
                      <div className="text-sm text-gray-600">
                        Correct: {question.correctAnswer}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingQuestion(question)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteQuestionMutation.mutate(question.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {questions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>No questions found</p>
                  <p className="text-sm">Create your first question to get started</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}