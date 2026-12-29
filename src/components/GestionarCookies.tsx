"use client";

type GoogleFC = { callbackQueue?: unknown[]; showRevocationMessage?: () => void };

/**
 * Reabre el mensaje de consentimiento de Google para cambiar o retirar el
 * consentimiento. Si el CMP aún no está (mensaje sin publicar o bloqueador),
 * lleva a la política de cookies, que explica cómo hacerlo desde el navegador.
 */
export function GestionarCookies({ className = "underline underline-offset-2 hover:text-acento" }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const w = window as unknown as { googlefc?: GoogleFC };
        const fc = w.googlefc;
        if (fc && typeof fc.showRevocationMessage === "function") {
          fc.callbackQueue = fc.callbackQueue || [];
          fc.callbackQueue.push(fc.showRevocationMessage);
        } else {
          window.location.href = "/politica-cookies#gestionar";
        }
      }}
    >
      Gestionar cookies
    </button>
  );
}
