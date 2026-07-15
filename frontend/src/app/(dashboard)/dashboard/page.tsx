"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import { StatCard } from "@/components/ui/Card";
import { CreditCard, Wrench, Mail, Send } from "lucide-react";
import Badge from "@/components/ui/Badge";

export default function DashboardPage() {
  const { user } = useAuth();
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/requests/received"),
      api.get("/requests/sent"),
      api.get("/services/mine/all"),
    ])
      .then(([r, s, sv]) => {
        setReceivedRequests(r);
        setSentRequests(s);
        setServices(sv);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAccept = async (id: string) => {
    await api.put(`/requests/${id}/accept`);
    setReceivedRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "accepted" } : r)));
  };

  const handleReject = async (id: string) => {
    await api.put(`/requests/${id}/reject`);
    setReceivedRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r)));
  };

  const handleComplete = async (id: string) => {
    await api.put(`/requests/${id}/complete`);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={<CreditCard className="h-6 w-6" />} label="Time Credits" value={user?.timeCredits || 0} />
        <StatCard icon={<Wrench className="h-6 w-6" />} label="My Services" value={services.length} />
        <StatCard icon={<Mail className="h-6 w-6" />} label="Requests Received" value={receivedRequests.length} />
        <StatCard icon={<Send className="h-6 w-6" />} label="Requests Sent" value={sentRequests.length} />
      </div>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Incoming Requests</h2>
        {receivedRequests.length === 0 ? (
          <p className="text-sm text-zinc-500">No incoming requests yet.</p>
        ) : (
          <div className="space-y-3">
            {receivedRequests.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div>
                  <p className="text-sm">
                    <span className="font-medium">{r.requester?.name}</span> wants{" "}
                    <Link href={`/services/${r.serviceId}`} className="text-primary-600 hover:underline">
                      {r.service?.title}
                    </Link>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {r.service?.timeValue}h &middot;{" "}
                    <Badge status={r.status}>{r.status}</Badge>
                  </p>
                </div>
                {r.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAccept(r.id)}
                      className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleReject(r.id)}
                      className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">My Sent Requests</h2>
        {sentRequests.length === 0 ? (
          <p className="text-sm text-zinc-500">No requests sent yet.</p>
        ) : (
          <div className="space-y-3">
            {sentRequests.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div>
                  <Link href={`/services/${r.serviceId}`} className="text-sm font-medium text-primary-600 hover:underline">
                    {r.service?.title}
                  </Link>
                  <p className="mt-1 text-xs text-zinc-500">
                    {r.service?.timeValue}h &middot; <Badge status={r.status}>{r.status}</Badge>
                  </p>
                </div>
                {r.status === "accepted" && (
                  <button
                    onClick={() => handleComplete(r.id)}
                    className="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
