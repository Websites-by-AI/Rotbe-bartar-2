import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useRegisterUser, usePayRegistration } from "@workspace/api-client-react";

export default function Register() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", email: "", referralCode: "" });
  const [registrationId, setRegistrationId] = useState<string | null>(null);

  const register = useRegisterUser({
    mutation: {
      onSuccess: (data) => {
        setRegistrationId(data.id);
        toast({ title: "ثبت‌نام موفق! لطفاً پرداخت را تکمیل کنید" });
      },
      onError: (e: unknown) => {
        const msg = (e as { data?: { error?: string } })?.data?.error || "خطا در ثبت‌نام";
        toast({ title: msg, variant: "destructive" });
      },
    },
  });

  const pay = usePayRegistration({
    mutation: {
      onSuccess: () => {
        toast({ title: "پرداخت موفق! به زودی با شما تماس گرفته می‌شود" });
        setTimeout(() => navigate("/login"), 2000);
      },
      onError: () => {
        toast({ title: "خطا در پرداخت", variant: "destructive" });
      },
    },
  });

  const handleSubmit = () => {
    if (!form.name || !form.phone || !form.referralCode) {
      toast({ title: "نام، تلفن و کد معرف الزامی است", variant: "destructive" });
      return;
    }
    register.mutate({ data: form });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">ثبت‌نام در رتبه برتر</CardTitle>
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
              <div>
                <label className="block text-sm font-medium mb-2">کد معرف</label>
                <Input
                  placeholder="کد معرف خود را وارد کنید"
                  value={form.referralCode}
                  onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
                  dir="ltr"
                />
              </div>
              <Button
                className="w-full"
                disabled={register.isPending}
                onClick={handleSubmit}
              >
                {register.isPending ? "در حال ثبت..." : "ثبت‌نام"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                حساب دارید؟{" "}
                <button onClick={() => navigate("/login")} className="text-primary hover:underline">
                  وارد شوید
                </button>
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <span className="text-green-600 text-2xl">✓</span>
              </div>
              <h3 className="font-semibold text-lg">ثبت‌نام موفق</h3>
              <p className="text-muted-foreground text-sm">
                برای تکمیل ثبت‌نام، پرداخت را انجام دهید
              </p>
              <Button
                className="w-full"
                disabled={pay.isPending}
                onClick={() => pay.mutate({ regId: registrationId, data: { method: "online" } })}
              >
                {pay.isPending ? "در حال پردازش..." : "پرداخت و تکمیل ثبت‌نام"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
