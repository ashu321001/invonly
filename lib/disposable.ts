/**
 * Throwaway inbox services. Sign-ups from these are refused, so the pool
 * and the lead list stay real. Not exhaustive: it covers the common ones.
 */
const DISPOSABLE = new Set([
  "10minutemail.com", "10minutemail.net", "20minutemail.com", "33mail.com", "anonaddy.me", "burnermail.io",
  "byom.de", "discard.email", "dispostable.com", "dropmail.me", "emailondeck.com", "fakeinbox.com", "fakemail.net",
  "getairmail.com", "getnada.com", "guerrillamail.biz", "guerrillamail.com", "guerrillamail.de", "guerrillamail.info",
  "guerrillamail.net", "guerrillamail.org", "guerrillamailblock.com", "harakirimail.com", "inboxkitten.com",
  "incognitomail.org", "jetable.org", "mail.tm", "mail-temp.com", "mailcatch.com", "maildrop.cc", "mailinator.com",
  "mailinator.net", "mailnesia.com", "mailpoof.com", "mintemail.com", "moakt.com", "mohmal.com", "mytemp.email",
  "nada.email", "sharklasers.com", "spam4.me", "spambox.us", "spamgourmet.com", "temp-mail.io", "temp-mail.org",
  "tempail.com", "tempinbox.com", "tempmail.com", "tempmail.dev", "tempmail.net", "tempmail.plus", "tempmailo.com",
  "tempr.email", "throwawaymail.com", "tmail.ws", "tmpmail.net", "tmpmail.org", "trashmail.com", "trashmail.de",
  "trashmail.net", "yopmail.com", "yopmail.fr", "yopmail.net", "emailfake.com", "fakemailgenerator.com",
  "emltmp.com", "linshiyouxiang.net", "mailto.plus", "fexpost.com", "fexbox.org", "rover.info", "1secmail.com",
  "1secmail.net", "1secmail.org", "grr.la", "pokemail.net", "vomoto.com", "spymail.one", "minuteinbox.com",
  "luxusmail.org", "cyclic.email", "tempmailaddress.com", "correotemporal.org", "zeroe.ml",
])

export function isDisposableEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@")[1] ?? ""
  if (!domain) return false
  // Also catch subdomains, e.g. abc.mailinator.com
  return [...DISPOSABLE].some((d) => domain === d || domain.endsWith(`.${d}`))
}

export const DISPOSABLE_MESSAGE = "Please use a permanent email address, not a temporary inbox."
