import { useState } from "react";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  useGetAdminStats,
  useListReferrers,
  useListAdminRegistrations,
  useListPayouts,
  useCreateReferrer,
  useUpdateReferrer,
  useUpdatePayoutStatus,
  useGetAdminSettings,
  useUpdateAdminSettings,
  getListReferrersQueryKey,
  getListPayoutsQueryKey,
  getGetAdminStatsQueryKey,
  getGetAdminSettingsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const statusLabel: Record<string, string> = {
  pending: "در انتظار", paid: "پرداخت شده", cancelled: "لغو شده",
  approved: "تایید شده", rejected: "رد شده",
};
const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary", paid: "default", cancelled: "destructive",
  approved: "default", rejected: "destructive",
};

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [newReferrer, setNewReferrer] = useState({ name: "", phone: "", iban: "" });
  const [settingsForm, setSettingsForm] = useState({ registrationFee: "", referrerCommission: "" });

  const { data: stats } = useGetAdminStats();
  const { data: referrers } = useListReferrers();
  const { data: registrations } = useListAdminRegistrations();
  const { data: payouts } = useListPayouts();
  const { data: settings } = useGetAdminSettings();

  const createReferrer = useCreateReferrer({
    mutation: {
      onSuccess: () => {
        toast({ title: "معرف ایجاد شد" });
        setCreateOpen(false);
        setNewReferrer({ name: "", phone: "", iban: "" });
        queryClient.invalidateQueries({ queryKey: getListReferrersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      },
      onError: (e: unknown) => {
        const msg = (e as { data?: { error?: string } })?.data?.error || "خطا";
        toast({ title: msg, variant: "destructive" });
      },
    },
  });

  const updateReferrerMutation = useUpdateReferrer({
    mutation: {
      onSuccess: () => {
        toast({ title: "معرف به‌روز شد" });
        queryClient.invalidateQueries({ queryKey: getListReferrersQueryKey() });
      },
    },
  });

  const updatePayout = useUpdatePayoutStatus({
    mutation: {
      onSuccess: () => {
        toast({ title: "وضعیت تسویه به‌روز شد" });
        queryClient.invalidateQueries({ queryKey: getListPayoutsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      },
      onError: () => toast({ title: "خطا", variant: "destructive" }),
    },
  });

  const updateSettings = useUpdateAdminSettings({
    mutation: {
      onSuccess: () => {
        toast({ title: "تنظیمات ذخیره شد" });
        queryClient.invalidateQueries({ queryKey: getGetAdminSettingsQueryKey() });
      },
      onError: () => toast({ title: "خطا در ذخیره", variant: "destructive" }),
    },
  });

  return (
    <Layout title="پنل مدیریت">
      <div className="space-y-6">
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card><CardContent className="p-4">
              <p className="text-sm text-muted-foreground">معرف‌ها</p>
              <p className="text-2xl font-bold">{stats.totalReferrers}</p>
            </CardContent></Card>
            <Card><CardContent className="p-4">
              <p className="text-sm text-muted-foreground">ثبت‌نام‌ها</p>
              <p className="text-2xl font-bold">{stats.totalRegistrations}</p>
            </CardContent></Card>
            <Card><CardContent className="p-4">
              <p className="text-sm text-muted-foreground">درآمد کل</p>
              <p className="text-2xl font-bold text-green-600">{stats.totalRevenue.toLocaleString("fa-IR")}</p>
            </CardContent></Card>
            <Card><CardContent className="p-4">
              <p className="text-sm text-muted-foreground">درخواست تسویه</p>
              <p className="text-2xl font-bold text-amber-600">{stats.pendingPayouts}</p>
            </CardContent></Card>
          </div>
        )}

        <Tabs defaultValue="referrers">
          <TabsList>
            <TabsTrigger value="referrers">معرف‌ها</TabsTrigger>
            <TabsTrigger value="registrations">ثبت‌نام‌ها</TabsTrigger>
            <TabsTrigger value="payouts">تسویه‌حساب‌ها</TabsTrigger>
            <TabsTrigger value="settings">تنظیمات</TabsTrigger>
          </TabsList>

          <TabsContent value="referrers" className="mt-4 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">لیست معرف‌ها</h3>
              <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">افزودن معرف</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>ایجاد معرف جدید</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <Input placeholder="نام" value={newReferrer.name} onChange={(e) => setNewReferrer({ ...newReferrer, name: e.target.value })} />
                    <Input placeholder="تلفن" value={newReferrer.phone} onChange={(e) => setNewReferrer({ ...newReferrer, phone: e.target.value })} dir="ltr" />
                    <Input placeholder="شماره شبا (اختیاری)" value={newReferrer.iban} onChange={(e) => setNewReferrer({ ...newReferrer, iban: e.target.value })} dir="ltr" />
                    <Button className="w-full" disabled={createReferrer.isPending} onClick={() => createReferrer.mutate({ data: { name: newReferrer.name, phone: newReferrer.phone, iban: newReferrer.iban || null } })}>
                      {createReferrer.isPending ? "در حال ایجاد..." : "ایجاد"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-right p-3 font-medium">نام</th>
                        <th className="text-right p-3 font-medium">کد</th>
                        <th className="text-right p-3 font-medium">ثبت‌نام</th>
                        <th className="text-right p-3 font-medium">درآمد</th>
                        <th className="text-right p-3 font-medium">وضعیت</th>
                        <th className="text-right p-3 font-medium">عملیات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {referrers?.map((r) => (
                        <tr key={r.id} className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">{r.name}</td>
                          <td className="p-3" dir="ltr"><code className="text-xs bg-muted px-1 py-0.5 rounded">{r.code}</code></td>
                          <td className="p-3">{r.totalRegistrations ?? 0}</td>
                          <td className="p-3">{(r.totalEarnings ?? 0).toLocaleString("fa-IR")}</td>
                          <td className="p-3">
                            <Badge variant={r.isActive ? "default" : "secondary"}>{r.isActive ? "فعال" : "غیرفعال"}</Badge>
                          </td>
                          <td className="p-3">
                            <Button variant="outline" size="sm" onClick={() => updateReferrerMutation.mutate({ id: r.id, data: { isActive: !r.isActive } })}>
                              {r.isActive ? "غیرفعال" : "فعال‌سازی"}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {(!referrers || referrers.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">هنوز معرفی ایجاد نشده</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="registrations" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-right p-3 font-medium">نام</th>
                        <th className="text-right p-3 font-medium">تلفن</th>
                        <th className="text-right p-3 font-medium">کد معرف</th>
                        <th className="text-right p-3 font-medium">وضعیت</th>
                        <th className="text-right p-3 font-medium">مبلغ</th>
                        <th className="text-right p-3 font-medium">تاریخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations?.map((reg) => (
                        <tr key={reg.id} className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">{reg.name}</td>
                          <td className="p-3" dir="ltr">{reg.phone}</td>
                          <td className="p-3" dir="ltr"><code className="text-xs bg-muted px-1 py-0.5 rounded">{reg.referralCode || "-"}</code></td>
                          <td className="p-3"><Badge variant={statusVariant[reg.status] || "secondary"}>{statusLabel[reg.status] || reg.status}</Badge></td>
                          <td className="p-3">{(reg.amount ?? 0).toLocaleString("fa-IR")}</td>
                          <td className="p-3 text-muted-foreground">{reg.createdAt ? new Date(reg.createdAt).toLocaleDateString("fa-IR") : "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {(!registrations || registrations.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">هنوز ثبت‌نامی وجود ندارد</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payouts" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-right p-3 font-medium">معرف</th>
                        <th className="text-right p-3 font-medium">مبلغ</th>
                        <th className="text-right p-3 font-medium">شبا</th>
                        <th className="text-right p-3 font-medium">وضعیت</th>
                        <th className="text-right p-3 font-medium">تغییر وضعیت</th>
                        <th className="text-right p-3 font-medium">تاریخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payouts?.map((p) => (
                        <tr key={p.id} className="border-b border-border hover:bg-muted/30">
                          <td className="p-3">{p.referrerName || p.referrerId}</td>
                          <td className="p-3">{p.amount.toLocaleString("fa-IR")} تومان</td>
                          <td className="p-3 text-xs" dir="ltr">{p.iban || "-"}</td>
                          <td className="p-3"><Badge variant={statusVariant[p.status] || "secondary"}>{statusLabel[p.status] || p.status}</Badge></td>
                          <td className="p-3">
                            <Select onValueChange={(val) => {
                              updatePayout.mutate({ id: p.id, data: { status: val as "pending" | "approved" | "paid" | "rejected" } });
                            }}>
                              <SelectTrigger className="h-8 w-28">
                                <SelectValue placeholder="وضعیت" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="approved">تایید</SelectItem>
                                <SelectItem value="paid">پرداخت شد</SelectItem>
                                <SelectItem value="rejected">رد</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-3 text-muted-foreground">{p.createdAt ? new Date(p.createdAt).toLocaleDateString("fa-IR") : "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {(!payouts || payouts.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">درخواست تسویه‌ای وجود ندارد</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-base">تنظیمات سایت</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">هزینه ثبت‌نام (تومان)</label>
                  <Input
                    type="number"
                    placeholder={settings?.registrationFee?.toString() || "500000"}
                    value={settingsForm.registrationFee}
                    onChange={(e) => setSettingsForm({ ...settingsForm, registrationFee: e.target.value })}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">پورسانت معرف (تومان)</label>
                  <Input
                    type="number"
                    placeholder={settings?.referrerCommission?.toString() || "100000"}
                    value={settingsForm.referrerCommission}
                    onChange={(e) => setSettingsForm({ ...settingsForm, referrerCommission: e.target.value })}
                    dir="ltr"
                  />
                </div>
                <Button
                  disabled={updateSettings.isPending}
                  onClick={() => {
                    const data: { registrationFee?: number; referrerCommission?: number } = {};
                    if (settingsForm.registrationFee) data.registrationFee = Number(settingsForm.registrationFee);
                    if (settingsForm.referrerCommission) data.referrerCommission = Number(settingsForm.referrerCommission);
                    updateSettings.mutate({ data });
                  }}
                >
                  ذخیره تنظیمات
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
