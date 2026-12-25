import { cn } from "@/lib/utils";

export const DONATE_URL = "https://buy.stripe.com/8wM16r0rc7sD1IA146";

function Heart() {
  return (
    <svg className="don-heart" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#e5383b"
        d="M12 21s-7.5-4.6-10-9.2C.3 8.6 2 4.5 5.9 4.1 8.2 3.9 10.2 5 12 7.2 13.8 5 15.8 3.9 18.1 4.1 22 4.5 23.7 8.6 22 11.8 19.5 16.4 12 21 12 21z"
      />
    </svg>
  );
}

/** Stripe donation link, styled like the « Faire un don » badge: green, gold rim, red heart. */
export function DonateButton({ className, full = false }: { className?: string; full?: boolean }) {
  return (
    <a className={cn("don", full && "don-full", className)} href={DONATE_URL} target="_blank" rel="noopener noreferrer">
      <Heart />
      <span className="don-long">Faire un don</span>
      <span className="don-short" aria-hidden="true">
        Don
      </span>
    </a>
  );
}
