import { PULAAR_VARIANTS } from '../data/variants';
import type { Conversation, UILanguage } from '../types/pulaar';

function sanitizeFilename(title: string): string {
  const cleaned = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'conversation';
}

function formatDateTime(iso: string, uiLanguage: UILanguage): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat(uiLanguage === 'ff' ? 'fr-FR' : 'fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return iso;
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1500);
}

function getVariantDisplay(conv: Conversation, uiLanguage: UILanguage): string {
  const v = PULAAR_VARIANTS.find((item) => item.id === conv.variantId);
  if (!v) return conv.variantId;
  return uiLanguage === 'ff' ? `${v.nameFf} (${v.regionFf})` : `${v.nameFr} (${v.regionFr})`;
}

/**
 * Exports a conversation history as a UTF-8 plain text (.txt) file
 * preserving Pulaar special letters (ɓ, ɗ, ŋ, ɲ, ñ, ƴ).
 */
export function exportConversationAsText(
  conv: Conversation,
  uiLanguage: UILanguage
): void {
  const isFf = uiLanguage === 'ff';
  const variantLabel = getVariantDisplay(conv, uiLanguage);
  const exportedAt = formatDateTime(new Date().toISOString(), uiLanguage);
  const msgCount = conv.messages.length;

  const lines: string[] = [
    '============================================================',
    'Pulaagu — ' + (isFf ? 'Daartol yeewtere' : 'Export de conversation'),
    '============================================================',
    `${isFf ? 'Tiitoonde' : 'Titre'}       : ${conv.title}`,
    `${isFf ? 'Calɗi Pulaar' : 'Variante'}    : ${variantLabel}`,
    `${isFf ? 'Ñalngu' : 'Exporté le'}  : ${exportedAt}`,
    `${isFf ? 'Ɓatakuuje' : 'Messages'}    : ${msgCount}`,
    '============================================================',
    '',
  ];

  if (conv.messages.length === 0) {
    lines.push(isFf ? '(Alaa ɓatakuure e ndee yeewtere.)' : '(Aucun message dans cette conversation.)');
  } else {
    conv.messages.forEach((msg, index) => {
      const sender = msg.role === 'user' ? (isFf ? 'Aan (Kuutoro)' : 'Vous') : 'Pulaagu';
      const time = formatDateTime(msg.createdAt, uiLanguage);
      lines.push(`[${index + 1}] ${sender} — ${time}`);
      lines.push(msg.content.trim());
      if (msg.role === 'assistant' && msg.matchedCorpusCount && msg.matchedCorpusCount > 0) {
        lines.push(
          isFf
            ? `  ↳ Tuugnii e konnguɗi tabitinaaɗi ${msg.matchedCorpusCount} e korpus.`
            : `  ↳ Appuyé par ${msg.matchedCorpusCount} entrée${msg.matchedCorpusCount > 1 ? 's' : ''} validée${msg.matchedCorpusCount > 1 ? 's' : ''} du corpus natif.`
        );
      }
      lines.push('');
      lines.push('------------------------------------------------------------');
      lines.push('');
    });
  }

  lines.push(
    isFf
      ? 'Yaltinaama e Pulaagu · Ɗemngal e Pinal Fulɓe.'
      : 'Exporté depuis Pulaagu · Langue & Culture Peules.'
  );

  // Prefix UTF-8 BOM so all text editors properly render ɓ, ɗ, ŋ, ɲ, ñ, ƴ
  const content = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerBlobDownload(blob, `pulaar-${sanitizeFilename(conv.title)}-${dateTag}.txt`);
}

export interface JsonExportSummary {
  filename: string;
  conversationsCount: number;
  messagesCount: number;
}

/**
 * Exports one or all conversations as a structured UTF-8 JSON (.json) backup file,
 * stripping transient UI flags while preserving full Pulaar Unicode orthography (ɓ, ɗ, ŋ, ɲ, ñ, ƴ).
 */
export function exportConversationsAsJson(
  conversations: Conversation[],
  options?: { singleConversation?: Conversation }
): JsonExportSummary {
  const targetList = options?.singleConversation ? [options.singleConversation] : conversations;
  const cleanedConversations = targetList.map((conv) => ({
    id: conv.id,
    title: conv.title,
    variantId: conv.variantId,
    createdAt: conv.createdAt,
    updatedAt: conv.updatedAt,
    messages: (conv.messages || []).map(({ streaming: _omitStreaming, ...msg }) => msg),
  }));

  const messagesCount = cleanedConversations.reduce(
    (acc, conv) => acc + conv.messages.length,
    0
  );

  const payload = {
    app: 'Pulaagu',
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    scope: options?.singleConversation ? 'active_conversation' : 'all_conversations',
    summary: {
      conversationsCount: cleanedConversations.length,
      messagesCount,
    },
    conversations: cleanedConversations,
  };

  const jsonContent = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
  const dateTag = new Date().toISOString().slice(0, 10);
  const filename = options?.singleConversation
    ? `pulaar-${sanitizeFilename(options.singleConversation.title)}-${dateTag}.json`
    : `pulaar-conversations-${dateTag}.json`;

  triggerBlobDownload(blob, filename);
  return {
    filename,
    conversationsCount: cleanedConversations.length,
    messagesCount,
  };
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const result: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      result.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          result.push(current);
          current = '';
        }
        // Handle single very long word/URL by slicing characters
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of Array.from(word)) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              result.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) {
      result.push(current);
    }
  }

  return result;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Packs an array of JPEG page byte buffers into a valid, spec-compliant
 * multi-page A4 PDF 1.4 binary with zero external dependencies.
 */
function buildPdfFromJpegPages(
  pages: { bytes: Uint8Array; widthPx: number; heightPx: number }[]
): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    offset += b.length;
  };

  // A4 dimensions in PDF points (72 dpi)
  const pageW = 595.28;
  const pageH = 841.89;

  // Object layout:
  // 1 = Catalog
  // 2 = Pages
  // For each page i (0..n-1):
  //   pageObjId    = 3 + i * 3
  //   contentObjId = 4 + i * 3
  //   imageObjId   = 5 + i * 3
  const totalObjects = 2 + pages.length * 3;
  const offsets: number[] = new Array(totalObjects + 1).fill(0);

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // 1: Catalog
  offsets[1] = offset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  const kidsRefs = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  offsets[2] = offset;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kidsRefs}] /Count ${pages.length} >>\nendobj\n`);

  pages.forEach((page, i) => {
    const pageObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const imageObjId = 5 + i * 3;
    const imgName = `/Im${i + 1}`;

    // Page object
    offsets[pageObjId] = offset;
    pushStr(
      `${pageObjId} 0 obj\n` +
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] ` +
        `/Resources << /XObject << ${imgName} ${imageObjId} 0 R >> >> ` +
        `/Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    // Content stream drawing the JPEG full-bleed on A4
    const streamCmd = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n${imgName} Do\nQ\n`;
    const streamBytes = encoder.encode(streamCmd);
    offsets[contentObjId] = offset;
    pushStr(
      `${contentObjId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`
    );
    pushBytes(streamBytes);
    pushStr('endstream\nendobj\n');

    // Image XObject (DCTDecode = raw JPEG)
    offsets[imageObjId] = offset;
    pushStr(
      `${imageObjId} 0 obj\n` +
        `<< /Type /XObject /Subtype /Image /Width ${page.widthPx} /Height ${page.heightPx} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\n` +
        `stream\n`
    );
    pushBytes(page.bytes);
    pushStr('\nendstream\nendobj\n');
  });

  // Cross-reference table
  const xrefStart = offset;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjects; id += 1) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Exports a conversation history as a multi-page styled A4 PDF (.pdf)
 * with native Unicode rendering of Pulaar orthography (ɓ, ɗ, ŋ, ɲ, ñ, ƴ).
 */
export async function exportConversationAsPdf(
  conv: Conversation,
  uiLanguage: UILanguage
): Promise<void> {
  const isFf = uiLanguage === 'ff';
  const variantLabel = getVariantDisplay(conv, uiLanguage);
  const exportedAt = formatDateTime(new Date().toISOString(), uiLanguage);

  // Wait briefly for loaded webfonts so Pulaar orthography (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) renders crisply
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready.catch(() => undefined),
      new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
    ]);
  }

  // High-resolution A4 canvas (150 DPI)
  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const MARGIN_X = 76;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const FOOTER_H = 74;
  const BOTTOM_LIMIT = PAGE_H - FOOTER_H - 28;
  const FONT_FAMILY =
    '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const renderedCanvases: HTMLCanvasElement[] = [];

  const createPageCanvas = (isFirstPage: boolean): {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    cursorY: number;
  } => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Impossible d’initialiser le rendu PDF.');
    }

    // Crisp off-white page surface
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    if (isFirstPage) {
      // Emerald branded header banner
      ctx.fillStyle = '#064E3B';
      ctx.fillRect(0, 0, PAGE_W, 186);

      // Gold accent strip
      ctx.fillStyle = '#D4AF37';
      ctx.fillRect(0, 186, PAGE_W, 6);

      // Brand name
      ctx.fillStyle = '#FDE047';
      ctx.font = `700 20px ${FONT_FAMILY}`;
      ctx.fillText('Pulaagu', MARGIN_X, 54);

      // Conversation title (clamped to 1-2 lines)
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 32px ${FONT_FAMILY}`;
      const titleLines = wrapCanvasText(ctx, conv.title || 'Conversation', CONTENT_W).slice(0, 2);
      titleLines.forEach((line, idx) => {
        ctx.fillText(line, MARGIN_X, 102 + idx * 38);
      });

      // Metadata line
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = `500 18px ${FONT_FAMILY}`;
      const metaText = `${variantLabel}  ·  ${exportedAt}  ·  ${conv.messages.length} ${
        isFf ? 'ɓatakuuje' : conv.messages.length > 1 ? 'messages' : 'message'
      }`;
      ctx.fillText(metaText, MARGIN_X, 166);

      renderedCanvases.push(canvas);
      return { canvas, ctx, cursorY: 226 };
    }

    // Continuation header on pages 2+
    ctx.fillStyle = '#064E3B';
    ctx.fillRect(0, 0, PAGE_W, 74);
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(0, 74, PAGE_W, 4);

    ctx.fillStyle = '#FDE047';
    ctx.font = `700 18px ${FONT_FAMILY}`;
    ctx.fillText('Pulaagu', MARGIN_X, 46);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = `600 18px ${FONT_FAMILY}`;
    const shortTitle = conv.title.length > 62 ? `${conv.title.slice(0, 59)}…` : conv.title;
    ctx.fillText(shortTitle, MARGIN_X + 115, 46);

    renderedCanvases.push(canvas);
    return { canvas, ctx, cursorY: 112 };
  };

  let { ctx, cursorY } = createPageCanvas(true);

  if (conv.messages.length === 0) {
    ctx.fillStyle = '#475569';
    ctx.font = `500 22px ${FONT_FAMILY}`;
    ctx.fillText(
      isFf ? 'Alaa ɓatakuure e ndee yeewtere.' : 'Aucun message dans cette conversation.',
      MARGIN_X,
      cursorY + 30
    );
  } else {
    const PAD_X = 28;
    const PAD_Y = 22;
    const HEADER_LINE_H = 30;
    const BODY_LINE_H = 32;
    const NOTE_LINE_H = 26;
    const TEXT_W = CONTENT_W - PAD_X * 2;

    for (const msg of conv.messages) {
      const isUser = msg.role === 'user';
      const sender = isUser ? (isFf ? 'Aan' : 'Vous') : 'Pulaagu';
      const time = formatDateTime(msg.createdAt, uiLanguage);

      ctx.font = `400 22px ${FONT_FAMILY}`;
      const allBodyLines = wrapCanvasText(ctx, msg.content.trim() || ' ', TEXT_W);

      const corpusNote =
        !isUser && msg.matchedCorpusCount && msg.matchedCorpusCount > 0
          ? isFf
            ? `Tuugnii e konnguɗi tabitinaaɗi ${msg.matchedCorpusCount} e korpus.`
            : `Appuyé par ${msg.matchedCorpusCount} entrée${msg.matchedCorpusCount > 1 ? 's' : ''} validée${msg.matchedCorpusCount > 1 ? 's' : ''} du corpus natif.`
          : '';

      // Slice long messages across pages cleanly if needed
      let lineStart = 0;
      let isFirstChunkOfMsg = true;

      while (lineStart < allBodyLines.length) {
        const minNeeded =
          PAD_Y * 2 + (isFirstChunkOfMsg ? HEADER_LINE_H + 8 : 0) + BODY_LINE_H * 2;
        if (cursorY + minNeeded > BOTTOM_LIMIT) {
          const next = createPageCanvas(false);
          ctx = next.ctx;
          cursorY = next.cursorY;
        }

        const headerBlockH = isFirstChunkOfMsg ? HEADER_LINE_H + 10 : 0;
        const availableForLines =
          BOTTOM_LIMIT - cursorY - PAD_Y * 2 - headerBlockH - (corpusNote ? NOTE_LINE_H + 10 : 0);
        const maxLinesHere = Math.max(1, Math.floor(availableForLines / BODY_LINE_H));
        const chunkLines = allBodyLines.slice(lineStart, lineStart + maxLinesHere);
        const isLastChunkOfMsg = lineStart + chunkLines.length >= allBodyLines.length;
        const noteBlockH = isLastChunkOfMsg && corpusNote ? NOTE_LINE_H + 12 : 0;

        const cardH = PAD_Y * 2 + headerBlockH + chunkLines.length * BODY_LINE_H + noteBlockH;

        // Card background & border
        drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, cardH, 16);
        ctx.fillStyle = isUser ? '#EEF4F1' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isUser ? '#C9DDD4' : '#DCE7E2';
        ctx.stroke();

        let textY = cursorY + PAD_Y;

        if (isFirstChunkOfMsg) {
          ctx.fillStyle = isUser ? '#064E3B' : '#92400E';
          ctx.font = `700 20px ${FONT_FAMILY}`;
          ctx.fillText(sender, MARGIN_X + PAD_X, textY + 18);

          ctx.fillStyle = '#64748B';
          ctx.font = `500 17px ${FONT_FAMILY}`;
          const timeW = ctx.measureText(time).width;
          ctx.fillText(time, MARGIN_X + CONTENT_W - PAD_X - timeW, textY + 18);

          textY += headerBlockH;
        }

        ctx.fillStyle = '#0F1F1A';
        ctx.font = `400 22px ${FONT_FAMILY}`;
        for (const line of chunkLines) {
          ctx.fillText(line, MARGIN_X + PAD_X, textY + 20);
          textY += BODY_LINE_H;
        }

        if (isLastChunkOfMsg && corpusNote) {
          ctx.fillStyle = '#065F46';
          ctx.font = `600 17px ${FONT_FAMILY}`;
          ctx.fillText(corpusNote, MARGIN_X + PAD_X, textY + 20);
        }

        cursorY += cardH + 18;
        lineStart += chunkLines.length;
        isFirstChunkOfMsg = false;
      }
    }
  }

  // Draw crisp footer & page numbers on every page
  const totalPages = renderedCanvases.length;
  const pageBuffers = renderedCanvases.map((canvas, idx) => {
    const pageCtx = canvas.getContext('2d')!;
    const footerY = PAGE_H - 36;

    pageCtx.strokeStyle = '#E2EBE6';
    pageCtx.lineWidth = 1.5;
    pageCtx.beginPath();
    pageCtx.moveTo(MARGIN_X, PAGE_H - FOOTER_H);
    pageCtx.lineTo(PAGE_W - MARGIN_X, PAGE_H - FOOTER_H);
    pageCtx.stroke();

    pageCtx.fillStyle = '#64748B';
    pageCtx.font = `500 16px ${FONT_FAMILY}`;
    pageCtx.fillText(
      isFf
        ? 'Pulaagu · Ɗemngal e Pinal Fulɓe'
        : 'Pulaagu · Langue & Culture Peules',
      MARGIN_X,
      footerY
    );

    const pageLabel = `${isFf ? 'Hello' : 'Page'} ${idx + 1} / ${totalPages}`;
    const pageLabelW = pageCtx.measureText(pageLabel).width;
    pageCtx.fillText(pageLabel, PAGE_W - MARGIN_X - pageLabelW, footerY);

    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    return {
      bytes: dataUrlToUint8Array(jpegDataUrl),
      widthPx: PAGE_W,
      heightPx: PAGE_H,
    };
  });

  const pdfBlob = buildPdfFromJpegPages(pageBuffers);
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerBlobDownload(pdfBlob, `pulaar-${sanitizeFilename(conv.title)}-${dateTag}.pdf`);
}
