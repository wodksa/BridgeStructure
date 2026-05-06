type SectionTitleProps = {
  eyebrow: string;
  title: string;
  description?: string;
  tone?: "light" | "dark";
};

export default function SectionTitle({
  eyebrow,
  title,
  description,
  tone = "dark",
}: SectionTitleProps) {
  const isLight = tone === "light";

  return (
    <div className="max-w-3xl">
      <p
        className={[
          "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.18em]",
          isLight
            ? "border-bronze-300/28 bg-bronze-300/10 text-bronze-300"
            : "border-jade-500/20 bg-jade-500/10 text-jade-500",
        ].join(" ")}
      >
        {eyebrow}
      </p>
      <h2
        className={[
          "arch-line mt-4 text-3xl font-semibold leading-tight md:text-4xl",
          isLight ? "text-rice-100" : "text-ink-950",
        ].join(" ")}
      >
        {title}
      </h2>
      {description ? (
        <p className={isLight ? "mt-6 leading-8 text-slate-300" : "mt-6 leading-8 text-slate-600"}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
