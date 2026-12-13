import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { sendViaSequenzy } from "./sequenzy";

describe("sendViaSequenzy", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("posts escaped plain text payload to Sequenzy API", async () => {
    let url = "";
    let init: RequestInit | undefined;
    globalThis.fetch = (async (input: string | URL | Request, opts?: RequestInit) => {
      url = String(input);
      init = opts;
      return new Response(JSON.stringify({ success: true, emailSendId: "send_1" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const ok = await sendViaSequenzy({
      apiKey: "seq_live_test",
      from: "App <noreply@example.com>",
      to: "user@example.com",
      subject: "Verify",
      text: "Click <here>",
    });

    assert.equal(ok, true);
    assert.equal(url, "https://api.sequenzy.com/api/v1/transactional/send");
    assert.equal(JSON.parse(String(init?.body)).body, "<pre>Click &lt;here&gt;</pre>");
  });

  it("throws on API failure without leaking key", async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ success: false, error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;

    await assert.rejects(
      () =>
        sendViaSequenzy({
          apiKey: "seq_live_secret_value",
          from: "noreply@example.com",
          to: "user@example.com",
          subject: "Verify",
          text: "Hi",
        }),
      (err: Error) => {
        assert.match(err.message, /401/);
        assert.ok(!err.message.includes("seq_live_secret_value"));
        return true;
      },
    );
  });
});
