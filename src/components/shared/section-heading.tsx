import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  title,
  description,
  className,
}: {
  id?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 id={id} className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-base leading-relaxed text-slate-600">{description}</p>
      )}
    </div>
  );
}
