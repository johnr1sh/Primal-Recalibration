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
