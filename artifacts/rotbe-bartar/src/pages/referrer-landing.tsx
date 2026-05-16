import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  useGetReferrerByCode,
  useGetPublicSettings,
  useRegisterUser,
  usePayRegistration,
} from "@workspace/api-client-react";

interface Props {
  code: string;
}

export default function ReferrerLanding({ code }: Props) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [registrationId, setRegistrationId] = useState<string | null>(null);

  const { data: referrer, isLoading: referrerLoading } = useGetReferrerByCode(code);
  const { data: settings } = useGetPublicSettings();

  const register = useRegisterUser({
    mutation: {
      onSuccess: (data) => {
        setRegistrationId(data.id);
        toast({ title: "ثبت‌نام موفق" });
      },
      onError: (e: unknown) => {
        const msg = (e as { data?: { error?: string } })?.data?.error || "خطا";
        toast({ title: msg, variant: "destructive" });
      },
    },
  });

  const pay = usePayRegistration({
    mutation: {
      onSuccess: () => {
        toast({ title: "پرداخت موفق! متشکریم" });
        setTimeout(() => navigate("/"), 2000);
      },
      onError: () => toast({ title: "خطا در پرداخت", variant: "destructive" }),
    },
  });

  if (referrerLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background" dir="rtl">
        <div className="text-muted-foreground">در حال بارگذاری...</div>
      </div>
    );
  }

  if (!referrer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background" dir="rtl">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">لینک نامعتبر</h2>
          <p className="text-muted-foreground mb-4">این لینک معرف معتبر نیست</p>
          <Button onClick={() => navigate("/")}>بازگشت به خانه</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <header className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center">
          <span className="text-xl font-bold text-primary">رتبه برتر</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <Badge variant="outline" className="mb-3">دعوت‌نامه اختصاصی</Badge>
          <h1 className="text-3xl font-bold mb-2">
            {referrer.name} شما را دعوت کرده
          </h1>
          <p className="text-muted-foreground">
            در رتبه برتر ثبت‌نام کنید و از امکانات آموزشی بهره‌مند شوید
          </p>
          {settings && (
            <div className="mt-4 inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
              هزینه ثبت‌نام: {settings.registrationFee.toLocaleString("fa-IR")} تومان
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{registrationId ? "تکمیل پرداخت" : "فرم ثبت‌نام"}</CardTitle>
          </CardHeader>
          <CardContent>
            {!registrationId ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">نام و نام خانوادگی</label>
                  <Input
                    placeholder="علی محمدی"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">شماره موبایل</label>
                  <Input
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">ایمیل (اختیاری)</label>
                  <Input
                    type="email"
                    placeholder="example@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    dir="ltr"
                  />
                </div>
                <div className="bg-muted/50 rounded-lg p-3 text-sm">
                  <span className="font-medium">کد معرف: </span>
                  <code dir="ltr" className="text-primary font-mono">{code}</code>
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  disabled={!form.name || !form.phone || register.isPending}
                  onClick={() => register.mutate({ data: { ...form, referralCode: code } })}
                >
                  {register.isPending ? "در حال ثبت..." : "ثبت‌نام"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-green-600 text-2xl">✓</span>
                </div>
                <h3 className="font-semibold">ثبت‌نام موفق</h3>
                {settings && (
                  <p className="text-muted-foreground">
                    مبلغ {settings.registrationFee.toLocaleString("fa-IR")} تومان را پرداخت کنید
                  </p>
                )}
                <Button
                  className="w-full"
                  size="lg"
                  disabled={pay.isPending}
                  onClick={() => pay.mutate({ regId: registrationId, data: { method: "online" } })}
                >
                  {pay.isPending ? "در حال پردازش..." : "پرداخت"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
