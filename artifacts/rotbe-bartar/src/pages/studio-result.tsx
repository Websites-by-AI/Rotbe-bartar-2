import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  useGetStudioContent,
  useUpdateStudioContent,
  getGetStudioContentQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const typeLabels: Record<string, string> = {
  blog: "مقاله وبلاگ",
  video_script: "اسکریپت ویدیو",
  notebook: "نوت‌بوک آموزشی",
  social_post: "پست شبکه‌های اجتماعی",
  resume_summary: "خلاصه رزومه",
};

interface Props {
  id: string;
}

export default function StudioResult({ id }: Props) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState("");

  const { data: item, isLoading } = useGetStudioContent(id);

  const update = useUpdateStudioContent({
    mutation: {
      onSuccess: () => {
        toast({ title: "محتوا ذخیره شد" });
        setIsEditing(false);
        queryClient.invalidateQueries({ queryKey: getGetStudioContentQueryKey(id) });
      },
      onError: () => toast({ title: "خطا در ذخیره", variant: "destructive" }),
    },
  });

  const handleEdit = () => {
    if (item) {
      setEditedContent(item.content);
      setIsEditing(true);
    }
  };

  const handleSave = () => {
    update.mutate({ id, data: { content: editedContent } });
  };

  const handleCopy = () => {
    if (item) {
      navigator.clipboard.writeText(item.content);
      toast({ title: "محتوا کپی شد" });
    }
  };

  if (isLoading) {
    return <Layout><div className="text-center py-20 text-muted-foreground">در حال بارگذاری...</div></Layout>;
  }

  if (!item) {
    return <Layout><div className="text-center py-20 text-muted-foreground">محتوا یافت نشد</div></Layout>;
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="secondary" className="mb-2">
              {typeLabels[item.type] || item.type}
            </Badge>
            <h1 className="text-2xl font-bold">{item.topic}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {item.createdAt ? new Date(item.createdAt).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" }) : ""}
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate("/studio/library")}>
            بازگشت
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">محتوا</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  کپی
                </Button>
                {isEditing ? (
                  <>
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                      لغو
                    </Button>
                    <Button size="sm" disabled={update.isPending} onClick={handleSave}>
                      {update.isPending ? "در حال ذخیره..." : "ذخیره"}
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" size="sm" onClick={handleEdit}>
                    ویرایش
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <Textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="min-h-[400px] text-sm leading-relaxed"
              />
            ) : (
              <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm leading-relaxed">
                {item.content}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button onClick={() => navigate("/studio")}>محتوای جدید</Button>
          <Button variant="outline" onClick={() => navigate("/studio/library")}>
            کتابخانه
          </Button>
        </div>
      </div>
    </Layout>
  );
}
