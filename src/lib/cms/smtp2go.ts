type Result =
  | { state: "accepted"; id: string; status: number }
  | { state: "retry" | "unknown"; status: number | null };

export type Envelope = {
  from: string;
  subject: string;
  text: string;
  html: string;
};

// One envelope per recipient. A timeout can mean the message was already
// accepted. Never replay one without reconciling the provider activity first.
export async function sendEmail(
  key: string,
  recipient: string,
  mail: Envelope,
): Promise<Result> {
  let status: number | null = null;
  try {
    const response = await fetch("https://api.smtp2go.com/v3/email/send", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(7500),
      headers: { "Content-Type": "application/json", "X-Smtp2go-Api-Key": key },
      body: JSON.stringify({
        sender: mail.from,
        to: [recipient],
        subject: mail.subject,
        text_body: mail.text,
        html_body: mail.html,
      }),
    });
    status = response.status;
    if ([400, 401, 403, 422, 429].includes(status))
      return { state: "retry", status };
    if (response.ok) {
      const { data } = await response.json();
      if (
        data?.succeeded === 1 &&
        data.failed === 0 &&
        Array.isArray(data.failures) &&
        !data.failures.length &&
        typeof data.email_id === "string" &&
        data.email_id
      )
        return { state: "accepted", id: data.email_id, status };
      if (data?.succeeded === 0 && data.failed === 1)
        return { state: "retry", status };
    }
  } catch {
    /* Ambiguous transport or parsing failure. */
  }
  return { state: "unknown", status };
}
