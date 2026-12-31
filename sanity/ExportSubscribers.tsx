"use client";

import { useState } from "react";
import { useClient } from "sanity";

/**
 * « Exporter les inscrits » pane. Calls /api/abonnes/export with the signed-in user's own
 * Sanity session token; the server checks that this user is a member of the project.
 * No secret is stored in the Studio, whose code is public.
 */
export function ExportSubscribers() {
  const client = useClient({ apiVersion: "2026-10-22" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function download() {
    setState("loading");
    setMessage("");
    const token = client.config().token;
    if (!token) {
      setState("error");
      setMessage("Votre session n'a pas pu être lue. Déconnectez-vous du Studio puis reconnectez-vous, et réessayez.");
      return;
    }
    try {
      const response = await fetch("/api/abonnes/export", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (!response.ok) {
        setState("error");
        setMessage(response.status === 401 ? "Accès refusé : votre compte n'est pas membre de ce projet Sanity." : "L'export n'a pas abouti. Réessayez dans un instant.");
        return;
      }
      const blob = await response.blob();
      const name = response.headers.get("Content-Disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "inscrits-playlist.csv";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setState("done");
      setMessage(`Fichier « ${name} » téléchargé.`);
    } catch {
      setState("error");
      setMessage("La connexion a échoué. Vérifiez votre réseau et réessayez.");
    }
  }

  return (
    <div style={{ padding: 28, maxWidth: 560, fontFamily: "inherit", lineHeight: 1.55 }}>
      <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>Exporter les inscrits</h2>
      <p style={{ margin: "0 0 20px", opacity: 0.8, fontSize: 14 }}>
        Télécharge un fichier CSV (prénom, e-mail, statut, dates d&apos;inscription et de confirmation, consentement), lisible dans Excel ou Google Sheets.
      </p>
      <button
        type="button"
        onClick={download}
        disabled={state === "loading"}
        style={{ border: 0, borderRadius: 999, padding: "12px 22px", background: "#0f3d33", color: "#fff", fontWeight: 600, fontSize: 14, cursor: state === "loading" ? "wait" : "pointer" }}
      >
        {state === "loading" ? "Préparation…" : "Télécharger le CSV"}
      </button>
      {message ? (
        <p role={state === "error" ? "alert" : "status"} style={{ marginTop: 16, fontSize: 14, color: state === "error" ? "#b3261e" : "inherit" }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
