// Shared patterns for removing links from text before it goes to, or comes back from, an AI model.

/** Links with a scheme, "www.", or a bare domain on a common TLD (linkedin.com/in/x, wa.me/91…, calendly.com/x). */
export const URL_RE = /\b(?:https?:\/\/\S+|www\.\S+|(?:[a-z0-9-]+\.)+(?:com|in|io|me|co|ai|org|net|app|dev|link|ly|xyz|biz|info|so|gg)\b(?:\/\S*)?)/gi;
