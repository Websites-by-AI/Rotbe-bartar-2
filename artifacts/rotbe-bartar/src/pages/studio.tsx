import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useGenerateContent } from "@workspace/api-client-react";

const contentTypes = [
  { value: "blog", label: "مقاله وبلاگ" },
  { value: "video_script", label: "اسکریپت ویدیو" },
  { value: "notebook", label: "نوت‌بوک آموزشی" },
  { value: "social_post", label: "پست شبکه‌های اجتماعی" },
  { value: "resume_summary", label: "خلاصه رزومه" },
];

const tones = [
  { value: "formal", label: "رسمی" },
  { value: "friendly", label: "دوستانه" },
  { value: "professional", label: "حرفه‌ای" },
  { value: "casual", label: "غیررسمی" },
];

const lengths = [
  { value: "short", label: "کوتاه" },
  { value: "medium", label: "متوسط" },
  { value: "long", label: "بلند" },
];

export default function Studio() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({
    type: "",
    topic: "",
    keywords: "",
    tone: "",
    length: "medium",
  });
  const [result, setResult] = useState<string | null>(null);

  const generate = useGenerateContent({
    mutation: {
      onSuccess: (data) => {
        setResult(data.content);
        toast({ title: "محتوا با موفقیت تولید شد" });
        navigate(`/studio/result/${data.id}`);
      },
      onError: () => {
        toast({ title: "خطا در تولید محتوا", variant: "destructive" });
      },
    },
  });

  const handleGenerate = () => {
    if (!form.type || !form.topic) {
      toast({ title: "نوع محتوا و موضوع الزامی است", variant: "destructive" });
      return;
    }
    generate.mutate({
      data: {
        type: form.type as "blog" | "video_script" | "notebook" | "social_post" | "resume_summary",
        topic: form.topic,
        keywords: form.keywords || undefined,
        tone: form.tone || undefined,
        length: (form.length as "short" | "medium" | "long") || undefined,
      },
    });
  };

  return (
    <Layout title="استودیو تولید محتوا">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-muted-foreground">با هوش مصنوعی محتوای فارسی حرفه‌ای تولید کنید</p>
          <Button variant="outline" onClick={() => navigate("/studio/library")}>
            کتابخانه محتوا
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {contentTypes.map((t) => (
            <Card
              key={t.value}
              className={`cursor-pointer transition-all hover:shadow-md ${form.type === t.value ? "border-primary ring-2 ring-primary/20" : ""}`}
              onClick={() => setForm({ ...form, type: t.value })}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${form.type === t.value ? "bg-primary" : "bg-muted"}`} />
                <span className="font-medium">{t.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">جزئیات محتوا</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">موضوع</label>
              <Input
                placeholder="موضوع محتوای خود را وارد کنید..."
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">کلمات کلیدی (اختیاری)</label>
              <Input
                placeholder="کلمات کلیدی را با ویرگول جدا کنید"
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">لحن</label>
                <Select value={form.tone} onValueChange={(v) => setForm({ ...form, tone: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب کنید" />
                  </SelectTrigger>
                  <SelectContent>
                    {tones.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">طول</label>
                <Select value={form.length} onValueChange={(v) => setForm({ ...form, length: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {lengths.map((l) => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              className="w-full"
              size="lg"
              disabled={!form.type || !form.topic || generate.isPending}
              onClick={handleGenerate}
            >
              {generate.isPending ? "در حال تولید محتوا..." : "تولید محتوا با هوش مصنوعی"}
            </Button>
          </CardContent>
        </Card>

        {generate.isPending && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center gap-3 text-muted-foreground">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span>هوش مصنوعی در حال نوشتن است...</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
