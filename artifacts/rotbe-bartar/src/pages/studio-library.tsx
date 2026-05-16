import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  useListStudioContent,
  useDeleteStudioContent,
  getListStudioContentQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const typeLabels: Record<string, string> = {
  blog: "مقاله",
  video_script: "اسکریپت",
  notebook: "نوت‌بوک",
  social_post: "پست",
  resume_summary: "رزومه",
};

export default function StudioLibrary() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState("all");

  const { data: items, isLoading } = useListStudioContent();
  const deleteContent = useDeleteStudioContent({
    mutation: {
      onSuccess: () => {
        toast({ title: "محتوا حذف شد" });
        queryClient.invalidateQueries({ queryKey: getListStudioContentQueryKey() });
      },
      onError: () => toast({ title: "خطا در حذف", variant: "destructive" }),
    },
  });

  const filtered = items?.filter((item) => filterType === "all" || item.type === filterType) || [];

  return (
    <Layout title="کتابخانه محتوا">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="blog">مقاله وبلاگ</SelectItem>
                <SelectItem value="video_script">اسکریپت ویدیو</SelectItem>
                <SelectItem value="notebook">نوت‌بوک</SelectItem>
                <SelectItem value="social_post">پست</SelectItem>
                <SelectItem value="resume_summary">رزومه</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">{filtered.length} محتوا</span>
          </div>
          <Button onClick={() => navigate("/studio")}>محتوای جدید</Button>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-muted-foreground">در حال بارگذاری...</div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground mb-4">هنوز محتوایی تولید نشده</p>
              <Button onClick={() => navigate("/studio")}>اولین محتوا را بسازید</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge variant="secondary" className="mb-2">
                        {typeLabels[item.type] || item.type}
                      </Badge>
                      <CardTitle className="text-base line-clamp-1">{item.topic}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {item.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString("fa-IR") : "-"}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => deleteContent.mutate({ id: item.id })}
                      >
                        حذف
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/studio/result/${item.id}`)}
                      >
                        مشاهده
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
