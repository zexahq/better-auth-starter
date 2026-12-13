import { Resend } from "resend";
import { sendViaSequenzy } from "./sequenzy";

export const sendEmail = async (payload: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) => {
  try {
    const from =
      process.env.EMAIL_FROM || "Zexa Technologies <no-reply@zexa.app>";

    if (
      process.env.EMAIL_PROVIDER === "sequenzy" ||
      (!process.env.RESEND_API_KEY && Boolean(process.env.SEQUENZY_API_KEY))
    ) {
      const apiKey = process.env.SEQUENZY_API_KEY;
      if (!apiKey) {
        throw new Error(
          "SEQUENZY_API_KEY is required when EMAIL_PROVIDER=sequenzy",
        );
      }
      return await sendViaSequenzy({
        apiKey,
        from,
        ...payload,
      });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const response = await resend.emails.send({
      from,
      ...payload,
    });

    console.log("Email sent successfully:", response);

    if (response?.data) return true;
    return false;
  } catch (error: any) {
    console.error("Error sending email:", error);
    return false;
  }
};
