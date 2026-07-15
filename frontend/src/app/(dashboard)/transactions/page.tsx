"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import PageHeader from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/transactions").then(setTransactions).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" /></div>;
  }

  return (
    <div>
      <PageHeader title="Transactions" subtitle="Your time credit transfer history" />

      {transactions.length === 0 ? (
        <Card className="py-12 text-center text-sm text-zinc-500">
          No transactions yet. Start by requesting a service!
        </Card>
      ) : (
        <div className="space-y-3">
          {transactions.map((t) => {
            const isSender = t.senderId === user?.id;
            return (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center gap-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${isSender ? "bg-red-100 dark:bg-red-950" : "bg-green-100 dark:bg-green-950"}`}>
                    {isSender ? (
                      <ArrowUpRight className={`h-5 w-5 text-red-600`} />
                    ) : (
                      <ArrowDownRight className={`h-5 w-5 text-green-600`} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t.serviceRequest?.service?.title}</p>
                    <p className="text-xs text-zinc-500">
                      {isSender ? `to ${t.receiver?.name}` : `from ${t.sender?.name}`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${isSender ? "text-red-600" : "text-green-600"}`}>
                    {isSender ? "-" : "+"}{t.amount}h
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
