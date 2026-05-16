import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  useGetReferrerMe,
  useGetReferrerRegistrations,
  useGetReferrerPayouts,
  useRequestPayout,
  useUpdateIban,
  getGetReferrerMeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const statusLabel: Record<string, string> = {
  pending: "در انتظار",
  paid: "پرداخت شده",
  cancelled: "لغو شده",
  approved: "تایید شده",
  rejected: "رد شده",
};
const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  paid: "default",
  cancelled: "destructive",
  approved: "default",
  rejected: "destructive",
};

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [payoutAmount, setPayoutAmount] = useState("");
  const [iban, setIban] = useState("");
  const [ibanOpen, setIbanOpen] = useState(false);

  const { data: referrer, isLoading } = useGetReferrerMe();
  const { data: registrations } = useGetReferrerRegistrations();
  const { data: payouts } = useGetReferrerPayouts();

  const requestPayout = useRequestPayout({
    mutation: {
      onSuccess: () => {
        toast({ title: "درخواست تسویه ارسال شد" });
        setPayoutAmount("");
      },
      onError: (e: unknown) => {
        const msg = (e as { data?: { error?: string } })?.data?.error || "خطا در ارسال درخواست";
        toast({ title: msg, variant: "destructive" });
      },
    },
  });

  const updateIban = useUpdateIban({
    mutation: {
      onSuccess: () => {
        toast({ title: "شماره شبا ثبت شد" });
        setIbanOpen(false);
        queryClient.invalidateQueries({ queryKey: getGetReferrerMeQueryKey() });
      },
      onError: () => {
        toast({ title: "خطا در ثبت شبا", variant: "destructive" });
      },
    },
  });

  if (isLoading) {
    return <Layout><div className="text-muted-foreground text-center py-20">در حال بارگذاری...</div></Layout>;
  }

  if (!referrer) {
    return <Layout><div className="text-center py-20 text-muted-foreground">اطلاعات معرف یافت نشد</div></Layout>;
  }

  const referralUrl = `${window.location.origin}/r/${referrer.code}`;

  return (
    <Layout title="داشبورد معرف">
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">کل ثبت‌نام‌ها</p>
              <p className="text-2xl font-bold">{referrer.totalRegistrations ?? 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">کل درآمد</p>
              <p className="text-2xl font-bold text-green-600">{(referrer.totalEarnings ?? 0).toLocaleString("fa-IR")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">موجودی قابل تسویه</p>
              <p className="text-2xl font-bold text-primary">{(referrer.pendingEarnings ?? 0).toLocaleString("fa-IR")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">پرداخت شده</p>
              <p className="text-2xl font-bold">{(referrer.paidEarnings ?? 0).toLocaleString("fa-IR")}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">لینک معرفی اختصاصی</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input value={referralUrl} readOnly dir="ltr" className="text-sm" />
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(referralUrl);
                  toast({ title: "کپی شد" });
                }}
              >
                کپی
              </Button>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="registrations">
          <TabsList>
            <TabsTrigger value="registrations">ثبت‌نام‌ها</TabsTrigger>
            <TabsTrigger value="payouts">تسویه‌حساب‌ها</TabsTrigger>
            <TabsTrigger value="settings">تنظیمات</TabsTrigger>
          </TabsList>

          <TabsContent value="registrations" className="mt-4">
            <Card>
              <CardContent className="p-0">
                {registrations && registrations.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-right p-3 font-medium">نام</th>
                          <th className="text-right p-3 font-medium">تلفن</th>
                          <th className="text-right p-3 font-medium">وضعیت</th>
                          <th className="text-right p-3 font-medium">مبلغ</th>
                          <th className="text-right p-3 font-medium">تاریخ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {registrations.map((reg) => (
                          <tr key={reg.id} className="border-b border-border hover:bg-muted/30">
                            <td className="p-3">{reg.name}</td>
                            <td className="p-3" dir="ltr">{reg.phone}</td>
                            <td className="p-3">
                              <Badge variant={statusVariant[reg.status] || "secondary"}>
                                {statusLabel[reg.status] || reg.status}
                              </Badge>
                            </td>
                            <td className="p-3">{(reg.amount ?? 0).toLocaleString("fa-IR")} تومان</td>
                            <td className="p-3 text-muted-foreground">
                              {reg.createdAt ? new Date(reg.createdAt).toLocaleDateString("fa-IR") : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">هنوز ثبت‌نامی وجود ندارد</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payouts" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">درخواست تسویه</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <Input
                    type="number"
                    placeholder="مبلغ (تومان)"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    dir="ltr"
                  />
                  <Button
                    disabled={!payoutAmount || requestPayout.isPending}
                    onClick={() => requestPayout.mutate({ data: { amount: Number(payoutAmount) } })}
                  >
                    درخواست
                  </Button>
                </div>
                {!referrer.iban && (
                  <p className="mt-2 text-sm text-amber-600">برای تسویه، ابتدا شماره شبا خود را ثبت کنید</p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-0">
                {payouts && payouts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-right p-3 font-medium">مبلغ</th>
                          <th className="text-right p-3 font-medium">وضعیت</th>
                          <th className="text-right p-3 font-medium">تاریخ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payouts.map((p) => (
                          <tr key={p.id} className="border-b border-border hover:bg-muted/30">
                            <td className="p-3">{p.amount.toLocaleString("fa-IR")} تومان</td>
                            <td className="p-3">
                              <Badge variant={statusVariant[p.status] || "secondary"}>
                                {statusLabel[p.status] || p.status}
                              </Badge>
                            </td>
                            <td className="p-3 text-muted-foreground">
                              {p.createdAt ? new Date(p.createdAt).toLocaleDateString("fa-IR") : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">تاریخچه تسویه‌ای وجود ندارد</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">تنظیمات حساب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-1">شماره شبا</p>
                  <p className="text-muted-foreground text-sm">{referrer.iban || "ثبت نشده"}</p>
                </div>
                <Dialog open={ibanOpen} onOpenChange={setIbanOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      {referrer.iban ? "ویرایش شبا" : "ثبت شبا"}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>ثبت شماره شبا</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="IR000000000000000000000000"
                        value={iban}
                        onChange={(e) => setIban(e.target.value)}
                        dir="ltr"
                      />
                      <Button
                        className="w-full"
                        disabled={!iban || updateIban.isPending}
                        onClick={() => updateIban.mutate({ data: { iban } })}
                      >
                        ذخیره
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <div className="pt-4 border-t border-border">
                  <Button variant="outline" size="sm" onClick={() => navigate("/studio")}>
                    استودیو محتوا
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
