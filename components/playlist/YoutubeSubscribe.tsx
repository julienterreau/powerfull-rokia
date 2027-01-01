import { cn } from "@/lib/utils";
import { PlayIcon } from "../ui/icons";

/**
 * « S'abonner à la chaîne »: a plain link in the site's style (no YouTube logo or colours),
 * opening the channel's subscribe prompt in a new tab.
 */
export function YoutubeSubscribe({ url, className, onClick }: { url: string; className?: string; onClick?: () => void }) {
  return (
    <a
      className={cn("btn bg pl-yt transition duration-200 hover:-translate-y-0.5 hover:bg-[#c6a15c] motion-reduce:transition-none motion-reduce:hover:translate-y-0", className)}
      href={url}
      target="_blank"
      rel="noopener"
      onClick={onClick}
    >
      <PlayIcon size={16} />
      S&apos;abonner à la chaîne
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  );
}
