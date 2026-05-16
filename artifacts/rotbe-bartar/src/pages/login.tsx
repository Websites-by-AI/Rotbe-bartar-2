import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useSendOtp, useVerifyOtp } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth-context";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();

  const sendOtp = useSendOtp({
    mutation: {
      onSuccess: (data) => {
        setStep("otp");
        toast({ title: data.message });
      },
      onError: () => {
        toast({ title: "خطا در ارسال کد", variant: "destructive" });
      },
    },
  });

  const verifyOtp = useVerifyOtp({
    mutation: {
      onSuccess: (data) => {
        login(data.token, {
          id: data.user.id,
          phone: data.user.phone,
          role: data.user.role,
          name: data.user.name ?? null,
          createdAt: data.user.createdAt ?? new Date().toISOString(),
        });
        if (data.user.role === "admin") {
          navigate("/admin");
        } else if (data.user.role === "referrer") {
          navigate("/dashboard");
        } else {
          navigate("/studio");
        }
      },
      onError: () => {
        toast({ title: "کد اشتباه است", variant: "destructive" });
      },
    },
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">ورود به رتبه برتر</CardTitle>
        </CardHeader>
        <CardContent>
          {step === "phone" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">شماره موبایل</label>
                <Input
                  type="tel"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="text-right"
                  dir="ltr"
                />
              </div>
              <Button
                className="w-full"
                disabled={!phone || sendOtp.isPending}
                onClick={() => sendOtp.mutate({ data: { phone } })}
              >
                {sendOtp.isPending ? "در حال ارسال..." : "دریافت کد"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                حساب ندارید؟{" "}
                <button onClick={() => navigate("/register")} className="text-primary hover:underline">
                  ثبت‌نام کنید
                </button>
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                کد تایید به {phone} ارسال شد
              </p>
              <div>
                <label className="block text-sm font-medium mb-2">کد ۵ رقمی</label>
                <Input
                  type="text"
                  placeholder="۱۲۳۴۵"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="text-center text-xl tracking-widest"
                  maxLength={5}
                  dir="ltr"
                />
              </div>
              <Button
                className="w-full"
                disabled={code.length !== 5 || verifyOtp.isPending}
                onClick={() => verifyOtp.mutate({ data: { phone, code } })}
              >
                {verifyOtp.isPending ? "در حال تایید..." : "تایید و ورود"}
              </Button>
              <button
                onClick={() => setStep("phone")}
                className="block w-full text-center text-sm text-muted-foreground hover:text-foreground"
              >
                ویرایش شماره
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
