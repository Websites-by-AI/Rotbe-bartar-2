import { useLocation } from "wouter";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Install() {
  const [, navigate] = useLocation();

  return (
    <Layout title="راهنمای نصب و راه‌اندازی">
      <div className="max-w-3xl mx-auto space-y-6">
        <p className="text-muted-foreground">
          این راهنما نحوه نصب و راه‌اندازی پلتفرم رتبه برتر را توضیح می‌دهد.
        </p>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge>۱</Badge>
              نیازمندی‌ها
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>پیش از شروع، اطمینان حاصل کنید که موارد زیر نصب شده‌اند:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Node.js نسخه 18 یا بالاتر</li>
              <li>pnpm نسخه 8 یا بالاتر</li>
              <li>PostgreSQL نسخه 14 یا بالاتر</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge>۲</Badge>
              متغیرهای محیطی
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>فایل <code className="bg-muted px-1 rounded">.env</code> را در پوشه ریشه با محتوای زیر بسازید:</p>
            <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto" dir="ltr">{`DATABASE_URL=postgresql://user:password@localhost:5432/rotbebartar
JWT_SECRET=your_super_secret_jwt_key_here
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=3000`}</pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge>۳</Badge>
              نصب وابستگی‌ها
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <pre className="bg-muted p-4 rounded-lg text-xs" dir="ltr">{`pnpm install`}</pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge>۴</Badge>
              راه‌اندازی پایگاه داده
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <pre className="bg-muted p-4 rounded-lg text-xs" dir="ltr">{`pnpm --filter @workspace/db run push`}</pre>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge>۵</Badge>
              ایجاد ادمین اولیه
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>پس از راه‌اندازی، با استفاده از API یک کاربر ادمین ایجاد کنید:</p>
            <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto" dir="ltr">{`# ارسال OTP
curl -X POST /api/auth/send-otp \\
  -H "Content-Type: application/json" \\
  -d '{"phone": "09123456789"}'

# تایید OTP و دریافت توکن  
curl -X POST /api/auth/verify-otp \\
  -H "Content-Type: application/json" \\
  -d '{"phone": "09123456789", "code": "12345"}'`}</pre>
            <p className="text-muted-foreground">سپس در پایگاه داده، نقش کاربر را به <code className="bg-muted px-1 rounded">admin</code> تغییر دهید.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge>۶</Badge>
              اجرای برنامه
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <pre className="bg-muted p-4 rounded-lg text-xs" dir="ltr">{`pnpm dev`}</pre>
            <p className="text-muted-foreground">برنامه در آدرس <code dir="ltr" className="bg-muted px-1 rounded">http://localhost:3000</code> در دسترس خواهد بود.</p>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button onClick={() => navigate("/")}>بازگشت به خانه</Button>
          <Button variant="outline" onClick={() => navigate("/register")}>ثبت‌نام</Button>
        </div>
      </div>
    </Layout>
  );
}
