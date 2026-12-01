import type { Brand } from '../../config/brand';
import type { DailyReading, MonthlyReading, ZodiacSign } from '../../types';
import { toAsciiSlug } from './text';

export type ExportKind = 'daily' | 'monthly';

export interface ExportOptions {
  kind: ExportKind;
  sign: ZodiacSign;
  /** Libellé lisible de la période, ex. « mardi 1 décembre 2026 » ou « décembre 2026 » */
  periodLabel: string;
  /** Clé stable pour le nom du fichier, ex. « 2026-12-01 » ou « 2026-12 » */
  periodKey: string;
  brand: Brand;
}

export interface DocSection {
  title: string;
  /** Présent pour les horoscopes (pourcentage affiché), absent pour les profils */
  score?: number;
  text: string;
}

export interface DocModel {
  title: string;
  subtitle: string;
  headline: string;
  project: string;
  author: string;
  sections: DocSection[];
  conseilTitle: string;
  conseil: string;
  /** Pied de page, colonne gauche : auteur et site */
  footerLeft: string[];
  /** Pied de page, colonne droite : crédit du développeur */
  footerRight: string[];
  provisional: boolean;
  fileBase: string;
}

const CATEGORIES = [
  { key: 'amour', label: 'Amour & relations' },
  { key: 'travail', label: 'Travail & carrière' },
  { key: 'argent', label: 'Argent & finances' },
  { key: 'sante', label: 'Santé & vitalité' },
] as const;

/** Construit le document à partir d'une lecture déjà calculée : le fichier reprend exactement ce qui est affiché. */
export function buildDocumentModel(
  reading: DailyReading | MonthlyReading,
  opts: ExportOptions,
): DocModel {
  const isDaily = opts.kind === 'daily';
  const { sign, brand } = opts;

  return {
    title: isDaily ? `Horoscope du jour – ${sign.name}` : `Tendances du mois – ${sign.name}`,
    subtitle: `${opts.periodLabel} · ${sign.dates} · Élément ${sign.element}`,
    headline: reading.headline,
    project: brand.projectName,
    author: brand.authorName,
    sections: CATEGORIES.map((c) => ({
      title: c.label,
      score: reading[c.key].score,
      text: reading[c.key].text,
    })),
    conseilTitle: isDaily ? 'Conseil du jour' : 'Conseil du mois',
    conseil: reading.conseil,
    footerLeft: [
      `Auteur : ${brand.authorName}`,
      brand.siteUrl,
    ],
    footerRight: [brand.developerCredit],
    provisional: reading.meta.degraded,
    fileBase: [
      toAsciiSlug(brand.projectName),
      isDaily ? 'Horoscope' : 'Tendances',
      toAsciiSlug(sign.name),
      opts.periodKey,
    ].join('_'),
  };
}
