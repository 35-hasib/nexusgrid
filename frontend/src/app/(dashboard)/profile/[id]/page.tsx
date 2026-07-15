"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import api from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import ServiceCard from "@/components/ServiceCard";
import Badge from "@/components/ui/Badge";
import { MapPin, Star } from "lucide-react";

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, refresh } = useAuth();
  const { success, error: toastError } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "", location: "" });

  const isOwn = currentUser?.id === id;

  useEffect(() => {
    Promise.all([
      api.get(`/users/${id}`),
      api.get(`/reviews/user/${id}`),
    ])
      .then(([p, r]) => {
        setProfile(p);
        setReviews(r);
        setForm({ name: p.name, bio: p.bio || "", location: p.location || "" });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    try {
      const updated = await api.put("/users", form);
      setProfile((prev: any) => ({ ...prev, ...updated }));
      await refresh();
      setEditing(false);
      success("Profile updated!");
    } catch (err: any) {
      toastError(err.message);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" /></div>;
  }

  if (!profile) {
    return <p className="py-20 text-center text-sm text-zinc-500">Profile not found.</p>;
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "N/A";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-5">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-600 text-3xl font-bold text-white">
          {profile.name?.[0]}
        </div>
        <div className="flex-1">
          {editing ? (
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-2xl font-bold focus:border-primary-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
            />
          ) : (
            <h1 className="text-2xl font-bold">{profile.name}</h1>
          )}
          <p className="flex items-center gap-1 text-sm text-zinc-500">
            <MapPin className="h-4 w-4" />
            {editing ? (
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Location"
                className="rounded border border-zinc-300 px-2 py-1 text-sm focus:border-primary-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
              />
            ) : (
              profile.location || "No location set"
            )}
          </p>
        </div>
        {isOwn && (
          editing ? (
            <div className="flex gap-2">
              <button onClick={handleSave} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">Save</button>
              <button onClick={() => setEditing(false)} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50">Cancel</button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50">
              Edit Profile
            </button>
          )
        )}
      </div>

      {editing && (
        <div className="mb-6">
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Bio</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
            rows={3}
          />
        </div>
      )}

      {!editing && profile.bio && (
        <p className="mb-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{profile.bio}</p>
      )}

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Credits", value: profile.timeCredits },
          { label: "Rating", value: avgRating },
          { label: "Reviews", value: reviews.length },
          { label: "Services", value: profile.services?.length || 0 },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-zinc-200 bg-white p-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-2xl font-bold text-primary-600">{s.value}</p>
            <p className="text-xs text-zinc-500">{s.label}</p>
          </div>
        ))}
      </div>

      {profile.services?.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">Services Offered</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.services.map((s: any) => (
              <ServiceCard
                key={s.id}
                service={{ ...s, provider: { id: profile.id, name: profile.name, avatar: profile.avatar, location: profile.location } }}
              />
            ))}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">Reviews</h2>
          <div className="space-y-3">
            {reviews.map((r: any) => (
              <div key={r.id} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">{r.reviewer?.name}</span>
                  <span className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className={`h-4 w-4 ${i <= r.rating ? "fill-current" : ""}`} />
                    ))}
                  </span>
                </div>
                {r.comment && <p className="text-sm text-zinc-600 dark:text-zinc-400">{r.comment}</p>}
                <p className="mt-2 text-xs text-zinc-400">{r.serviceRequest?.service?.title}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
