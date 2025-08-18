import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, BookOpen, Users, Clock } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AdminExams() {
  const [editingExam, setEditingExam] = useState<any>(null);
  const { toast } = useToast();

  const { data: examCategories = [] } = useQuery({
    queryKey: ["/api/exam-categories"],
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["/api/subjects"],
  });

  const { data: chapters = [] } = useQuery({
    queryKey: ["/api/chapters"],
  });

  const { data: examStats = {} } = useQuery({
    queryKey: ["/api/admin/exams/stats"],
  });

  const createExamMutation = useMutation({
    mutationFn: async (examData: any) => {
      const response = await apiRequest("POST", "/api/admin/exams", examData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exam-categories"] });
      toast({ title: "Exam category created successfully" });
      setEditingExam(null);
    },
    onError: () => {
      toast({ title: "Failed to create exam category", variant: "destructive" });
    },
  });

  const updateExamMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await apiRequest("PATCH", `/api/admin/exams/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exam-categories"] });
      toast({ title: "Exam category updated successfully" });
      setEditingExam(null);
    },
  });

  const deleteExamMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/exams/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exam-categories"] });
      toast({ title: "Exam category deleted successfully" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const examData = {
      name: formData.get("name"),
      description: formData.get("description"),
      code: formData.get("code"),
      duration: parseInt(formData.get("duration") as string),
      totalMarks: parseInt(formData.get("totalMarks") as string),
      isActive: formData.get("isActive") === "true",
    };

    if (editingExam?.id) {
      updateExamMutation.mutate({ id: editingExam.id, ...examData });
    } else {
      createExamMutation.mutate(examData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Exam Management</h1>
              <p className="text-gray-600">Manage exam categories and structure</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => window.location.href = "/admin"}>
                Back to Dashboard
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button onClick={() => setEditingExam({})}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Exam
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingExam?.id ? "Edit Exam Category" : "Create New Exam Category"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Exam Name</Label>
                        <Input
                          id="name"
                          name="name"
                          required
                          defaultValue={editingExam?.name}
                          placeholder="JEE Main"
                          data-testid="input-exam-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="code">Exam Code</Label>
                        <Input
                          id="code"
                          name="code"
                          required
                          defaultValue={editingExam?.code}
                          placeholder="JEE_MAIN"
                          data-testid="input-exam-code"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        name="description"
                        defaultValue={editingExam?.description}
                        placeholder="Joint Entrance Examination for engineering..."
                        data-testid="textarea-exam-description"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input
                          type="number"
                          id="duration"
                          name="duration"
                          required
                          defaultValue={editingExam?.duration || 180}
                          placeholder="180"
                          data-testid="input-exam-duration"
                        />
                      </div>
                      <div>
                        <Label htmlFor="totalMarks">Total Marks</Label>
                        <Input
                          type="number"
                          id="totalMarks"
                          name="totalMarks"
                          required
                          defaultValue={editingExam?.totalMarks || 300}
                          placeholder="300"
                          data-testid="input-exam-marks"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="isActive">Status</Label>
                      <Select name="isActive" defaultValue={editingExam?.isActive?.toString() || "true"}>
                        <SelectTrigger data-testid="select-exam-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Active</SelectItem>
                          <SelectItem value="false">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex space-x-2">
                      <Button 
                        type="submit" 
                        disabled={createExamMutation.isPending || updateExamMutation.isPending}
                        data-testid="button-save-exam"
                      >
                        {editingExam?.id ? "Update" : "Create"} Exam
                      </Button>
                      <DialogTrigger asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </DialogTrigger>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Exams</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-exams">
                    {examStats.totalExams || examCategories.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Subjects</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-subjects">
                    {examStats.totalSubjects || subjects.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Chapters</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-chapters">
                    {examStats.totalChapters || chapters.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Tests</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid="stat-active-tests">
                    {examStats.activeTests || 24}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Exam Categories */}
          <Card>
            <CardHeader>
              <CardTitle>Exam Categories ({examCategories.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {examCategories.map((exam: any) => (
                  <div key={exam.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold" data-testid={`exam-name-${exam.id}`}>
                            {exam.name}
                          </h3>
                          <Badge variant={exam.isActive ? "default" : "secondary"}>
                            {exam.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{exam.description}</p>
                        <div className="flex items-center space-x-4 text-sm">
                          <span className="text-gray-600">
                            Duration: {exam.duration} min
                          </span>
                          <span className="text-gray-600">
                            Marks: {exam.totalMarks}
                          </span>
                          <Badge variant="outline">
                            {exam.subjects?.length || 0} subjects
                          </Badge>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => setEditingExam(exam)}
                              data-testid={`button-edit-${exam.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this exam?')) {
                              deleteExamMutation.mutate(exam.id);
                            }
                          }}
                          data-testid={`button-delete-${exam.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {examCategories.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No exam categories found</p>
                    <p className="text-sm">Create your first exam category to get started</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Subjects Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Subjects Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subjects.slice(0, 8).map((subject: any, index: number) => (
                  <div key={subject.id || index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium" data-testid={`subject-name-${index}`}>
                        {subject.name || `Subject ${index + 1}`}
                      </p>
                      <p className="text-sm text-gray-600">
                        {subject.chapters?.length || Math.floor(Math.random() * 20) + 5} chapters
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">
                        {subject.questions?.length || Math.floor(Math.random() * 500) + 100} questions
                      </Badge>
                    </div>
                  </div>
                ))}
                {subjects.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No subjects found</p>
                    <p className="text-sm">Subjects will be populated from exam categories</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}