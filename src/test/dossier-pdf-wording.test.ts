import { describe, expect, it } from 'vitest';
import {
  PDFArray,
  PDFDocument,
  PDFRawStream,
  decodePDFRawStream,
} from 'pdf-lib';
import { caseDossierEvidenceSections } from '@/lib/dossier-sections';
import { makeDossierPdf } from '@/lib/pdf-export';
import { en } from '@/locales/en';
import { fr } from '@/locales/fr';
import { extraEn, extraFr } from '@/locales/extra';

const REASON = 'Fictional registration evidence inconsistent with declared activity / Pièce fictive incohérente avec l’activité déclarée.';
const ADDRESS = '17 Imaginary Lantern Lane, Fictional Harbor, US (synthetic mailing address)';

function fixture(reference: 'NW-2026-018' | 'NW-2026-020') {
  const rejected = reference === 'NW-2026-020';
  return {
    merchant: {
      facts: rejected
        ? { address: '11 impasse des Mirages, 13210 Mirages-en-Provence, France', note_en: 'Rejected after independent review.', note_fr: 'Refus après revue indépendante.' }
        : { address: ADDRESS, note_en: 'FATCA/CRS mismatch.', note_fr: 'Incohérence FATCA / CRS.' },
      registration_number: rejected ? 'FR-2026-020' : 'FR-2026-018',
      risk: rejected ? 'high' : 'medium',
      expected_volume: 25_000,
    },
    documents: rejected
      ? [{ type: 'register', person_id: null, status: 'rejected', issue_date: '2026-11-01', reason: REASON }]
      : [],
    persons: [],
  };
}

async function generatedText(reference: 'NW-2026-018' | 'NW-2026-020', language: 'en' | 'fr') {
  const translations = language === 'fr' ? { ...extraEn, ...en, ...extraFr, ...fr } : { ...extraEn, ...en };
  const t = (key: string) => (translations as Record<string, string>)[key] ?? key;
  const sections = caseDossierEvidenceSections({
    ...fixture(reference),
    language,
    t,
    docLabel: (type) => t(type === 'address' ? 'proof_address' : type === 'tax' ? 'taxDoc' : type),
  });
  const blob = await makeDossierPdf(reference, reference, language === 'fr' ? 'Simulateur de formation' : 'Synthetic training only', sections, {
    facts: [],
    contents: t('pdf_contents'),
    generated: t('pdf_generated'),
    watermark: t('pdf_watermark'),
  });
  const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
  const pdf = await PDFDocument.load(bytes);
  const decoder = new TextDecoder('windows-1252');
  const text: string[] = [];

  for (const page of pdf.getPages()) {
    const contents = page.node.Contents();
    const objects = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
    for (const object of objects) {
      const stream = pdf.context.lookup(object);
      if (!(stream instanceof PDFRawStream)) continue;
      const commands = decoder.decode(decodePDFRawStream(stream).decode());
      for (const match of commands.matchAll(/<([0-9A-Fa-f]+)> Tj/g)) {
        const hex = match[1]!;
        const bytes = new Uint8Array(hex.match(/.{2}/g)!.map((pair) => Number.parseInt(pair, 16)));
        text.push(decoder.decode(bytes));
      }
    }
  }
  return text.join(' ').replace(/\s+/g, ' ');
}

describe('dossier PDF wording regressions', () => {
  it('shows the corrected NW-2026-020 document reason in English', async () => {
    const text = await generatedText('NW-2026-020', 'en');
    expect(text).toContain('Fictional registration evidence inconsistent with declared activity');
    expect(text).not.toContain('Pièce fictive incohérente');
  });

  it('shows the corrected NW-2026-020 document reason in French', async () => {
    const text = await generatedText('NW-2026-020', 'fr');
    expect(text).toContain('Pièce fictive incohérente avec l’activité déclarée.');
    expect(text).not.toContain('avec activité déclarée');
    expect(text).not.toContain('Fictional registration evidence inconsistent with declared activity');
  });

  it('shows the fictional NW-2026-018 mailing address in English', async () => {
    const text = await generatedText('NW-2026-018', 'en');
    expect(text).toContain(`${ADDRESS}`);
    expect(text).not.toContain('(adresse postale fictive)');
  });

  it('shows the fictional NW-2026-018 mailing address in French', async () => {
    const text = await generatedText('NW-2026-018', 'fr');
    expect(text).toContain('17 Imaginary Lantern Lane, Fictional Harbor, US (adresse postale fictive)');
    expect(text).not.toContain('(synthetic mailing address)');
  });
});
