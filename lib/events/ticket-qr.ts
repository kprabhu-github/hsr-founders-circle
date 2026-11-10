import "server-only";
import QRCode from "qrcode";
import { ticketUrl } from "./checkin.ts";
import { siteUrl } from "../site-url.ts";

/**
 * The guest's ticket as an SVG QR code. It encodes the check-in link, so an organizer can scan it
 * with the check-in screen or any phone camera. Built on the server from the code alone.
 */
export async function ticketQrSvg(code: string): Promise<string> {
  return QRCode.toString(ticketUrl(siteUrl(), code), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: "#252326", light: "#ffffff" },
  });
}
