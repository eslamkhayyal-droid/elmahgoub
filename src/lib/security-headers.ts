export function securityHeaders(nonce: string, production: boolean) {
  const script = production ? `'self' 'nonce-${nonce}'` : `'self' 'unsafe-inline'`;
  const ancestors = production ? "'self'" : "'self' https://lovable.dev https://*.lovable.dev https://*.lovable.app";
  return {
    "Content-Security-Policy": [
      "default-src 'self'", `script-src ${script}`, "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:", "img-src 'self' https: data: blob:",
      "connect-src 'self' https://*.supabase.co https://*.supabase.net https://*.lovable.app https://*.lovable.dev" + (production ? "" : " ws: wss:"),
      `frame-ancestors ${ancestors}`, "frame-src 'self' https://*.lovable.dev https://*.lovable.app",
      "object-src 'none'", "base-uri 'self'", "form-action 'self'", ...(production ? ["upgrade-insecure-requests"] : []),
    ].join("; "),
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...(production ? { "X-Frame-Options": "SAMEORIGIN" } : {}),
  };
}