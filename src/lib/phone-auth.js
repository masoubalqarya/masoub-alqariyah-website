export const resendWaitSeconds = 30;

export function asciiDigits(value) {
  return value.replace(/[٠-٩۰-۹]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)),
  );
}

export function normalizePhone(value) {
  const input = asciiDigits(value).trim().replace(/[\s().-]/g, "");
  const international = input.startsWith("00") ? "+" + input.slice(2) : input;
  if (/^(?:0)?5\d{8}$/.test(international)) return "+966" + international.replace(/^0/, "");
  if (/^\+96605\d{8}$/.test(international)) return "+966" + international.slice(5);
  return /^\+[1-9]\d{7,14}$/.test(international) ? international : null;
}

export function phoneErrorKey(error) {
  switch (error?.code) {
    case "auth/invalid-verification-code": return "invalidSmsCode";
    case "auth/code-expired":
    case "auth/session-expired": return "expiredSmsCode";
    case "auth/too-many-requests":
    case "auth/quota-exceeded": return "smsRateLimit";
    case "auth/credential-already-in-use":
    case "auth/phone-number-already-exists": return "phoneAlreadyLinked";
    case "auth/invalid-phone-number": return "invalidPhone";
    default: return "smsAuthError";
  }
}
