import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Plus, 
  Upload, 
  FileText, 
  Search, 
  Edit, 
  Trash2, 
  Download,
  X,
  Check
} from "lucide-react";

const questionSchema = z.object({
  examCategoryId: z.string().min(1, "Exam category is required"),
  subjectId: z.string().min(1, "Subject is required"),
  chapterId: z.string().min(1, "Chapter is required"),
  topicId: z.string().optional(),
  questionText: z.string().min(1, "Question text is required"),
  questionType: z.enum(["mcq", "multi_select", "numerical"]),
  options: z.array(z.string()).min(2, "At least 2 options required").max(6, "Maximum 6 options allowed"),
  correctAnswer: z.string().min(1, "Correct answer is required"),
  explanation: z.string().min(1, "Explanation is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  marks: z.number().min(1).max(10),
  negativeMarks: z.number().min(0).max(5),
});

type QuestionForm = z.infer<typeof questionSchema>;

interface Question {
  id: string;
  questionText: string;
  questionType: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: string;
  marks: number;
  negativeMarks: number;
  subject: { name: string };
  chapter: { name: string };
  topic?: { name: string };
  isActive: boolean;
  createdAt: string;
}

export default function AdminQuestions() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<QuestionForm>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      examCategoryId: "",
      subjectId: "",
      chapterId: "",
      topicId: "",
      questionText: "",
      questionType: "mcq",
      options: ["", ""],
      correctAnswer: "",
      explanation: "",
      difficulty: "easy",
      marks: 4,
      negativeMarks: 1,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "options",
  });

  // Queries
  const { data: questions = [], isLoading: questionsLoading } = useQuery({
    queryKey: ['/api/admin/questions', { search: searchTerm, category: selectedCategory, subject: selectedSubject }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory) params.append('categoryId', selectedCategory);
      if (selectedSubject) params.append('subjectId', selectedSubject);
      
      const response = await apiRequest('GET', `/api/admin/questions?${params}`);
      return response.json();
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/exam-categories'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/exam-categories');
      return response.json();
    }
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['/api/subjects', selectedCategory],
    queryFn: async () => {
      if (!selectedCategory) return [];
      const response = await apiRequest('GET', `/api/subjects/${selectedCategory}`);
      return response.json();
    },
    enabled: !!selectedCategory
  });

  const { data: chapters = [] } = useQuery({
    queryKey: ['/api/chapters', form.watch('subjectId')],
    queryFn: async () => {
      const subjectId = form.watch('subjectId');
      if (!subjectId) return [];
      const response = await apiRequest('GET', `/api/chapters/${subjectId}`);
      return response.json();
    },
    enabled: !!form.watch('subjectId')
  });

  const { data: topics = [] } = useQuery({
    queryKey: ['/api/topics', form.watch('chapterId')],
    queryFn: async () => {
      const chapterId = form.watch('chapterId');
      if (!chapterId) return [];
      const response = await apiRequest('GET', `/api/topics/${chapterId}`);
      return response.json();
    },
    enabled: !!form.watch('chapterId')
  });

  // Mutations
  const createQuestionMutation = useMutation({
    mutationFn: async (data: QuestionForm) => {
      return apiRequest('POST', '/api/admin/questions', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/questions'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Question created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create question",
        variant: "destructive",
      });
    }
  });

  const bulkImportMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/admin/questions/bulk-import', {
        method: 'POST',
        body: formData,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/questions'] });
      setIsBulkImportOpen(false);
      toast({
        title: "Success",
        description: `Successfully imported ${data.count} questions`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to import questions",
        variant: "destructive",
      });
    }
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: async (questionId: string) => {
      return apiRequest('DELETE', `/api/admin/questions/${questionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/questions'] });
      toast({
        title: "Success",
        description: "Question deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete question",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: QuestionForm) => {
    createQuestionMutation.mutate(data);
  };

  const handleBulkImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    bulkImportMutation.mutate(formData);
  };

  const downloadTemplate = () => {
    const csvContent = `Question Text,Question Type,Option 1,Option 2,Option 3,Option 4,Correct Answer,Explanation,Difficulty,Marks,Negative Marks,Exam Category ID,Subject ID,Chapter ID,Topic ID
"What is 2+2?",mcq,"3","4","5","6","4","2+2 equals 4",easy,1,0.25,jee-main,mathematics-jee,algebra,basic-arithmetic`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'questions-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredQuestions = questions.filter((question: Question) => {
    const matchesSearch = question.questionText.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         question.explanation.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (questionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="admin-questions-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="page-title">Question Management</h1>
          <p className="text-muted-foreground" data-testid="page-description">
            Create, edit, and manage quiz questions
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isBulkImportOpen} onOpenChange={setIsBulkImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2" data-testid="button-bulk-import">
                <Upload className="h-4 w-4" />
                Bulk Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bulk Import Questions</DialogTitle>
                <DialogDescription>
                  Upload a CSV file to import multiple questions at once
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-2">
                    Click to upload CSV file or drag and drop
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleBulkImport}
                    className="hidden"
                    data-testid="input-bulk-import-file"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="button-choose-file"
                  >
                    Choose File
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={downloadTemplate}
                    className="gap-2"
                    data-testid="button-download-template"
                  >
                    <Download className="h-4 w-4" />
                    Download Template
                  </Button>
                  {bulkImportMutation.isPending && (
                    <div className="flex items-center gap-2">
                      <LoadingSpinner size="sm" />
                      <span>Importing...</span>
                    </div>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-question">
                <Plus className="h-4 w-4" />
                Add New Question
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Question</DialogTitle>
                <DialogDescription>
                  Add a new question with multiple choice options
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="examCategoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Exam Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-exam-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((cat: any) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="subjectId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-subject">
                                <SelectValue placeholder="Select subject" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {subjects.map((sub: any) => (
                                <SelectItem key={sub.id} value={sub.id}>
                                  {sub.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="chapterId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chapter</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-chapter">
                                <SelectValue placeholder="Select chapter" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {chapters.map((ch: any) => (
                                <SelectItem key={ch.id} value={ch.id}>
                                  {ch.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="topicId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Topic (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-topic">
                                <SelectValue placeholder="Select topic" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {topics.map((topic: any) => (
                                <SelectItem key={topic.id} value={topic.id}>
                                  {topic.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="questionText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Question Text</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter the question text..."
                            {...field}
                            data-testid="textarea-question-text"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="questionType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Question Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-question-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="mcq">Multiple Choice</SelectItem>
                              <SelectItem value="multi_select">Multi Select</SelectItem>
                              <SelectItem value="numerical">Numerical</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="difficulty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Difficulty</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-difficulty">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="easy">Easy</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="hard">Hard</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="marks"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Marks</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-marks"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <FormLabel>Answer Options</FormLabel>
                    <div className="space-y-2 mt-2">
                      {fields.map((field, index) => (
                        <div key={field.id} className="flex items-center gap-2">
                          <Input
                            {...form.register(`options.${index}`)}
                            placeholder={`Option ${index + 1}`}
                            data-testid={`input-option-${index}`}
                          />
                          {fields.length > 2 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => remove(index)}
                              data-testid={`button-remove-option-${index}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      {fields.length < 6 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => append("")}
                          className="w-full"
                          data-testid="button-add-option"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Option
                        </Button>
                      )}
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="correctAnswer"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Correct Answer</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter the correct answer exactly as it appears in options"
                            {...field}
                            data-testid="input-correct-answer"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="explanation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Explanation</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Explain why this is the correct answer..."
                            {...field}
                            data-testid="textarea-explanation"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button 
                      type="submit" 
                      disabled={createQuestionMutation.isPending}
                      data-testid="button-submit-question"
                    >
                      {createQuestionMutation.isPending ? "Creating..." : "Create Question"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
          <CardDescription>
            Manage all questions in the system
          </CardDescription>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-questions"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48" data-testid="select-filter-category">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                {categories.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-48" data-testid="select-filter-subject">
                <SelectValue placeholder="Filter by subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Subjects</SelectItem>
                {subjects.map((sub: any) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuestions.map((question: Question) => (
                  <TableRow key={question.id} data-testid={`question-row-${question.id}`}>
                    <TableCell className="max-w-md">
                      <div className="text-sm" data-testid={`text-question-text-${question.id}`}>
                        {question.questionText.length > 100 
                          ? `${question.questionText.substring(0, 100)}...` 
                          : question.questionText
                        }
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {question.chapter.name}
                        {question.topic && ` > ${question.topic.name}`}
                      </div>
                    </TableCell>
                    <TableCell data-testid={`text-question-subject-${question.id}`}>
                      {question.subject.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" data-testid={`badge-question-type-${question.id}`}>
                        {question.questionType.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          question.difficulty === 'easy' ? 'default' : 
                          question.difficulty === 'medium' ? 'secondary' : 'destructive'
                        }
                        data-testid={`badge-question-difficulty-${question.id}`}
                      >
                        {question.difficulty}
                      </Badge>
                    </TableCell>
                    <TableCell data-testid={`text-question-marks-${question.id}`}>
                      +{question.marks} / -{question.negativeMarks}
                    </TableCell>
                    <TableCell>
                      <Badge variant={question.isActive ? "default" : "secondary"}>
                        {question.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          data-testid={`button-edit-question-${question.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => deleteQuestionMutation.mutate(question.id)}
                          data-testid={`button-delete-question-${question.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredQuestions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-questions-message">
              No questions found matching your criteria
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}