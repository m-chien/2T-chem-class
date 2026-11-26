import crypto from "crypto";

interface BunnyLessonVideoInput {
  bunnyLibraryId?: string | null;
  bunnyVideoId?: string | null;
  videoEmbedUrl?: string | null;
}

/**
 * Sinh URL nhúng iframe Bunny Stream (hỗ trợ SHA-256 Token Authentication chống lấy link).
 */
export function buildBunnyEmbedUrl(lesson: BunnyLessonVideoInput): string | null {
  if (lesson.videoEmbedUrl && lesson.videoEmbedUrl.trim().length > 0) {
    return lesson.videoEmbedUrl.trim();
  }

  const videoId = lesson.bunnyVideoId?.trim();
  const libraryId =
    lesson.bunnyLibraryId?.trim() || process.env.BUNNY_LIBRARY_ID?.trim();

  if (!videoId || !libraryId) {
    return null;
  }

  const tokenAuthKey = process.env.BUNNY_TOKEN_AUTH_KEY?.trim();
  const baseUrl = `https://iframe.mediadelivery.net/embed/${encodeURIComponent(libraryId)}/${encodeURIComponent(videoId)}`;

  if (!tokenAuthKey) {
    return `${baseUrl}?autoplay=false&preload=true&responsive=true`;
  }

  const expiresHours = Number(process.env.BUNNY_EMBED_EXPIRES_HOURS || 4);
  const expires = Math.floor(Date.now() / 1000) + expiresHours * 3600;
  // Bunny Stream Embed Token formula: SHA256_HEX(token_security_key + video_id + expiration)
  const token = crypto
    .createHash("sha256")
    .update(`${tokenAuthKey}${videoId}${expires}`)
    .digest("hex");

  return `${baseUrl}?token=${token}&expires=${expires}&autoplay=false&preload=true&responsive=true`;
}
