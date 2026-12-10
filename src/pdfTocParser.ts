function decodePdfName(raw: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '#' && i + 2 < raw.length && /^[0-9a-fA-F]{2}$/.test(raw.slice(i + 1, i + 3))) {
      bytes.push(parseInt(raw.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(raw.charCodeAt(i));
    }
  }
  return Buffer.from(bytes).toString('utf8');
}

function safeDecodeUriComponent(val: string): string {
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

export interface PdfDestinationPageMap {
  totalPages: number;
  destToPage: Map<string, number>;
}

/**
 * Extracts exact 1-based page numbers for every named HTML anchor destination
 * from a Chromium-generated PDF buffer by walking /Catalog -> /Pages (/Kids) and /Dests.
 */
export function extractDestinationPageMap(pdfBuf: Buffer): PdfDestinationPageMap {
  const txt = pdfBuf.toString('latin1');
  const objs = new Map<number, string>();
  const objRe = /(\d+)\s+\d+\s+obj\b([\s\S]*?)endobj/g;
  let m: RegExpExecArray | null;
  while ((m = objRe.exec(txt)) !== null) {
    objs.set(Number(m[1]), m[2]);
  }

  let catalogBody = '';
  for (const body of objs.values()) {
    if (/\/Type\s*\/Catalog\b/.test(body)) {
      catalogBody = body;
      break;
    }
  }

  const pagesRef = catalogBody.match(/\/Pages\s+(\d+)\s+\d+\s+R/);
  const pageObjOrder = new Map<number, number>();
  if (pagesRef) {
    let pageNum = 0;
    const visited = new Set<number>();
    const visit = (objId: number) => {
      if (visited.has(objId)) return;
      visited.add(objId);
      const body = objs.get(objId);
      if (!body) return;
      if (/\/Type\s*\/Pages\b/.test(body)) {
        const kidsMatch = body.match(/\/Kids\s*\[([^\]]*)\]/);
        if (kidsMatch) {
          const refRe = /(\d+)\s+\d+\s+R/g;
          let rm: RegExpExecArray | null;
          while ((rm = refRe.exec(kidsMatch[1])) !== null) {
            visit(Number(rm[1]));
          }
        }
      } else if (/\/Type\s*\/Page\b/.test(body)) {
        pageNum++;
        pageObjOrder.set(objId, pageNum);
      }
    };
    visit(Number(pagesRef[1]));
  }

  const destToPage = new Map<string, number>();
  const recordDestEntries = (dictBody: string) => {
    const entryRe = /\/([^\s\/\[\]<>()]+)\s*\[\s*(\d+)\s+\d+\s+R\b/g;
    let dm: RegExpExecArray | null;
    while ((dm = entryRe.exec(dictBody)) !== null) {
      const pdfName = decodePdfName(dm[1]);
      const pNum = pageObjOrder.get(Number(dm[2]));
      if (pNum) {
        destToPage.set(pdfName, pNum);
        const uriDecoded = safeDecodeUriComponent(pdfName);
        if (uriDecoded !== pdfName) {
          destToPage.set(uriDecoded, pNum);
        }
      }
    }
  };

  const destsRef = catalogBody.match(/\/Dests\s+(\d+)\s+\d+\s+R/);
  if (destsRef) {
    const destBody = objs.get(Number(destsRef[1])) || '';
    recordDestEntries(destBody);
  } else {
    const inlineDests = catalogBody.match(/\/Dests\s*<<([\s\S]*?)>>/);
    if (inlineDests) {
      recordDestEntries(inlineDests[1]);
    }
  }

  return { totalPages: pageObjOrder.size, destToPage };
}
