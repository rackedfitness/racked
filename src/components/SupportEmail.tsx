import { SUPPORT_EMAIL } from "@/lib/support";

export function SupportEmail({ className = "underline" }: { className?: string }) {
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className={className}>
      {SUPPORT_EMAIL}
    </a>
  );
}
