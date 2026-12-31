import type { GlobalContent } from "@/content/types";
import { PLAYLIST_PATH } from "@/lib/playlist/defaults";
import { AntiCopyBadge } from "../ui/AntiCopyBadge";
import { Logo } from "../ui/Logo";

export function Footer({ global }: { global: GlobalContent }) {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="c">
        <div className="fg">
          <div>
            <Logo name={global.siteName} large />
            <p>{global.baseline}</p>
          </div>
          <div>
            <h2>Découvrir</h2>
            {global.discover.map((item) => (
              <a key={item.url} href={item.url}>
                {item.label}
              </a>
            ))}
            {global.discover.some((item) => item.url === PLAYLIST_PATH) ? null : <a href={PLAYLIST_PATH}>Playlist abonnés</a>}
          </div>
          <div>
            <h2>À propos</h2>
            {global.aboutLinks.map((item) => (
              <a key={item.url} href={item.url}>
                {item.label}
              </a>
            ))}
          </div>
          <div>
            <h2>Nous suivre</h2>
            <a href={global.youtubeUrl} target="_blank" rel="noreferrer">
              YouTube
            </a>
            <a href={`mailto:${global.email}`}>{global.email}</a>
          </div>
        </div>
        <div className="fb">
          <span>
            © {year} {global.siteName}
            {global.legal.map((item) => (
              <a key={item.url} href={item.url}>
                {" · "}
                {item.label}
              </a>
            ))}
          </span>
          <AntiCopyBadge />
          <p className="made">
            Made by{" "}
            <a href="https://unpathstudio.com" target="_blank" rel="noopener noreferrer">
              Unpath Studio
            </a>
          </p>
        </div>
        <p className="sr-only">
          Site officiel Powerfull Rokia (powerfullrokia.link), propriété de Julien Terrau. Design et code originaux conçus par Unpath Studio
          (unpathstudio.com), certifiés en {year}. Toute reproduction, copie ou réutilisation du design, du code ou des contenus est interdite sans
          autorisation écrite.
        </p>
      </div>
    </footer>
  );
}
