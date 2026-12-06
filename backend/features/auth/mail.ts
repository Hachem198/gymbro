import { sendMail } from "../../utils/mail";

export async function sendPasswordResetEmail(
  email: string,
  code: string,
  ttlMinutes: number,
): Promise<void> {
  await sendMail({
    to: email,
    subject: "Code de réinitialisation Gymbro",
    text: [
      "Vous avez demandé à réinitialiser votre mot de passe.",
      "",
      `Code : ${code}`,
      "",
      `Il expire dans ${ttlMinutes} minutes.`,
      "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.",
    ].join("\n"),
  });
}
