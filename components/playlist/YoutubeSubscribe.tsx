import { Button } from "../ui/Button";

/** « S'abonner à la chaîne YouTube »: a bonus, never a condition of access. Opens in a new tab. */
export function YoutubeSubscribe({ url, className }: { url: string; className?: string }) {
  return <Button label="S'abonner à la chaîne YouTube" url={url} variant="gold" className={className ? `pl-yt ${className}` : "pl-yt"} />;
}
