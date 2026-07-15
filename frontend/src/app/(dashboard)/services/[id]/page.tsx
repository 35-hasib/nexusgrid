"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [service, setService] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    api.get(`/services/${id}`).then(setService).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const handleRequest = async () => {
    setRequesting(true);
    try {
      await api.post("/requests", { serviceId: id, message });
      success("Request sent successfully!");
      setMessage("");
    } catch (err: any) {
      toastError(err.message);
    } finally {
      setRequesting(false);
    }
  };

  const handleDelete = async () => {
    await api.del(`/services/${id}`);
    router.push("/services");
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" /></div>;
  }

  if (!service) {
    return <p className="py-20 text-center text-sm text-zinc-500">Service not found.</p>;
  }

  const isOwner = user?.id === service.provider?.id;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <Badge status="active">{service.category}</Badge>
          <h1 className="mt-3 text-2xl font-bold">{service.title}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            by {service.provider?.name}
            {service.provider?.location && ` · ${service.provider.location}`}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{service.description}</p>

          {!isOwner && (
            <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <h3 className="mb-3 font-semibold">Request This Service</h3>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell them why you need this service..."
                className="mb-3 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-zinc-700 dark:bg-zinc-800"
                rows={3}
              />
              <Button onClick={handleRequest} loading={requesting}>
                Request ({service.timeValue} credits)
              </Button>
            </div>
          )}

          {isOwner && (
            <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <h3 className="mb-3 font-semibold">Incoming Requests</h3>
              {service.requests?.length === 0 ? (
                <p className="text-sm text-zinc-500">No requests yet.</p>
              ) : (
                <div className="space-y-2">
                  {service.requests?.map((r: any) => (
                    <div key={r.id} className="flex items-center justify-between rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800">
                      <span className="text-sm font-medium">{r.requester?.name}</span>
                      <Badge status={r.status}>{r.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <span className="block text-4xl font-bold text-primary-600">{service.timeValue}</span>
            <span className="text-sm text-zinc-500">Time Credits</span>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
                {service.provider?.name?.[0]}
              </div>
              <div>
                <p className="font-medium">{service.provider?.name}</p>
                {service.provider?.bio && (
                  <p className="text-xs text-zinc-500">{service.provider.bio}</p>
                )}
              </div>
            </div>
          </div>

          {isOwner && (
            <Button variant="danger" onClick={handleDelete} className="w-full">
              Delete Service
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
