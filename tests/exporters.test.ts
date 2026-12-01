import { describe, expect, it } from 'vitest';
import { BRAND } from '../src/config/brand';
import { ZODIAC_SIGNS } from '../src/data/zodiac';
import { buildDocumentModel } from '../src/lib/exporters/model';
import { toAsciiSlug, toPdfSafe } from '../src/lib/exporters/text';
import type { DailyReading, MonthlyReading } from '../src/types';

const block = (text: string, score = 70) => ({ text, score });
const meta = { degraded: false, houses: {}, moonSign: 'Lion' };

const daily = {
  amour: block('Phrase amour.', 80),
  travail: block('Phrase travail.', 60),
  argent: block('Phrase argent.', 55),
  sante: block('Phrase santé.', 75),
  conseil: 'Conseil un. Conseil deux.',
  headline: 'La Lune traverse le Lion.',
  meta,
} as unknown as DailyReading;

const monthly = { ...daily, meta: { ...meta, mercuryRetrograde: false } } as unknown as MonthlyReading;
const gemeaux = ZODIAC_SIGNS.find((s) => s.id === 'gemeaux')!;
const lion = ZODIAC_SIGNS.find((s) => s.id === 'lion')!;

describe('modèle de document', () => {
  it('reprend le nom du projet, l’auteur et les quatre rubriques', () => {
    const m = buildDocumentModel(daily, {
      kind: 'daily', sign: lion, periodLabel: '1 décembre 2026', periodKey: '2026-12-01', brand: BRAND,
    });
    expect(m.project).toBe(BRAND.projectName);
    expect(m.author).toBe('Maître Folly Valère TOSSOU');
    expect(m.sections).toHaveLength(4);
    expect(m.sections.map((s) => s.score)).toEqual([80, 60, 55, 75]);
    expect(m.title).toContain('Lion');
  });

  it('place l’auteur et le site à gauche, le crédit du développeur à droite', () => {
    const m = buildDocumentModel(daily, {
      kind: 'daily', sign: lion, periodLabel: 'x', periodKey: '2026-12-01', brand: BRAND,
    });
    expect(m.conseil).toBe('Conseil un. Conseil deux.');
    expect(m.conseilTitle).toBe('Conseil du jour');
    expect(m.footerLeft).toContain('Auteur : Maître Folly Valère TOSSOU');
    expect(m.footerLeft).toContain(BRAND.siteUrl);
    expect(m.footerRight).toEqual([BRAND.developerCredit]);
  });

  it('n’affiche pas la mention de divertissement dans le pied de page', () => {
    const m = buildDocumentModel(daily, {
      kind: 'daily', sign: lion, periodLabel: 'x', periodKey: '2026-12-01', brand: BRAND,
    });
    const allFooter = [...m.footerLeft, ...m.footerRight].join(' ');
    expect(allFooter).not.toContain(BRAND.disclaimer);
  });

  it('nom de fichier sans accents ni espaces, mensuel distinct du quotidien', () => {
    const d = buildDocumentModel(daily, {
      kind: 'daily', sign: gemeaux, periodLabel: 'x', periodKey: '2026-12-01', brand: BRAND,
    });
    expect(d.fileBase).toBe('ASTRAEA_Horoscope_Gemeaux_2026-12-01');
    const mo = buildDocumentModel(monthly, {
      kind: 'monthly', sign: lion, periodLabel: 'décembre 2026', periodKey: '2026-12', brand: BRAND,
    });
    expect(mo.fileBase).toBe('ASTRAEA_Tendances_Lion_2026-12');
    expect(mo.conseilTitle).toBe('Conseil du mois');
  });

  it('signale une lecture provisoire', () => {
    const provisional = { ...daily, meta: { ...meta, degraded: true } } as unknown as DailyReading;
    const m = buildDocumentModel(provisional, {
      kind: 'daily', sign: lion, periodLabel: 'x', periodKey: '2026-12-01', brand: BRAND,
    });
    expect(m.provisional).toBe(true);
  });
});

describe('texte', () => {
  it('supprime les accents des noms de fichiers', () => {
    expect(toAsciiSlug('Gémeaux')).toBe('Gemeaux');
    expect(toAsciiSlug('Projet Élan Œuvre')).toBe('Projet_Elan_OEuvre');
  });

  it('adapte le texte aux polices PDF sans perdre les accents français', () => {
    expect(toPdfSafe('L’œuvre « fragile »…')).toBe('L\'oeuvre « fragile »...');
    expect(toPdfSafe('Élan é à ç')).toBe('Élan é à ç');
  });

  it('convertit les symboles du profil (′, →, –) au lieu de les remplacer par « ? »', () => {
    expect(toPdfSafe('11°05′')).toBe("11°05'");
    expect(toPdfSafe('Lune → Soleil')).toBe('Lune -> Soleil');
    expect(toPdfSafe('2026 – 2027')).toBe('2026 - 2027');
  });
});

describe('score optionnel (profil)', () => {
  it('accepte une section sans score', () => {
    const section: { title: string; score?: number; text: string } = { title: 'Qualités', text: 'Calme · Fiable' };
    expect(section.score).toBeUndefined();
    const heading = section.score === undefined ? section.title : `${section.title} : ${section.score} %`;
    expect(heading).toBe('Qualités');
  });
});
