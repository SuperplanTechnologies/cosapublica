export interface SendEmailInput {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}

/**
 * Sends transactional emails via Brevo REST API v3 (Free tier: 300 emails/day).
 * Falls back cleanly to a dry-run status when BREVO_API_KEY is not yet configured.
 */
export async function sendBrevoEmail(input: SendEmailInput): Promise<{
  sent: boolean;
  mode: "brevo" | "preview";
  messageId?: string;
  error?: string;
}> {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || "hola@cosapublica.app";
  const senderName = process.env.BREVO_SENDER_NAME || "Cosa Pública OS";

  if (!apiKey) {
    return {
      sent: false,
      mode: "preview",
      error: "BREVO_API_KEY no configurada todavía (modo vista previa activo).",
    };
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: input.toEmail, name: input.toName || input.toEmail }],
        subject: input.subject,
        htmlContent: input.htmlContent,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { sent: false, mode: "brevo", error: `Brevo ${res.status}: ${text}` };
    }

    const data = (await res.json()) as { messageId?: string };
    return { sent: true, mode: "brevo", messageId: data.messageId };
  } catch (err) {
    return {
      sent: false,
      mode: "brevo",
      error: err instanceof Error ? err.message : "Error de red con Brevo",
    };
  }
}
