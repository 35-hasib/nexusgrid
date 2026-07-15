"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { useDebounce } from "@/lib/hooks";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import { Plus } from "lucide-react";
import ServiceCard from "@/components/ServiceCard";

const categories = ["All", "Tutoring", "Repair", "Design", "Cooking", "Cleaning", "Tech", "Gardening", "Other"];

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (category !== "All") params.category = category;
    if (debouncedSearch) params.search = debouncedSearch;
    api
      .get("/services" + (Object.keys(params).length ? "?" + new URLSearchParams(params).toString() : ""))
      .then(setServices)
      .finally(() => setLoading(false));
  }, [category, debouncedSearch]);

  return (
    <div>
      <PageHeader
        title="Browse Services"
        subtitle="Find and request services from your community"
        action={
          <Link href="/services/new">
            <Button>
              <Plus className="h-4 w-4" />
              Offer Service
            </Button>
          </Link>
        }
      />

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 w-full max-w-md rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-zinc-700 dark:bg-zinc-800"
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                category === c
                  ? "bg-primary-600 text-white"
                  : "border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
        </div>
      ) : services.length === 0 ? (
        <p className="py-12 text-center text-sm text-zinc-500">No services found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      )}
    </div>
  );
}
