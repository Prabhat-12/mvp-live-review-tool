const KNOWN_BLOCKED_EMBED_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "facebook.com",
  "www.facebook.com",
  "twitter.com",
  "www.twitter.com",
  "x.com",
  "www.x.com",
  "youtube.com",
  "www.youtube.com",
  "linkedin.com",
  "www.linkedin.com",
  "instagram.com",
  "www.instagram.com",
  "anthropic.com",
  "www.anthropic.com",
  "claude.ai",
  "www.claude.ai",
  "openai.com",
  "www.openai.com",
  "chatgpt.com",
  "www.chatgpt.com",
  "github.com",
  "www.github.com",
  "notion.so",
  "www.notion.so",
  "figma.com",
  "www.figma.com",
]);

export function isLikelyBlockedEmbedHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  const bare = host.replace(/^www\./, "");
  return (
    KNOWN_BLOCKED_EMBED_HOSTS.has(host) ||
    KNOWN_BLOCKED_EMBED_HOSTS.has(bare) ||
    KNOWN_BLOCKED_EMBED_HOSTS.has(`www.${bare}`)
  );
}

export function isLikelyBlockedEmbedUrl(url: string): boolean {
  try {
    return isLikelyBlockedEmbedHost(new URL(url).hostname);
  } catch {
    return false;
  }
}
