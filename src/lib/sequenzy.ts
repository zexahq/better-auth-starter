const SEQUENZY_SEND_URL = "https://api.sequenzy.com/api/v1/transactional/send";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendViaSequenzy(params: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<boolean> {
  const body = params.html ?? `<pre>${escapeHtml(params.text)}</pre>`;
  const response = await fetch(SEQUENZY_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: params.to,
      subject: params.subject,
      body,
    }),
  });

  const data = (await response.json().catch(() => null)) as {
    success?: boolean;
    error?: string;
  } | null;

  if (!response.ok || data?.success === false) {
    const detail = data?.error || response.statusText || "Unknown error";
    throw new Error(`Sequenzy send failed (${response.status}): ${detail}`);
  }

  return true;
}
