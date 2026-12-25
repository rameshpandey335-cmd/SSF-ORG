import jsPDF from "jspdf";
import officialLogo from "../assets/new-logo.webp";

const QR_CODE_API = "https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=";
const SIGNATURE_URL = "/images/signature.png";

const loadImage = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`Unable to load image: ${url}`));
  img.src = url;
});

const safeFileName = (value) => String(value || "recipient").trim().replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "").toLowerCase() || "recipient";

const fitText = (doc, text, maxWidth, maxSize, minSize = 18) => {
  let size = maxSize;
  doc.setFontSize(size);
  while (size > minSize && doc.getTextWidth(String(text)) > maxWidth) { size -= 1; doc.setFontSize(size); }
  return size;
};

const deriveVolunteerId = (certId) => {
  const value = String(certId || "");
  const current = value.match(/^SSF-VCERT-(\d{4})-(\d{4})$/);
  if (current) return `SSF-VOL-${current[1]}-${current[2]}`;
  const legacy = value.match(/^SSF-VOL-(\d{4})-(\d{4})$/);
  if (legacy) return `SSF-VOL-${legacy[1]}-${legacy[2]}`;
  return null;
};

// jsPDF accepts an HTMLImageElement or a URL/data-URL string. The element is
// passed through in a browser (the path the logo and signature already use);
// anything else falls back to its data URL so an offline render still works.
const imageRef = (img) =>
  typeof HTMLImageElement !== "undefined" && img instanceof HTMLImageElement
    ? img
    : (img && img.src ? img.src : img);

const getImageFormat = (url) => {
  const match = String(url || "").match(/^data:image\/([a-z0-9.+-]+);/i);
  if (match) {
    const type = match[1].toLowerCase();
    return type === "jpg" || type === "jpeg" ? "JPEG" : type === "webp" ? "WEBP" : "PNG";
  }
  return "JPEG";
};

const getRoleLabel = (role, isMember) => {
  if (isMember) return "Member";
  const value = String(role || "Volunteer").trim();
  return value ? value.replace(/\b\w/g, (char) => char.toUpperCase()) : "Volunteer";
};

// A donor gets an appreciation certificate and a photo ID card, so the shared
// generators need to recognise the role instead of defaulting to "Volunteer".
const isDonorRole = (role) => String(role || "").trim().toLowerCase().includes("donor");

export const generateIdentityCard = async ({ name, role, date, officialId, certId, photoUrl, validFrom = null, validTill = null, active = true, idKind = null, location = null }) => {
  const normalizedRole = String(role || "volunteer").toLowerCase();
  const isMember = normalizedRole === "member" || normalizedRole.includes("membership");
  const isDonor = !isMember && normalizedRole.includes("donor");
  const isIntern = !isMember && !isDonor && normalizedRole.includes("intern");
  const kind = idKind ? String(idKind).trim().toUpperCase() : null;
  const typeLabel = kind || (isMember ? "MEMBERSHIP" : isDonor ? "DONOR" : isIntern ? "INTERNSHIP" : "VOLUNTEER");
  const idLabel = kind ? `${kind} ID NO.` : isMember ? "MEMBER ID NO." : isDonor ? "DONOR ID NO." : isIntern ? "INTERN ID NO." : "VOLUNTEER ID NO.";
  const cardLabel = kind || (isMember ? "MEMBER" : isDonor ? "DONOR" : isIntern ? "INTERN" : "VOLUNTEER");
  const roleLabel = isDonor ? "Donor" : getRoleLabel(role, isMember);
  const verificationUrl = certId ? `https://swastiksrijan.org/verify/${encodeURIComponent(certId)}` : null;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [86, 54] });
  const W = 86; const H = 54;
  const navy = "#12345A"; const navyDeep = "#0B2440"; const gold = "#C79A2E"; const goldLight = "#E8C766";
  const cream = "#FDFBF4"; const ink = "#26343D"; const muted = "#6B7B85";

  const drawPhoto = async (x, y, w, h) => {
    doc.setFillColor("#FFFFFF"); doc.roundedRect(x, y, w, h, 1.6, 1.6, "F");
    let placed = false;
    if (photoUrl) {
      try {
        const photo = await loadImage(photoUrl);
        const sourceRatio = photo.width / photo.height; const boxRatio = w / h;
        let drawW = w; let drawH = h; let drawX = x; let drawY = y;
        // Fit inside the frame instead of bleeding over it: a card photo must
        // never cover the gold border or the label plate below.
        if (sourceRatio > boxRatio) { drawW = w; drawH = w / sourceRatio; drawY = y + (h - drawH) / 2; }
        else { drawH = h; drawW = h * sourceRatio; drawX = x + (w - drawW) / 2; }
        doc.addImage(imageRef(photo), getImageFormat(photoUrl), drawX, drawY, drawW, drawH);
        placed = true;
      } catch { /* initials below carry the card */ }
    }
    if (!placed) {
      const initials = String(name || "").trim().split(/\s+/).map((word) => word[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "SSF";
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(navy);
      doc.text(initials, x + w / 2, y + h / 2 + 1.2, { align: "center" });
      doc.setFontSize(2.7); doc.setTextColor(muted);
      doc.text("PHOTO", x + w / 2, y + h / 2 + 5.2, { align: "center" });
    }
    doc.setDrawColor(gold); doc.setLineWidth(0.6); doc.roundedRect(x, y, w, h, 1.6, 1.6);
  };

  // ---------- FRONT ----------
  doc.setFillColor(cream); doc.rect(0, 0, W, H, "F");
  // Fine engine-turned diagonals: the same trick a printed card uses so a
  // photocopy never looks like the original.
  doc.setDrawColor("#F8F2E2"); doc.setLineWidth(0.1);
  for (let x = -H; x < W; x += 3.4) doc.line(x, H, x + H, 0);

  doc.setFillColor(navyDeep); doc.rect(0, 0, W, 14.2, "F");
  doc.setFillColor(navy); doc.rect(0, 0, W, 12.2, "F");
  doc.setFillColor(gold); doc.rect(0, 12.2, W, 0.9, "F");
  doc.setFillColor(goldLight); doc.rect(0, 13.1, W, 0.35, "F");

  try {
    const logo = await loadImage(officialLogo);
    const logoW = 9.5; const logoH = Math.min((logo.height / logo.width) * logoW, 9.5);
    doc.addImage(imageRef(logo), "PNG", 4.4, 1.6, logoW, logoH);
  } catch { /* the wordmark below still identifies the card */ }

  doc.setFont("helvetica", "bold"); doc.setCharSpace(0.12); doc.setTextColor("#FFFFFF"); doc.setFontSize(5.5);
  doc.text("SWASTIK SRIJAN FOUNDATION SAMITI", 15.6, 5.9);
  doc.setCharSpace(0);
  doc.setFont("helvetica", "normal"); doc.setFontSize(3.1); doc.setTextColor("#D7E3EE");
  doc.text("REGISTERED NON-PROFIT  •  REWA, MADHYA PRADESH  •  PAN INDIA", 15.6, 9.1);
  doc.setFont("helvetica", "bold"); doc.setFontSize(3.2); doc.setTextColor(goldLight);
  doc.text(`${typeLabel} IDENTITY CARD`, W - 4.4, 11.4, { align: "right" });

  const photoX = 4.4; const photoY = 16.6; const photoW = 20.4; const photoH = 24.4;
  await drawPhoto(photoX, photoY, photoW, photoH);
  doc.setFillColor(gold); doc.roundedRect(photoX, 42.6, photoW, 3.1, 0.7, 0.7, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(3.1); doc.setTextColor("#FFFFFF");
  doc.setCharSpace(0.4); doc.text(cardLabel, photoX + photoW / 2, 44.65, { align: "center" }); doc.setCharSpace(0);

  const dx = 27.6;
  doc.setFont("helvetica", "bold"); doc.setTextColor(navy);
  fitText(doc, String(name || "Member"), 32, 9.2, 5.6);
  doc.text(String(name || "Member"), dx, 21.2);

  doc.setFont("helvetica", "normal"); doc.setFontSize(4.0); doc.setTextColor(muted);
  const roleLines = doc.splitTextToSize(String(roleLabel || "Role Holder"), 32).slice(0, 2);
  doc.text(roleLines, dx, 25.0, { lineHeightFactor: 1.25 });

  if (location) {
    doc.setFillColor(gold); doc.circle(dx + 0.9, 31.0, 0.85, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(3.6); doc.setTextColor(ink);
    doc.text(String(location).toUpperCase(), dx + 2.6, 31.6);
  }

  doc.setFillColor("#F2F5F8"); doc.roundedRect(dx, 33.6, 32.4, 7.6, 1.2, 1.2, "F");
  doc.setFillColor(navy); doc.rect(dx, 33.6, 1.0, 7.6, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(2.9); doc.setTextColor(muted);
  doc.text(idLabel, dx + 2.4, 36.2);
  doc.setFontSize(6.0); doc.setTextColor(navy);
  doc.text(String(officialId || "PENDING"), dx + 2.4, 39.9);

  const validFromText = validFrom ? new Date(validFrom).toLocaleDateString("en-IN") : null;
  const validTillText = validTill ? new Date(validTill).toLocaleDateString("en-IN") : null;
  doc.setFont("helvetica", "bold"); doc.setFontSize(2.9); doc.setTextColor(muted);
  doc.text(active ? "VALID TILL" : "STATUS", dx, 43.9);
  doc.setFontSize(4.4); doc.setTextColor(active ? navy : "#B45309");
  doc.text(active ? (validTillText || "No expiry") : "DEACTIVATED", dx, 47.0);
  if (active && validFromText) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(3.0); doc.setTextColor(muted);
    doc.text(`Issued ${validFromText}`, dx, 49.9);
  }

  const qrBoxX = 63.6; const qrBoxY = 16.6;
  doc.setFillColor("#FFFFFF"); doc.setDrawColor(goldLight); doc.setLineWidth(0.4);
  doc.roundedRect(qrBoxX, qrBoxY, 17.6, 18.4, 1.4, 1.4, "FD");
  if (verificationUrl) {
    try {
      const qr = await loadImage(`${QR_CODE_API}${encodeURIComponent(verificationUrl)}`);
      doc.addImage(imageRef(qr), "PNG", qrBoxX + 1.4, qrBoxY + 1.3, 14.8, 14.8);
    } catch {
      doc.setFont("helvetica", "bold"); doc.setFontSize(3.4); doc.setTextColor(muted);
      doc.text("VERIFY ONLINE", qrBoxX + 8.8, qrBoxY + 9, { align: "center" });
    }
    doc.setFont("helvetica", "bold"); doc.setFontSize(2.7); doc.setTextColor(navy);
    doc.text("SCAN TO VERIFY", qrBoxX + 8.8, qrBoxY + 17.4, { align: "center" });
  } else {
    doc.setFont("helvetica", "bold"); doc.setFontSize(3.2); doc.setTextColor(muted);
    doc.text("VERIFICATION", qrBoxX + 8.8, qrBoxY + 8, { align: "center" });
    doc.text("AFTER ISSUE", qrBoxX + 8.8, qrBoxY + 11.6, { align: "center" });
  }

  try {
    const signature = await loadImage(`${SIGNATURE_URL}?v=2`);
    const sigW = 13.5; const sigH = Math.min((signature.height / signature.width) * sigW, 6);
    doc.addImage(imageRef(signature), "PNG", qrBoxX + 8.8 - sigW / 2, 38.2, sigW, sigH);
  } catch { /* the ruled line below still marks the signatory */ }
  doc.setDrawColor(navy); doc.setLineWidth(0.3);
  doc.line(qrBoxX + 1.6, 45.2, qrBoxX + 16, 45.2);
  doc.setFont("helvetica", "bold"); doc.setFontSize(2.7); doc.setTextColor(navy);
  doc.text("AUTHORISED SIGNATORY", qrBoxX + 8.8, 47.8, { align: "center" });

  doc.setDrawColor(goldLight); doc.setLineWidth(0.3);
  doc.line(4.4, 51.2, W - 4.4, 51.2);
  doc.setFont("helvetica", "normal"); doc.setFontSize(2.6); doc.setTextColor(muted);
  doc.text("Property of Swastik Srijan Foundation Samiti  •  swastiksrijan.org", W / 2, 53.2, { align: "center" });

  // ---------- BACK ----------
  doc.addPage([86, 54], "landscape");
  doc.setFillColor(cream); doc.rect(0, 0, W, H, "F");
  doc.setDrawColor("#F8F2E2"); doc.setLineWidth(0.1);
  for (let x = -H; x < W; x += 3.4) doc.line(x, H, x + H, 0);

  doc.setFillColor(navyDeep); doc.rect(0, 0, W, 11.6, "F");
  doc.setFillColor(navy); doc.rect(0, 0, W, 9.8, "F");
  doc.setFillColor(gold); doc.rect(0, 9.8, W, 0.9, "F");
  doc.setFont("helvetica", "bold"); doc.setCharSpace(0.2); doc.setFontSize(5.2); doc.setTextColor("#FFFFFF");
  doc.text("SWASTIK SRIJAN FOUNDATION SAMITI", W / 2, 4.9, { align: "center" });
  doc.setCharSpace(0);
  doc.setFont("helvetica", "normal"); doc.setFontSize(3.2); doc.setTextColor("#D7E3EE");
  doc.text("OFFICIAL IDENTITY CARD  •  REVERSE", W / 2, 8.2, { align: "center" });

  doc.setFont("helvetica", "bold"); doc.setFontSize(3.2); doc.setTextColor(gold);
  doc.setCharSpace(0.5); doc.text("FOUNDATION OFFICE", 6, 15.4); doc.setCharSpace(0);
  doc.setFont("helvetica", "normal"); doc.setFontSize(3.4); doc.setTextColor(ink);
  doc.text("Rewa, Madhya Pradesh, India", 6, 18.6);
  doc.text("swastiksrijan.org  •  info@swastiksrijan.org", 6, 21.6);

  doc.setFont("helvetica", "bold"); doc.setFontSize(3.2); doc.setTextColor(gold);
  doc.setCharSpace(0.5); doc.text("CONDITIONS OF USE", 6, 26.6); doc.setCharSpace(0);
  const notes = [
    "This card is the property of the Foundation and must be produced on request.",
    kind ? "It is valid only while the holder continues in this role." : "It is valid only while the authorisation remains in force.",
    "Misuse, alteration or transfer of this card is prohibited.",
  ];
  doc.setFont("helvetica", "normal"); doc.setFontSize(3.2); doc.setTextColor(ink);
  notes.forEach((note, index) => doc.text(`•  ${note}`, 6, 29.9 + index * 3.1));

  doc.setFillColor("#F2F5F8"); doc.roundedRect(6, 39.4, 38, 8.4, 1.2, 1.2, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(2.8); doc.setTextColor(muted);
  doc.text(kind ? "DOCUMENT NO." : "CERTIFICATE NO.", 7.6, 41.9);
  doc.setFontSize(4.2); doc.setTextColor(navy);
  doc.text(String(certId || officialId || "—"), 7.6, 45.4);
  doc.setFont("helvetica", "normal"); doc.setFontSize(2.8); doc.setTextColor(muted);
  doc.text(`Issued ${String(date || "—")}`, 7.6, 47.2);

  try {
    const signature = await loadImage(`${SIGNATURE_URL}?v=2`);
    const sigW = 15; const sigH = Math.min((signature.height / signature.width) * sigW, 6.6);
    doc.addImage(imageRef(signature), "PNG", W - 27, 33.4, sigW, sigH);
  } catch { /* signature line still prints */ }
  doc.setDrawColor(navy); doc.setLineWidth(0.3);
  doc.line(W - 33, 40.6, W - 6, 40.6);
  doc.setFont("helvetica", "bold"); doc.setFontSize(3.1); doc.setTextColor(navy);
  doc.text("AUTHORISED SIGNATORY", W - 19.5, 43.4, { align: "center" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(2.7); doc.setTextColor(muted);
  doc.text("Swastik Srijan Foundation Samiti", W - 19.5, 45.8, { align: "center" });

  // A deterministic bar strip: same card number always prints the same bars.
  let seed = 7;
  for (const char of String(certId || officialId || "SSF")) seed = (seed * 31 + char.charCodeAt(0)) % 100000;
  let barX = 6;
  doc.setFillColor(navy);
  while (barX < 52) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const barW = 0.22 + (seed % 3) * 0.2;
    doc.rect(barX, 49.6, barW, 2.6, "F");
    barX += barW + 0.3;
  }

  const pdfBlob = doc.output("blob");
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `SSF_${kind ? "Role" : isMember ? "Member" : isDonor ? "Donor" : isIntern ? "Intern" : "Volunteer"}_ID_${safeFileName(name)}.pdf`;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
};

export const generateCertificate = async (name, role, date, certId = null, memberId = null, certificateType = "Participation") => {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const cx = W / 2;
  const navy = "#12345A";
  const blue = "#12345A";
  const gold = "#F7A814";
  const cream = "#FAF9F5";
  const ink = "#26343D";
  const muted = "#26343D";

  const type = String(certificateType || "Participation").trim();
  const normalizedType = type.toLowerCase();
  const normalizedRole = String(role || "").trim();
  const isMember = normalizedRole.toLowerCase() === "member" || normalizedRole.toLowerCase().includes("membership");
  const isDonor = !isMember && isDonorRole(normalizedRole);

  let heading = "CERTIFICATE OF APPRECIATION";
  if (isMember) heading = "CERTIFICATE OF MEMBERSHIP";
  else if (isDonor) heading = "CERTIFICATE OF APPRECIATION";
  else if (normalizedType.includes("participation")) heading = "CERTIFICATE OF PARTICIPATION";
  else if (normalizedType.includes("experience")) heading = "CERTIFICATE OF EXPERIENCE";
  else if (normalizedType.includes("completion")) heading = "CERTIFICATE OF COMPLETION";
  else if (normalizedType.includes("service")) heading = "CERTIFICATE OF SERVICE";

  const roleLabel = isDonor ? "Donor" : getRoleLabel(normalizedRole || (isMember ? "Member" : "Volunteer"), isMember);
  const officialId = memberId || (isMember ? null : deriveVolunteerId(certId));
  const verificationUrl = certId ? `https://swastiksrijan.org/verify/${encodeURIComponent(certId)}` : null;

  // Premium certificate background and double frame.
  doc.setFillColor(cream);
  doc.rect(0, 0, W, H, "F");
  doc.setDrawColor(navy);
  doc.setLineWidth(1.8);
  doc.rect(7, 7, W - 14, H - 14);
  doc.setDrawColor(gold);
  doc.setLineWidth(0.7);
  doc.rect(11, 11, W - 22, H - 22);

  // Header branding.
  try {
    const logo = await loadImage(officialLogo);
    const logoW = 25;
    const logoH = Math.min((logo.height / logo.width) * logoW, 22);
    doc.addImage(logo, "PNG", cx - logoW / 2, 15, logoW, logoH);
  } catch {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(navy);
    doc.setFontSize(12);
    doc.text("SWASTIK SRIJAN FOUNDATION SAMITI", cx, 27, { align: "center" });
  }

  doc.setFont("helvetica", "bold");
  doc.setTextColor(navy);
  doc.setFontSize(8.2);
  doc.text("SWASTIK SRIJAN FOUNDATION SAMITI", cx, 42, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setTextColor(muted);
  doc.setFontSize(5.8);
  doc.text("Registered Non-Profit Organisation • Pan India", cx, 46.5, { align: "center" });

  // Certificate title.
  doc.setFont("times", "bold");
  doc.setTextColor(navy);
  doc.setFontSize(isMember ? 25 : 28);
  doc.text(heading, cx, 62, { align: "center" });
  doc.setDrawColor(gold);
  doc.setLineWidth(0.8);
  doc.line(cx - 48, 66, cx + 48, 66);

  doc.setFont("helvetica", "normal");
  doc.setTextColor("#26343D");
  doc.setFontSize(10.5);
  doc.text("This certificate is proudly presented to", cx, 78, { align: "center" });

  // Recipient name is always taken from the selected/entered recipient, never the record title.
  const recipient = String(name || "Recipient").trim() || "Recipient";
  doc.setFont("times", "bolditalic");
  doc.setTextColor(navy);
  fitText(doc, recipient, 215, 31, 17);
  doc.text(recipient, cx, 94, { align: "center" });
  doc.setDrawColor(gold);
  doc.setLineWidth(0.6);
  doc.line(cx - 60, 99, cx + 60, 99);

  let body = `in recognition of valuable contribution as a ${roleLabel} to the activities of Swastik Srijan Foundation Samiti.`;
  if (isMember) body = "in recognition of approved membership and commitment to the mission and values of Swastik Srijan Foundation Samiti.";
  else if (normalizedType.includes("participation")) body = `in recognition of participation as a ${roleLabel} in the activities of Swastik Srijan Foundation Samiti.`;
  else if (normalizedType.includes("completion")) body = `in recognition of successful completion of the assigned activity as a ${roleLabel} with Swastik Srijan Foundation Samiti.`;
  else if (normalizedType.includes("experience")) body = `in recognition of valuable experience and contribution as a ${roleLabel} with Swastik Srijan Foundation Samiti.`;
  else if (normalizedType.includes("service")) body = `in recognition of dedicated service as a ${roleLabel} and valuable contribution to the mission of Swastik Srijan Foundation Samiti.`;
  else if (normalizedRole.toLowerCase().includes("donor")) body = "in sincere gratitude for generous support towards the activities and mission of Swastik Srijan Foundation Samiti.";

  doc.setFont("times", "normal");
  doc.setTextColor(ink);
  doc.setFontSize(11.5);
  const bodyLines = doc.splitTextToSize(body, 205);
  doc.text(bodyLines, cx, 112, { align: "center", lineHeightFactor: 1.35 });

  // Footer information is kept inside the A4 printable area.
  doc.setDrawColor("#EAF0F6");
  doc.setLineWidth(0.35);
  doc.line(25, 137, W - 25, 137);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(navy);
  doc.setFontSize(7.1);
  if (officialId) doc.text(isMember ? "MEMBER ID" : isDonor ? "DONOR ID" : "VOLUNTEER ID", 28, 147);
  if (certId) doc.text("OFFICIAL CERTIFICATE ID", 28, 158);
  doc.text("DATE OF ISSUE", 28, 169);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(ink);
  doc.setFontSize(7.4);
  if (officialId) doc.text(String(officialId), 28, 152);
  if (certId) doc.text(String(certId), 28, 163);
  doc.text(String(date || "—"), 28, 174);

  // Signature area.
  const sigX = 135;
  try {
    const signature = await loadImage(`${SIGNATURE_URL}?v=2`);
    const sigW = 38;
    const sigH = Math.min((signature.height / signature.width) * sigW, 15);
    doc.addImage(signature, "PNG", sigX - sigW / 2, 149, sigW, sigH);
  } catch { /* a missing signature image must not block certificate download */ }
  doc.setDrawColor("#26343D");
  doc.setLineWidth(0.45);
  doc.line(sigX - 28, 168, sigX + 28, 168);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(navy);
  doc.text("Authorized Signatory", sigX, 174, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.8);
  doc.setTextColor(muted);
  doc.text("Swastik Srijan Foundation Samiti", sigX, 179, { align: "center" });

  // QR is generated only when an actual certificate ID exists.
  if (verificationUrl) {
    const qrX = 241;
    const qrY = 143;
    try {
      const qr = await loadImage(`${QR_CODE_API}${encodeURIComponent(verificationUrl)}`);
      doc.addImage(qr, "PNG", qrX, qrY, 28, 28);
    } catch {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(5.2);
      doc.setTextColor(muted);
      doc.text("ONLINE VERIFICATION", qrX + 14, 157, { align: "center" });
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(5.6);
    doc.setTextColor(blue);
    doc.text("SCAN TO VERIFY", qrX + 14, 175, { align: "center" });
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.7);
  doc.setTextColor(muted);
  doc.text("This certificate is issued by Swastik Srijan Foundation Samiti after official approval.", cx, 191, { align: "center" });
  if (verificationUrl) doc.text(`Verification ID: ${certId}`, cx, 196, { align: "center" });

  doc.save(`SSF_Certificate_${safeFileName(recipient)}.pdf`);
};

export const generateCertificateAndIdCard = async (name, role, date, certId = null, memberId = null, photoUrl = null, certificateType = "Participation") => {
  const normalizedRole = String(role || "volunteer").toLowerCase(); const isMember = normalizedRole === "member" || normalizedRole.includes("membership"); const officialId = memberId || (isMember ? null : deriveVolunteerId(certId));
  await generateCertificate(name, role, date, certId, memberId, certificateType); await generateIdentityCard({ name, role, date, officialId, certId, photoUrl });
};
