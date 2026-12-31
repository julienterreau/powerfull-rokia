import { Body, Button, Container, Head, Hr, Html, Img, Link, Preview, Section, Text } from "react-email";

export type ConfirmEmailProps = {
  siteUrl: string;
  firstName?: string;
  text: string;
  confirmUrl: string;
  unsubscribeUrl: string;
};

const colors = { emerald: "#0f3d33", sand: "#f6f1e7", line: "#e4dbc9", ink: "#1d2a26", text2: "#4e5c57", text3: "#83908b", gold: "#b8914a" };
const serif = "Fraunces, Georgia, 'Times New Roman', serif";
const sans = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Confirmation e-mail: unlocks the subscribers' playlist. Plain, in the site's colours. */
export function ConfirmEmail({ siteUrl, firstName, text, confirmUrl, unsubscribeUrl }: ConfirmEmailProps) {
  return (
    <Html lang="fr">
      <Head>
        {/* Only declares the font: React Email's <Font> would force it on every element. */}
        <style>{`@font-face { font-family: 'Fraunces'; font-style: normal; font-weight: 600; src: url(${siteUrl}/email/fraunces-600.woff2) format('woff2'); }`}</style>
      </Head>
      <Preview>Votre lien pour débloquer la playlist des abonnés</Preview>
      <Body style={{ margin: 0, padding: "32px 12px", backgroundColor: colors.sand, fontFamily: sans, color: colors.ink }}>
        <Container style={{ maxWidth: 560, margin: "0 auto" }}>
          <Section style={{ padding: "0 8px 20px" }}>
            {/* If the image is blocked, the alt text shows the name in Fraunces. */}
            <Img
              src={`${siteUrl}/email/logo.png`}
              width="224"
              height="38"
              alt="Powerfull Rokia"
              style={{ display: "block", border: 0, fontFamily: serif, fontSize: 22, fontWeight: 600, color: colors.emerald, lineHeight: "38px" }}
            />
          </Section>
          <Section style={{ backgroundColor: "#ffffff", border: `1px solid ${colors.line}`, borderRadius: 24, padding: "36px 32px" }}>
            <Text style={{ margin: 0, fontFamily: serif, fontSize: 26, lineHeight: "32px", fontWeight: 600, color: colors.emerald }}>
              {firstName ? `Bonjour ${firstName},` : "Bonjour,"}
            </Text>
            <Text style={{ margin: "16px 0 0", fontSize: 16, lineHeight: "26px", color: colors.text2, whiteSpace: "pre-line" }}>{text}</Text>
            <Section style={{ padding: "28px 0 8px" }}>
              <Button
                href={confirmUrl}
                style={{ backgroundColor: colors.emerald, color: "#ffffff", borderRadius: 999, padding: "15px 28px", fontSize: 15, fontWeight: 600, textDecoration: "none", display: "inline-block" }}
              >
                Débloquer la playlist
              </Button>
            </Section>
            <Text style={{ margin: "20px 0 0", fontSize: 13, lineHeight: "20px", color: colors.text3 }}>
              Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br />
              <Link href={confirmUrl} style={{ color: colors.emerald, wordBreak: "break-all" }}>
                {confirmUrl}
              </Link>
            </Text>
          </Section>
          <Hr style={{ borderColor: colors.line, margin: "28px 8px 16px" }} />
          <Text style={{ margin: "0 8px", fontSize: 12, lineHeight: "19px", color: colors.text3 }}>
            Vous recevez cet e-mail parce que vous avez demandé l&apos;accès à la playlist des abonnés sur{" "}
            <Link href={siteUrl} style={{ color: colors.text3 }}>
              powerfullrokia.link
            </Link>
            . Si ce n&apos;est pas vous, ignorez simplement ce message.
          </Text>
          <Text style={{ margin: "8px 8px 0", fontSize: 12, lineHeight: "19px", color: colors.text3 }}>
            <Link href={unsubscribeUrl} style={{ color: colors.gold, textDecoration: "underline" }}>
              Se désinscrire
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default ConfirmEmail;
