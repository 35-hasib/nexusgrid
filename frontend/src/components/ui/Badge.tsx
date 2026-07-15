import { classNames } from "@/lib/format";

type Tone = "green" | "red" | "yellow" | "blue" | "zinc";

const tones: Record<Tone, string> = {
  green: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400",
  red: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",
  yellow: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  blue: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  zinc: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const statusTones: Record<string, Tone> = {
  active: "green",
  completed: "green",
  accepted: "green",
  pending: "yellow",
  rejected: "red",
  cancelled: "red",
  inactive: "zinc",
  draft: "zinc",
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: Tone;
  status?: string;
}

export default function Badge({ children, tone, status }: BadgeProps) {
  const t = tone || (status ? statusTones[status] || "zinc" : "zinc");
  return (
    <span className={classNames("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tones[t])}>
      {children}
    </span>
  );
}
