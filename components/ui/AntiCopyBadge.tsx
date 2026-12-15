export function AntiCopyBadge() {
  return (
    <div className="inline-flex max-w-full items-center gap-3 rounded-3xl sm:rounded-full border border-[#b8914a]/40 bg-[#0f3d33] px-4 py-2 text-xs text-[#f6f1e7] shadow-sm">
      <svg className="h-4 w-4 shrink-0 text-[#e9d3a3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
      <span>
        <strong>Design &amp; Code Certifiés</strong> · © Powerfull Rokia (Julien Terrau) · Reproduction interdite
      </span>
    </div>
  );
}
