const PAGE_W = 595.28;
const PAGE_H = 841.89;
const NAVY = [0.025, 0.065, 0.14] as const;
const BLUE = [0.10, 0.36, 0.94] as const;
const SKY = [0.13, 0.75, 0.98] as const;
const INK = [0.09, 0.14, 0.23] as const;
const MUTED = [0.38, 0.44, 0.53] as const;
const RULE = [0.86, 0.89, 0.93] as const;

type Client = { name?: string | null; company?: string | null; email?: string | null; phone?: string | null };
type ProjectBriefPdfInput = {
  name: string;
  reference: string;
  description?: string | null;
  targetDate?: string | null;
  status: string;
  createdAt: string;
  client?: Client | null;
  brief: unknown;
};

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function value(value: unknown, fallback = 'À définir'): string {
  if (typeof value === 'number') return String(value);
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && Boolean(item.trim())).map((item) => item.trim()) : [];
}

function cp1252(input: string): number[] {
  const special: Record<string, number> = {
    '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87,
    'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91,
    '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98,
    '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f,
  };
  return Array.from(input, (character) => {
    const code = character.codePointAt(0) ?? 0x3f;
    return special[character] ?? (code <= 0xff ? code : 0x3f);
  });
}

function pdfString(input: string): string {
  const escaped = cp1252(input.replace(/[\u0000-\u001f\u007f]/g, ' ')).map((byte) => {
    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) return `\\${String.fromCharCode(byte)}`;
    if (byte < 0x20 || byte > 0x7e) return `\\${byte.toString(8).padStart(3, '0')}`;
    return String.fromCharCode(byte);
  }).join('');
  return `(${escaped})`;
}

type Page = { commands: string[]; y: number; first: boolean };

class ProjectPdf {
  readonly pages: Page[] = [];

  constructor() { this.newPage(true); }

  private newPage(first = false) {
    const page: Page = { commands: [], y: first ? 218 : 122, first };
    this.pages.push(page);
    this.rect(page, 0, 0, PAGE_W, PAGE_H, [1, 1, 1]);
    this.rect(page, 0, 0, PAGE_W, first ? 184 : 91, NAVY);
    this.rect(page, 0, first ? 181 : 88, PAGE_W, 3, BLUE);
    if (!first) {
      this.text(page, 42, 37, 'DOSSIER DE PROJET', 10, [1, 1, 1], true);
      this.text(page, 42, 58, 'PeggTech  ·  contact@peggtech.com  ·  peggtech.com', 8, [0.66, 0.76, 0.91]);
    }
  }

  private rect(page: Page, x: number, top: number, width: number, height: number, color: readonly number[], stroke?: readonly number[]) {
    const y = PAGE_H - top - height;
    if (stroke) page.commands.push(`${stroke.join(' ')} RG ${color.join(' ')} rg ${x} ${y} ${width} ${height} re B`);
    else page.commands.push(`${color.join(' ')} rg ${x} ${y} ${width} ${height} re f`);
  }

  private line(page: Page, x1: number, top1: number, x2: number, top2: number, color: readonly number[], width = 0.7) {
    page.commands.push(`${color.join(' ')} RG ${width} w ${x1} ${PAGE_H - top1} m ${x2} ${PAGE_H - top2} l S`);
  }

  private text(page: Page, x: number, top: number, text: string, size: number, color: readonly number[] = INK, bold = false) {
    page.commands.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color.join(' ')} rg 1 0 0 1 ${x.toFixed(2)} ${(PAGE_H - top).toFixed(2)} Tm ${pdfString(text)} Tj ET`);
  }

  private logo(page: Page, x: number, top: number, width: number) {
    const scale = width / 800;
    const base = PAGE_H - top;
    page.commands.push(`q ${scale} 0 0 ${-scale} ${x} ${base} cm`);
    page.commands.push('0.067 0.094 0.153 rg 160 0 m 640 0 l 728.366 0 800 71.634 800 160 c 800 640 l 800 728.366 728.366 800 640 800 c 160 800 l 71.634 800 0 728.366 0 640 c 0 160 l 0 71.634 71.634 0 160 0 c h f');
    page.commands.push('1 1 1 rg 210 190 m 400 190 l 512 190 590 252 590 348 c 590 444 512 506 400 506 c 318 506 l 318 610 l 210 610 l h');
    page.commands.push('318 282 m 394 282 l 448 282 480 304 480 348 c 480 392 448 414 394 414 c h f*');
    page.commands.push('0.125 0.745 1 rg 594 594 m 628.208 594 656 621.792 656 656 c 656 690.208 628.208 718 594 718 c 559.792 718 532 690.208 532 656 c 532 621.792 559.792 594 594 594 c f');
    page.commands.push('Q');
  }

  private ensure(height: number) {
    const page = this.pages[this.pages.length - 1];
    if (page.y + height > PAGE_H - 48) this.newPage();
    return this.pages[this.pages.length - 1];
  }

  private wrap(text: string, fontSize: number, maxWidth: number): string[] {
    const maxChars = Math.max(12, Math.floor(maxWidth / (fontSize * 0.51)));
    const lines: string[] = [];
    for (const paragraph of text.split(/\r?\n/)) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); continue; }
      let line = '';
      for (const word of words) {
        if (word.length > maxChars) {
          if (line) lines.push(line);
          for (let offset = 0; offset < word.length; offset += maxChars) lines.push(word.slice(offset, offset + maxChars));
          line = '';
          continue;
        }
        const next = line ? `${line} ${word}` : word;
        if (next.length > maxChars && line) { lines.push(line); line = word; }
        else line = next;
      }
      if (line) lines.push(line);
    }
    return lines;
  }

  heading(input: ProjectBriefPdfInput) {
    const page = this.pages[0];
    this.logo(page, 42, 28, 48);
    this.text(page, 101, 48, 'PeggTech', 20, [1, 1, 1], true);
    this.text(page, 102, 65, 'Solutions numériques sur mesure', 8.5, [0.72, 0.81, 0.93]);
    this.text(page, 102, 80, 'contact@peggtech.com  ·  peggtech.com', 8, [0.56, 0.70, 0.88]);
    this.text(page, 42, 121, 'DOSSIER DE PROJET', 9, [0.34, 0.77, 1], true);
    this.text(page, 42, 151, 'Fiche de cadrage', 24, [1, 1, 1], true);
    this.text(page, 42, 168, 'Document de travail  ·  Préparé par PeggTech', 9, [0.72, 0.81, 0.93]);
    this.text(page, PAGE_W - 166, 151, `RÉF. ${input.reference}`, 9, [1, 1, 1], true);
    this.text(page, PAGE_W - 166, 168, new Date(input.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), 8, [0.72, 0.81, 0.93]);
    page.y = 208;
  }

  section(title: string, subtitle = '') {
    const page = this.ensure(37);
    this.text(page, 42, page.y + 11, title.toLocaleUpperCase('fr-FR'), 9, BLUE, true);
    if (subtitle) this.text(page, PAGE_W - 220, page.y + 11, subtitle, 7.5, MUTED);
    this.line(page, 42, page.y + 18, PAGE_W - 42, page.y + 18, RULE, 0.8);
    page.y += 34;
  }

  paragraph(text: string, size = 9.5, color: readonly number[] = INK, maxWidth = PAGE_W - 84) {
    const lines = this.wrap(text || 'À définir', size, maxWidth);
    for (const line of lines) {
      const page = this.ensure(size * 1.65);
      if (line) this.text(page, 42, page.y + size, line, size, color);
      page.y += size * 1.55;
    }
    this.pages[this.pages.length - 1].y += 5;
  }

  bulletList(items: string[]) {
    if (!items.length) { this.paragraph('À définir', 9, MUTED); return; }
    for (const item of items) {
      const lines = this.wrap(item, 9, PAGE_W - 114);
      for (let index = 0; index < lines.length; index++) {
        const page = this.ensure(15);
        if (index === 0) this.rect(page, 46, page.y + 5.5, 3, 3, SKY);
        this.text(page, 57, page.y + 10, lines[index], 9, INK);
        page.y += 14;
      }
    }
    this.pages[this.pages.length - 1].y += 5;
  }

  fields(rows: Array<[string, string]>) {
    const visible = rows.filter(([, text]) => Boolean(text && text !== 'À définir'));
    if (!visible.length) { this.paragraph('À définir avec PeggTech', 9, MUTED); return; }
    for (const [label, rawValue] of visible) {
      const wrapped = this.wrap(rawValue, 8.5, PAGE_W - 184);
      const height = Math.max(22, wrapped.length * 12 + 8);
      const page = this.ensure(height);
      this.text(page, 45, page.y + 10, label, 8, MUTED, true);
      wrapped.forEach((line, index) => this.text(page, 170, page.y + 10 + index * 12, line, 8.5, INK, index === 0));
      this.line(page, 45, page.y + height - 2, PAGE_W - 45, page.y + height - 2, RULE, 0.35);
      page.y += height;
    }
  }

  milestoneList(items: string[]) {
    if (!items.length) { this.paragraph('À définir avec PeggTech', 9, MUTED); return; }
    for (const [index, item] of items.entries()) {
      const [title, dueDate] = item.split('|', 2).map((part) => part.trim());
      const page = this.ensure(29);
      this.rect(page, 44, page.y + 1, 20, 20, [0.91, 0.95, 1]);
      this.text(page, 50, page.y + 14, String(index + 1).padStart(2, '0'), 7.5, BLUE, true);
      this.text(page, 75, page.y + 14, title, 9, INK, true);
      if (dueDate) this.text(page, PAGE_W - 130, page.y + 14, dueDate, 8, MUTED);
      this.line(page, 75, page.y + 23, PAGE_W - 45, page.y + 23, RULE, 0.35);
      page.y += 28;
    }
  }

  footer(total: number) {
    this.pages.forEach((page, index) => {
      this.line(page, 42, PAGE_H - 37, PAGE_W - 42, PAGE_H - 37, RULE, 0.6);
      this.text(page, 42, PAGE_H - 22, 'PeggTech  ·  contact@peggtech.com  ·  peggtech.com', 7, MUTED);
      this.text(page, PAGE_W - 95, PAGE_H - 22, `${index + 1} / ${total}`, 7, MUTED);
    });
  }

  toBuffer(): Buffer {
    const objects: Buffer[] = [];
    const add = (content: string | Buffer) => { objects.push(Buffer.isBuffer(content) ? content : Buffer.from(content, 'binary')); return objects.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>');
    add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const pageIds: number[] = [];
    for (const page of this.pages) {
      const pageId = objects.length + 1;
      const commands = Buffer.from(page.commands.join('\n'), 'ascii');
      const contentId = pageId + 1;
      pageIds.push(pageId);
      add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`);
      add(Buffer.concat([Buffer.from(`<< /Length ${commands.length} >>\nstream\n`, 'binary'), commands, Buffer.from('\nendstream', 'binary')]));
    }
    objects[1] = Buffer.from(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`, 'binary');

    const chunks: Buffer[] = [Buffer.from('%PDF-1.4\n%âãÏÓ\n', 'binary')];
    const offsets = [0];
    let position = chunks[0].length;
    objects.forEach((object, index) => {
      offsets.push(position);
      const head = Buffer.from(`${index + 1} 0 obj\n`, 'binary');
      const tail = Buffer.from('\nendobj\n', 'binary');
      chunks.push(head, object, tail);
      position += head.length + object.length + tail.length;
    });
    const xrefOffset = position;
    const xref = [`xref\n0 ${objects.length + 1}\n`, '0000000000 65535 f \n', ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)].join('');
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    chunks.push(Buffer.from(xref + trailer, 'binary'));
    return Buffer.concat(chunks);
  }
}

export function generateProjectBriefPdf(input: ProjectBriefPdfInput): Buffer {
  const brief = record(input.brief);
  const design = record(brief.design);
  const technical = record(brief.technical);
  const financial = record(brief.financial);
  const recurring = record(financial.recurring);
  const planning = record(brief.planning);
  const pdf = new ProjectPdf();
  pdf.heading(input);

  pdf.section('Projet et interlocuteurs');
  pdf.fields([
    ['Projet', input.name], ['Référence', input.reference],
    ['Client', input.client?.name || input.client?.company || value(brief.company)],
    ['Organisation', input.client?.company || value(brief.company)],
    ['Courriel', input.client?.email || ''], ['Téléphone', input.client?.phone || ''],
    ['Type', value(brief.project_type)], ['État initial', input.status === 'draft' ? 'Brouillon — non visible au client' : 'Planification'],
    ['Créé le', new Date(input.createdAt).toLocaleDateString('fr-FR')],
    ['Date de livraison', input.targetDate ? new Date(input.targetDate).toLocaleDateString('fr-FR') : value(planning.target_date)],
  ]);

  pdf.section('Résumé et contexte');
  pdf.paragraph(value(brief.summary, input.description || 'Le besoin sera précisé avec PeggTech.'));
  if (input.description) pdf.paragraph(input.description, 8.5, MUTED);

  pdf.section('Objectifs et périmètre');
  pdf.fields([['Public cible', value(brief.audience)], ['Inclus', value(brief.scope_in)], ['Hors périmètre', value(brief.scope_out)], ['Réussite', value(brief.success_criteria)]]);
  for (const [title, entries] of [
    ['Objectifs', list(brief.goals)], ['Fonctionnalités', list(brief.features)], ['Pages / écrans', list(brief.pages)],
    ['Livrables', list(brief.deliverables)], ['Références', list(brief.references)],
  ] as Array<[string, string[]]>) {
    if (entries.length) { pdf.paragraph(title, 8, BLUE); pdf.bulletList(entries); }
  }

  pdf.section('Direction visuelle');
  pdf.fields([
    ['Style', value(design.visual_style)], ['Thème', value(design.theme)], ['Couleurs', value(design.colors)],
    ['Polices', value(design.fonts)], ['Images', value(design.imagery)], ['Accessibilité', value(design.accessibility)],
    ['Éléments à garder', value(brief.existing_assets)],
  ]);

  pdf.section('Environnement technique');
  pdf.fields([
    ['Front-end', value(technical.frontend)], ['Back-end', value(technical.backend)],
    ['Base de données', value(technical.database)], ['Hébergement', value(technical.hosting)],
    ['Domaine', value(technical.domain)], ['E-mail professionnel', value(technical.business_email)],
    ['Contraintes', value(technical.constraints)], ['Langues', list(technical.languages).join(', ') || 'À définir'],
  ]);
  if (list(technical.integrations).length) { pdf.paragraph('Services et intégrations', 8, BLUE); pdf.bulletList(list(technical.integrations)); }

  pdf.section('Budget indicatif', 'Montants à confirmer dans le devis');
  const currency = value(financial.currency, 'EUR');
  pdf.fields([
    ['Réalisation', financial.budget_min || financial.budget_max ? `${value(financial.budget_min, '—')} – ${value(financial.budget_max, '—')} ${currency}` : 'À définir'],
    ['Facturation', value(financial.billing)], ['Frais récurrents pris en charge par', value(recurring.payer)],
    ['Hébergement / mois', recurring.hosting ? `${value(recurring.hosting)} ${currency}` : ''],
    ['Domaine / an', recurring.domain ? `${value(recurring.domain)} ${currency}` : ''],
    ['E-mail / mois', recurring.email ? `${value(recurring.email)} ${currency}` : ''],
    ['Outils / mois', recurring.licenses ? `${value(recurring.licenses)} ${currency}` : ''],
    ['API / mois', recurring.api ? `${value(recurring.api)} ${currency}` : ''],
    ['Maintenance / mois', recurring.maintenance ? `${value(recurring.maintenance)} ${currency}` : ''],
    ['Plafond mensuel', financial.monthly_limit ? `${value(financial.monthly_limit)} ${currency}` : ''],
  ]);
  if (financial.notes) pdf.paragraph(value(financial.notes), 8, MUTED);

  pdf.section('Planning prévisionnel');
  pdf.fields([
    ['Début souhaité', value(planning.start_date)], ['Livraison souhaitée', value(planning.target_date)],
    ['Échéance impérative', value(planning.deadline_reason)], ['État des contenus', value(planning.content_status)],
    ['Contenus reçus', list(planning.provided_content).join(', ')], ['Fichiers partagés', value(planning.drive_link)],
  ]);
  pdf.milestoneList(list(planning.milestones));

  const closing = pdf.pages[pdf.pages.length - 1];
  if (closing.y < PAGE_H - 88) {
    pdf.section('À propos de PeggTech');
    pdf.paragraph('PeggTech accompagne les organisations dans la conception, le développement, le déploiement et la sécurisation de solutions numériques.', 9);
    pdf.fields([['Contact', 'contact@peggtech.com'], ['Site', 'https://peggtech.com'], ['Zone', "Afrique de l'Ouest et à distance"]]);
    pdf.paragraph('Cette fiche constitue une base de cadrage. Le devis, le périmètre définitif, les coûts des services tiers, les échéances et les conditions de livraison seront confirmés séparément avec le client.', 8, MUTED);
  }
  pdf.footer(pdf.pages.length);
  return pdf.toBuffer();
}
