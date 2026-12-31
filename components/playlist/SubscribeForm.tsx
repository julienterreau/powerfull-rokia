"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { MailIcon } from "../ui/icons";
import { YoutubeSubscribe } from "./YoutubeSubscribe";

type Payload = { firstName: string; email: string; consent: boolean; company: string };
type FieldName = "firstName" | "email" | "consent";

const COOLDOWN_SECONDS = 60;

export function SubscribeForm({ consentLabel, subscribeUrl }: { consentLabel: string; subscribeUrl: string }) {
  const [payload, setPayload] = useState<Payload | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<{ field: FieldName; message: string } | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function send(data: Payload, again = false) {
    setPending(true);
    setError("");
    setFieldError(null);
    try {
      const response = await fetch("/api/abonnes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = (await response.json().catch(() => null)) as { error?: string; field?: string } | null;
      if (response.ok) {
        setSent(true);
        setResent(again);
        setCooldown(COOLDOWN_SECONDS);
        return;
      }
      const field = body?.field;
      if (response.status === 400 && (field === "firstName" || field === "email" || field === "consent")) {
        setSent(false);
        setFieldError({ field, message: body?.error || "Ce champ est à vérifier." });
        return;
      }
      setError(body?.error || "L'envoi n'a pas abouti. Réessayez dans quelques minutes.");
    } catch {
      setError("La connexion a échoué. Vérifiez votre réseau et réessayez.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: Payload = {
      firstName: String(form.get("firstName") || ""),
      email: String(form.get("email") || ""),
      consent: form.get("consent") === "on",
      company: String(form.get("company") || ""),
    };
    setPayload(data);
    void send(data);
  }

  const errorFor = (field: FieldName) => (fieldError?.field === field ? fieldError.message : "");
  const describe = (field: FieldName) => (fieldError?.field === field ? `pl-err-${field}` : undefined);

  if (sent && payload) {
    return (
      <div className="frm pl-form pl-sent">
        <span className="pl-mail-ic" aria-hidden>
          <MailIcon />
        </span>
        <h2>Vérifiez votre boîte mail</h2>
        <p role="status" aria-live="polite">
          Vérifiez votre boîte mail pour débloquer la playlist : un lien vient d&apos;être envoyé à <b>{payload.email}</b>. Pensez à regarder dans les courriers indésirables.
          {resent ? " L'e-mail a été renvoyé." : ""}
        </p>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="pl-sent-actions">
          <button className="btn bo" type="button" onClick={() => void send(payload, true)} disabled={pending || cooldown > 0}>
            {pending ? "Envoi…" : cooldown > 0 ? `Renvoyer l'e-mail (${cooldown} s)` : "Renvoyer l'e-mail"}
          </button>
          <button className="pl-textbtn" type="button" onClick={() => setSent(false)}>
            Modifier mon adresse
          </button>
        </div>
        <div className="pl-bonus">
          <p>En attendant, rejoignez la chaîne pour ne manquer aucune vidéo.</p>
          <YoutubeSubscribe url={subscribeUrl} />
        </div>
      </div>
    );
  }

  return (
    <form className="frm pl-form" onSubmit={onSubmit} aria-labelledby="pl-form-title">
      <h2 id="pl-form-title">Débloquer la playlist</h2>
      <p className="pl-form-lead">Recevez votre lien d&apos;accès par e-mail. C&apos;est gratuit.</p>
      <label className="hp">
        Société
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="row2">
        <div>
          <label htmlFor="pl-firstName">Prénom</label>
          <input id="pl-firstName" name="firstName" required maxLength={60} autoComplete="given-name" defaultValue={payload?.firstName} aria-invalid={Boolean(errorFor("firstName"))} aria-describedby={describe("firstName")} />
          {errorFor("firstName") ? (
            <p className="form-error" id="pl-err-firstName">
              {errorFor("firstName")}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="pl-email">E-mail</label>
          <input id="pl-email" name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" defaultValue={payload?.email} aria-invalid={Boolean(errorFor("email"))} aria-describedby={describe("email")} />
          {errorFor("email") ? (
            <p className="form-error" id="pl-err-email">
              {errorFor("email")}
            </p>
          ) : null}
        </div>
      </div>
      <label className="ok">
        <input type="checkbox" name="consent" required defaultChecked={payload?.consent} aria-invalid={Boolean(errorFor("consent"))} aria-describedby={describe("consent")} />
        <span>{consentLabel}</span>
      </label>
      {errorFor("consent") ? (
        <p className="form-error" id="pl-err-consent">
          {errorFor("consent")}
        </p>
      ) : null}
      <p className="pl-privacy">
        Votre prénom et votre e-mail servent uniquement à vous envoyer le lien d&apos;accès et les annonces des nouvelles vidéos. Ils ne sont jamais revendus. Voir la{" "}
        <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn bp" type="submit" disabled={pending}>
        {pending ? "Envoi…" : "Recevoir le lien d'accès"}
      </button>
    </form>
  );
}
