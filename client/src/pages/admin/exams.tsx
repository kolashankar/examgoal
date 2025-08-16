import { useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, BookOpen, Users, FileText, BarChart } from "lucide-react";

const examCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  isActive: z.boolean().default(true),
});

type ExamCategoryForm = z.infer<typeof examCategorySchema>;

interface ExamCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  subjectCount: number;
  questionCount: number;
  userCount: number;
  createdAt: string;
}

interface Subject {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  chapterCount: number;
  questionCount: number;
}

export default function AdminExams() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ExamCategoryForm>({
    resolver: zodResolver(examCategorySchema),
    defaultValues: {
      name: "",
      description: "",
      isActive: true,
    },
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['/api/admin/exam-categories'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/exam-categories');
      return response.json();
    }
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery({
    queryKey: ['/api/admin/subjects', selectedCategory],
    queryFn: async () => {
      if (!selectedCategory) return [];
      const response = await apiRequest('GET', `/api/admin/subjects?categoryId=${selectedCategory}`);
      return response.json();
    },
    enabled: !!selectedCategory
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: ExamCategoryForm) => {
      return apiRequest('POST', '/api/admin/exam-categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/exam-categories'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Exam category created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create exam category",
        variant: "destructive",
      });
    }
  });

  const toggleCategoryMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest('PUT', `/api/admin/exam-categories/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/exam-categories'] });
      toast({
        title: "Success",
        description: "Category status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update category status",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: ExamCategoryForm) => {
    createCategoryMutation.mutate(data);
  };

  if (categoriesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="admin-exams-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="page-title">Exam Management</h1>
          <p className="text-muted-foreground" data-testid="page-description">
            Manage exam categories, subjects, and content structure
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-category">
              <Plus className="h-4 w-4" />
              Create Category
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Exam Category</DialogTitle>
              <DialogDescription>
                Add a new exam category like JEE, NEET, etc.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., JEE Main" {...field} data-testid="input-category-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief description of the exam category"
                          {...field}
                          data-testid="textarea-category-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Active Status</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Make this category available to students
                        </div>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-category-active"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button 
                    type="submit" 
                    disabled={createCategoryMutation.isPending}
                    data-testid="button-submit-category"
                  >
                    {createCategoryMutation.isPending ? "Creating..." : "Create Category"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Exam Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Exam Categories
            </CardTitle>
            <CardDescription>
              Available exam categories in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categories.map((category: ExamCategory) => (
                <div 
                  key={category.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedCategory === category.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setSelectedCategory(category.id)}
                  data-testid={`category-card-${category.id}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium" data-testid={`text-category-name-${category.id}`}>
                      {category.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge variant={category.isActive ? "default" : "secondary"}>
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={(checked) => 
                          toggleCategoryMutation.mutate({ id: category.id, isActive: checked })
                        }
                        size="sm"
                        data-testid={`switch-category-status-${category.id}`}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3" data-testid={`text-category-description-${category.id}`}>
                    {category.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {category.subjectCount} subjects
                    </span>
                    <span className="flex items-center gap-1">
                      <BarChart className="h-3 w-3" />
                      {category.questionCount} questions
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {category.userCount} users
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Subjects for Selected Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Subjects
            </CardTitle>
            <CardDescription>
              {selectedCategory 
                ? `Subjects in ${categories.find((c: ExamCategory) => c.id === selectedCategory)?.name}` 
                : "Select a category to view subjects"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedCategory ? (
              <div className="text-center py-8 text-muted-foreground" data-testid="no-category-selected">
                <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                Select an exam category to view its subjects
              </div>
            ) : subjectsLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : subjects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground" data-testid="no-subjects-message">
                <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                No subjects found for this category
              </div>
            ) : (
              <div className="space-y-3">
                {subjects.map((subject: Subject) => (
                  <div 
                    key={subject.id}
                    className="p-4 border rounded-lg"
                    data-testid={`subject-card-${subject.id}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium" data-testid={`text-subject-name-${subject.id}`}>
                        {subject.name}
                      </h4>
                      <Badge variant={subject.isActive ? "default" : "secondary"}>
                        {subject.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3" data-testid={`text-subject-description-${subject.id}`}>
                      {subject.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span data-testid={`text-subject-chapters-${subject.id}`}>
                        {subject.chapterCount} chapters
                      </span>
                      <span data-testid={`text-subject-questions-${subject.id}`}>
                        {subject.questionCount} questions
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}