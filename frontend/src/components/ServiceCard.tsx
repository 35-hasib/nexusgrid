import Link from "next/link";
import { MapPin } from "lucide-react";

interface Props {
  service: {
    id: string;
    title: string;
    description: string;
    category: string;
    timeValue: number;
    provider: { id: string; name: string; avatar: string | null; location: string | null };
  };
}

const categoryColors: Record<string, string> = {
  tutoring: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  repair: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  design: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
  cooking: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  cleaning: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300",
  tech: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  gardening: "bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300",
  other: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function ServiceCard({ service }: Props) {
  const color = categoryColors[service.category.toLowerCase()] || categoryColors.other;

  return (
    <Link
      href={`/services/${service.id}`}
      className="group flex flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-primary-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-primary-700"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>
          {service.category}
        </span>
        <span className="text-lg font-bold text-primary-600">{service.timeValue}h</span>
      </div>
      <h3 className="mb-2 text-base font-semibold group-hover:text-primary-600">{service.title}</h3>
      <p className="mb-4 line-clamp-2 flex-1 text-sm text-zinc-500">{service.description}</p>
      <div className="flex items-center gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
          {service.provider?.name?.[0]}
        </div>
        <span className="text-sm font-medium">{service.provider?.name}</span>
        {service.provider?.location && (
          <span className="ml-auto flex items-center gap-1 text-xs text-zinc-400">
            <MapPin className="h-3 w-3" />
            {service.provider.location}
          </span>
        )}
      </div>
    </Link>
  );
}
