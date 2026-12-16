const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanText(value: string): string {
  return value.normalize("NFC").replace(CONTROL_CHARACTERS, "").trim();
}

export function cleanMultilineText(value: string): string {
  return value.normalize("NFC").replace(CONTROL_CHARACTERS, "").replace(/\r\n?/g, "\n").trim();
}

export function assertMaxLength(value: string, label: string, maximum: number): string {
  if (value.length > maximum) {
    throw new Error(label + " must be " + maximum + " characters or fewer.");
  }
  return value;
}

export function cleanUrl(
  value: string,
  options: { allowRelative?: boolean; httpsOnly?: boolean } = {},
): string {
  const input = cleanText(value);
  if (!input) return "";

  if (options.allowRelative && input.startsWith("/") && !input.startsWith("//")) {
    if (/[\\\s]/.test(input)) throw new Error("Enter a valid website link.");
    return input;
  }

  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    throw new Error("Enter a complete website link beginning with https://.");
  }

  if (
    (options.httpsOnly ? parsed.protocol !== "https:" : !["https:", "http:"].includes(parsed.protocol)) ||
    parsed.username ||
    parsed.password
  ) {
    throw new Error("Use a secure https:// link without embedded login details.");
  }

  return parsed.toString();
}


/**
 * Removes visible Markdown control characters from text-only presentation while
 * keeping the author's words, links, hashtags, and list structure readable.
 */
export function cleanDisplayText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/^([ \t]{0,3})#{1,6}[ \t]+/gm, "$1")
    .replace(/^([ \t]*)[*+-][ \t]+/gm, "$1• ")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/(^|[\\s(])\*([^*\\n]+)\*(?=$|[\\s).,!?:;])/g, "$1$2")
    .replace(/(^|[\\s(])_([^_\\n]+)_(?=$|[\\s).,!?:;])/g, "$1$2")
    .replace(/`([^`\\n]+)`/g, "$1")
    .replace(/^[ \t]*[#*]{1,6}[ \t]*$/gm, "")
    .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, "\n\n")
    .trim();
}
