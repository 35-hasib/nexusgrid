"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import { Field, Input, Textarea, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

const categories = ["Tutoring", "Repair", "Design", "Cooking", "Cleaning", "Tech", "Gardening", "Other"];

export default function NewServicePage() {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState({ title: "", description: "", category: "Tutoring", timeValue: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const service = await api.post("/services", form);
      success("Service created!");
      router.push(`/services/${service.id}`);
    } catch (err: any) {
      toastError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Offer a Service" subtitle="Share your skills with the community" />

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Title">
            <Input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Python Tutoring for Beginners"
              required
            />
          </Field>

          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what you offer..."
              rows={4}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Category">
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </Field>

            <Field label="Time Value (hours)">
              <Input
                type="number"
                min="1"
                value={form.timeValue}
                onChange={(e) => setForm({ ...form, timeValue: e.target.value })}
                placeholder="e.g. 2"
                required
              />
            </Field>
          </div>

          <Button type="submit" loading={loading} className="mt-2">
            Create Service
          </Button>
        </form>
      </div>
    </div>
  );
}
