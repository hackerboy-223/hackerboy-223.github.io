/* Run: node scripts/generate-cv-pdf.mjs
   Generates a crisp, standards-compliant A4 vector PDF (cv-drissa-diarra.pdf)
   directly from data/cv.json with zero external dependencies. */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cvData = JSON.parse(await readFile(join(root, 'data/cv.json'), 'utf8'));

// Map UTF-8 French typography to Windows-1252 (WinAnsiEncoding) byte values for PDF Type1 fonts
const WIN_ANSI_MAP = {
  0x2019: 0x92, // ’
  0x2018: 0x91, // ‘
  0x201C: 0x93, // “
  0x201D: 0x94, // ”
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x2022: 0x95, // •
  0x2026: 0x85, // …
  0x0153: 0x9C, // œ
  0x0152: 0x8C, // Œ
  0x2192: 0x2D, // → -> -
  0x2197: 0x20  // ↗ -> space
};

function toWinAnsiHex(str) {
  const bytes = [];
  for (const ch of String(str || '')) {
    const code = ch.codePointAt(0);
    if (WIN_ANSI_MAP[code] !== undefined) {
      bytes.push(WIN_ANSI_MAP[code]);
    } else if (code >= 0x20 && code <= 0xFF) {
      bytes.push(code);
    } else {
      bytes.push(0x20);
    }
  }
  return '<' + bytes.map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('') + '>';
}

function wrapText(text, maxChars) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if ((current + ' ' + word).length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// A4 dimensions in points: 595.28 x 841.89
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 38;
let y = PAGE_H - 40;
const ops = [];

function rectFill(x, yTop, w, h, r, g, b) {
  ops.push(`${r} ${g} ${b} rg ${x.toFixed(2)} ${(yTop - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
}

function lineStroke(x1, y1, x2, y2, r, g, b, width = 0.7) {
  ops.push(`${width} w ${r} ${g} ${b} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
}

function drawText(text, x, yPos, font = 'F1', size = 9.5, r = 0.1, g = 0.14, b = 0.2) {
  ops.push(`BT /${font} ${size} Tf ${r} ${g} ${b} rg 1 0 0 1 ${x.toFixed(2)} ${yPos.toFixed(2)} Tm ${toWinAnsiHex(text)} Tj ET`);
}

function drawSectionHeader(indexLabel, title) {
  y -= 10;
  lineStroke(MARGIN_X, y + 6, PAGE_W - MARGIN_X, y + 6, 0.82, 0.86, 0.91, 0.75);
  y -= 8;
  drawText(`${indexLabel}  ·  ${title.toUpperCase()}`, MARGIN_X, y, 'F2', 8.5, 0.07, 0.42, 0.82);
  y -= 13;
}

// Top header banner
rectFill(0, PAGE_H, PAGE_W, 96, 0.05, 0.08, 0.13);
drawText('CURRICULUM VITÆ · BAMAKO, MALI', MARGIN_X, PAGE_H - 24, 'F2', 7.5, 0.51, 0.76, 1.0);
drawText(`${cvData.identity.fullName}  (${cvData.identity.handle})`, MARGIN_X, PAGE_H - 46, 'F2', 20, 0.95, 0.97, 1.0);
drawText(cvData.identity.role, MARGIN_X, PAGE_H - 63, 'F1', 9.5, 0.78, 0.84, 0.92);
drawText(
  `Portfolio : ${cvData.identity.portfolioUrl}   | Email : ${cvData.identity.email}  |   GitHub : github.com/hackerboy-223   |   LinkedIn : drissa-diarra-4171ab430   |   WhatsApp : +223 84 12 22 22`,
  MARGIN_X,
  PAGE_H - 81,
  'F1',
  7.6,
  0.64,
  0.74,
  0.86
);

y = PAGE_H - 106;

// 01 & 02. Profil professionnel
drawSectionHeader('01-02', 'Identité & Profil professionnel');
for (const line of wrapText(cvData.profile, 102)) {
  drawText(line, MARGIN_X, y, 'F1', 8.9, 0.18, 0.23, 0.3);
  y -= 11.5;
}

// 03. Formation
drawSectionHeader('03', 'Formation');
for (const edu of cvData.education) {
  drawText(`${edu.institution} (${edu.location} · ${edu.status})`, MARGIN_X, y, 'F2', 9.3, 0.08, 0.11, 0.16);
  y -= 11;
  drawText(edu.program, MARGIN_X, y, 'F2', 8.5, 0.07, 0.42, 0.82);
  y -= 11.5;
  for (const hl of edu.highlights) {
    for (const line of wrapText(`• ${hl}`, 102)) {
      drawText(line, MARGIN_X + 6, y, 'F1', 8.4, 0.22, 0.27, 0.35);
      y -= 10.5;
    }
  }
}

// 04. Compétences techniques
drawSectionHeader('04', 'Compétences techniques & niveaux de pratique');
const skillBlocks = [
  ['Frontend :', 'HTML5 sémantique, CSS3 (Grid, Flexbox, Responsive, thèmes), JavaScript ES6+ (Utilisé en projet) · TypeScript, React, Next.js (Pratique régulière)'],
  ['Backend, CLI & API :', 'Python 3.10+ (CLI/TUI Textual, Rich, AST, httpx, pytest), API REST / JSON, Serverless (Utilisé en projet) · PHP, Laravel (Pratique régulière)'],
  ['Données & Cloud :', 'PostgreSQL, Supabase, Git, GitHub, Linux (Bash), déploiement Vercel, Netlify & Render (Utilisé en projet)'],
  ['IA & Sécurité :', 'Intégration d’API IA, routage multi-modèles, permissions d’outils · Cybersécurité éthique & OWASP (En approfondissement)']
];
for (const [label, detail] of skillBlocks) {
  drawText(label, MARGIN_X, y, 'F2', 8.5, 0.08, 0.11, 0.16);
  const wrapped = wrapText(detail, 82);
  drawText(wrapped[0] || '', MARGIN_X + 116, y, 'F1', 8.3, 0.2, 0.25, 0.33);
  y -= 10.5;
  for (let i = 1; i < wrapped.length; i++) {
    drawText(wrapped[i], MARGIN_X + 116, y, 'F1', 8.3, 0.2, 0.25, 0.33);
    y -= 10.5;
  }
}

// 05 & 06. Projets sélectionnés & contributions personnelles
drawSectionHeader('05-06', 'Projets sélectionnés & contributions personnelles');
for (const proj of cvData.projects) {
  drawText(`${proj.name} — ${proj.category}`, MARGIN_X, y, 'F2', 9.2, 0.08, 0.11, 0.16);
  drawText(proj.status, PAGE_W - MARGIN_X - 165, y, 'F2', 8.0, 0.07, 0.42, 0.82);
  y -= 11;
  drawText(`Rôle : ${proj.role}  |  Stack : ${proj.technologies.join(' · ')}`, MARGIN_X, y, 'F2', 7.9, 0.32, 0.38, 0.47);
  y -= 10.5;
  for (const line of wrapText(proj.summary, 102)) {
    drawText(line, MARGIN_X, y, 'F1', 8.3, 0.2, 0.25, 0.33);
    y -= 10.3;
  }
  const linkInfo = proj.repoUrl ? `Dépôt : ${proj.repoUrl}  |  Étude : ${proj.caseStudyUrl}` : proj.liveUrl ? `Démo : ${proj.liveUrl}  |  Étude : ${proj.caseStudyUrl}` : `Étude de cas : ${proj.caseStudyUrl}`;
  drawText(linkInfo, MARGIN_X, y, 'F1', 7.7, 0.07, 0.42, 0.82);
  y -= 12;
}

// 07 & 08. Distinctions & Certifications vérifiables
drawSectionHeader('07-08', 'Distinctions & certifications vérifiables');
for (const award of cvData.awards) {
  drawText(`• ${award.title} — ${award.event} (${award.date}, ${award.location})`, MARGIN_X, y, 'F2', 8.7, 0.08, 0.11, 0.16);
  y -= 11;
}
for (const cert of cvData.certificates) {
  for (const line of wrapText(`• ${cert.title} — ${cert.issuer} (${cert.year}) · Preuve : hackerboy-223.vercel.app/exploits.html`, 102)) {
    drawText(line, MARGIN_X, y, 'F1', 8.2, 0.2, 0.25, 0.33);
    y -= 10.2;
  }
}

// 09 & 10. Langues & Coordonnées
drawSectionHeader('09-10', 'Langues & coordonnées professionnelles');
const langLine = cvData.languages.map(l => `${l.language} (${l.proficiency})`).join('   ·   ');
for (const line of wrapText(langLine, 102)) {
  drawText(line, MARGIN_X, y, 'F1', 8.3, 0.2, 0.25, 0.33);
  y -= 10.5;
}
y -= 2;
for (const line of wrapText('Contact direct : email (dd1700711@gmail.com) · LinkedIn (linkedin.com/in/drissa-diarra-4171ab430) · GitHub (github.com/hackerboy-223) · WhatsApp (+223 84 12 22 22) · Localisation : Bamako, Mali', 98)) {
  drawText(line, MARGIN_X, y, 'F2', 8.1, 0.08, 0.11, 0.16);
  y -= 10.5;
}

// Build PDF 1.4 structure
const contentStream = ops.join('\n');
const objects = [
  '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
  '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
  `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
  '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
  '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
  `6 0 obj\n<< /Length ${Buffer.byteLength(contentStream, 'ascii')} >>\nstream\n${contentStream}\nendstream\nendobj\n`
];

let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
const offsets = [0];
for (const obj of objects) {
  offsets.push(Buffer.byteLength(pdf, 'binary'));
  pdf += obj;
}
const xrefOffset = Buffer.byteLength(pdf, 'binary');
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (let i = 1; i <= objects.length; i++) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

const outPath = join(root, 'cv-drissa-diarra.pdf');
await writeFile(outPath, Buffer.from(pdf, 'binary'));
console.log(`Generated ${outPath} (${Buffer.byteLength(pdf, 'binary')} bytes).`);
