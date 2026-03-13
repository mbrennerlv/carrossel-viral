/**
 * Logger estruturado — compatível com Railway/Render log streaming
 * Formato JSON para facilitar parsing em ferramentas de observabilidade
 */

function entry(level, ...args) {
  const message = args
    .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
    .join(" ");

  const line = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    service: "gamefik-social-engine",
  };

  // Railway e Render capturam stdout/stderr automaticamente
  if (level === "error") {
    process.stderr.write(JSON.stringify(line) + "\n");
  } else {
    process.stdout.write(JSON.stringify(line) + "\n");
  }
}

export const log = {
  info:  (...args) => entry("info",  ...args),
  warn:  (...args) => entry("warn",  ...args),
  error: (...args) => entry("error", ...args),
  debug: (...args) => {
    if (process.env.DEBUG === "true") entry("debug", ...args);
  },
};
