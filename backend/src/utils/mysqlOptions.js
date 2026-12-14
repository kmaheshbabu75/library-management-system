const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

export function buildMysqlOptions(databaseUrl) {
  const options = { uri: databaseUrl };
  const parsed = new URL(databaseUrl);
  const isLocal = LOCAL_HOSTS.has(parsed.hostname.toLowerCase());
  const hasExplicitSetting =
    parsed.searchParams.has('allowPublicKeyRetrieval') ||
    parsed.searchParams.has('ssl') ||
    parsed.searchParams.has('ssl-mode');

  // Local MySQL 8 defaults to caching_sha2_password without TLS, which requires
  // public key retrieval for mysql2 unless TLS or an explicit flag is configured.
  if (isLocal && !hasExplicitSetting) {
    options.allowPublicKeyRetrieval = true;
  }

  return options;
}
