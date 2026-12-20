export function logFrontendError(source, message, details = "") {
  console.error(`[FRONTEND ERROR] [${source}] ${message}`, details || "");

  if (import.meta.env.DEV && typeof window !== "undefined") {
    const payload = JSON.stringify({
      source,
      message: String(message || "Unknown error"),
      details: details ? String(details) : "",
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/__client-error",
          new Blob([payload], { type: "application/json" })
        );
      } else {
        fetch("/__client-error", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Ignore logger transport failures
    }
  }
}
