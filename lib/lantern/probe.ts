const PROBE_PATHS: { path: string; prefix?: boolean }[] = [
  { path: "/.env" },
  { path: "/.env.local" },
  { path: "/.env.production" },
  { path: "/.git", prefix: true },
  { path: "/.aws", prefix: true },
  { path: "/wp-admin", prefix: true },
  { path: "/wp-login.php" },
  { path: "/xmlrpc.php" },
  { path: "/phpmyadmin", prefix: true },
  { path: "/actuator", prefix: true },
  { path: "/server-status" },
  { path: "/vendor/phpunit", prefix: true },
  { path: "/config.php" },
  { path: "/backup", prefix: true },
];

const PAYLOAD_RE =
  /(\bunion\b.+\bselect\b|\bor\b\s+1=1|<script|javascript:|\.\.\/|%2e%2e|;\s*(drop|delete|insert)\b|\/etc\/passwd|\$\{jndi:)/i;

export const PROBE_REWRITES: { source: string; destination: string }[] = [
  { source: "/.env", destination: "/api/lantern/probe?path=/.env" },
  { source: "/.env.local", destination: "/api/lantern/probe?path=/.env.local" },
  { source: "/.env.production", destination: "/api/lantern/probe?path=/.env.production" },
  { source: "/.git/:path*", destination: "/api/lantern/probe?path=/.git" },
  { source: "/.aws/:path*", destination: "/api/lantern/probe?path=/.aws" },
  { source: "/wp-admin", destination: "/api/lantern/probe?path=/wp-admin" },
  { source: "/wp-admin/:path*", destination: "/api/lantern/probe?path=/wp-admin" },
  { source: "/wp-login.php", destination: "/api/lantern/probe?path=/wp-login.php" },
  { source: "/xmlrpc.php", destination: "/api/lantern/probe?path=/xmlrpc.php" },
  { source: "/phpmyadmin", destination: "/api/lantern/probe?path=/phpmyadmin" },
  { source: "/phpmyadmin/:path*", destination: "/api/lantern/probe?path=/phpmyadmin" },
  { source: "/actuator/:path*", destination: "/api/lantern/probe?path=/actuator" },
  { source: "/server-status", destination: "/api/lantern/probe?path=/server-status" },
  { source: "/vendor/phpunit/:path*", destination: "/api/lantern/probe?path=/vendor/phpunit" },
  { source: "/config.php", destination: "/api/lantern/probe?path=/config.php" },
  { source: "/backup/:path*", destination: "/api/lantern/probe?path=/backup" },
];

export function isProbePath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  return PROBE_PATHS.some((entry) =>
    entry.prefix ? path === entry.path || path.startsWith(`${entry.path}/`) : path === entry.path,
  );
}

export function looksLikePayload(value: string): boolean {
  return PAYLOAD_RE.test(value);
}

export function probeKind(pathname: string, search: string): "probe" | "payload" | null {
  if (looksLikePayload(`${pathname}${search}`)) return "payload";
  if (isProbePath(pathname)) return "probe";
  return null;
}
