import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetPublicSettings } from "@workspace/api-client-react";

export default function Landing() {
  const [, navigate] = useLocation();
  const { data: settings } = useGetPublicSettings();

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-primary">رتبه برتر</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => navigate("/login")}>ورود</Button>
            <Button onClick={() => navigate("/register")}>ثبت‌نام</Button>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-primary/5 to-background py-24 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            پلتفرم معرفی و محتوا
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            با معرفی دیگران کسب درآمد کنید و با هوش مصنوعی محتوای حرفه‌ای تولید کنید
          </p>
          <div className="flex gap-3 justify-center">
            <Button size="lg" onClick={() => navigate("/register")}>
              شروع کنید
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/install")}>
              راهنمای نصب
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-card">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">چطور کار می‌کند؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-xl">۱</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">ثبت‌نام کنید</h3>
                <p className="text-muted-foreground text-sm">به عنوان معرف ثبت‌نام کنید و کد اختصاصی خود را دریافت کنید</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-xl">۲</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">معرفی کنید</h3>
                <p className="text-muted-foreground text-sm">لینک اختصاصی خود را به دیگران بدهید و آن‌ها را ثبت‌نام کنید</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-xl">۳</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">کسب درآمد کنید</h3>
                <p className="text-muted-foreground text-sm">به ازای هر ثبت‌نام موفق پورسانت دریافت کنید</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {settings && (
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-12">قیمت‌گذاری</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-2 border-primary">
                <CardContent className="p-8">
                  <h3 className="font-semibold text-lg mb-2">هزینه ثبت‌نام</h3>
                  <p className="text-3xl font-bold text-primary">
                    {settings.registrationFee.toLocaleString("fa-IR")} تومان
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-8">
                  <h3 className="font-semibold text-lg mb-2">پورسانت معرف</h3>
                  <p className="text-3xl font-bold text-green-600">
                    {settings.referrerCommission.toLocaleString("fa-IR")} تومان
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-card">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">استودیو محتوا</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {["مقاله وبلاگ", "اسکریپت ویدیو", "نوت‌بوک آموزشی", "پست شبکه‌های اجتماعی", "خلاصه رزومه"].map((item) => (
              <Card key={item}>
                <CardContent className="p-4 text-center">
                  <p className="text-sm font-medium">{item}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button size="lg" onClick={() => navigate("/studio")}>
              ورود به استودیو
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-muted-foreground text-sm">
          رتبه برتر — پلتفرم معرفی و تولید محتوا
        </div>
      </footer>
    </div>
  );
}
