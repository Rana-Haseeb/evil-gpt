import { registerOTel } from "@vercel/otel";

export function register() {
  registerOTel({
    serviceName: "evil-gpt",
    instrumentations: [
      {
        name: "ai-instrumentation",
        include: [/^\/api\/chat/],
      },
    ],
  });
}
