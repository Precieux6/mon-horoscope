import type { Brand } from '../../config/brand';
import type { NameProfile, ProfileResult } from '../profile';
import type { DocModel, DocSection } from './model';
import { toAsciiSlug } from './text';

export interface ProfileExportOptions {
  /** Nom saisi par l'utilisateur */
  name: string;
  /** Date de naissance au format ISO, si elle a été saisie */
  birthISO?: string;
  /** Date de génération lisible, ex. « mardi 1 décembre 2026 » */
  generatedLabel: string;
  /** Clé de date pour le nom de fichier, ex. « 2026-12-01 » */
  generatedKey: string;
  brand: Brand;
}

const formatBirth = (iso: string): string =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

const footerFor = (brand: Brand) => ({
  footerLeft: [`Auteur : ${brand.authorName}`, brand.siteUrl],
  footerRight: [brand.developerCredit],
});

const buildFileBase = (brand: Brand, name: string, key: string): string =>
  [toAsciiSlug(brand.projectName), 'Profil', toAsciiSlug(name) || 'Nom', key].join('_');

/** Document complet pour un profil calculé à partir de la date et du nom. */
export function buildProfileDocumentModel(p: ProfileResult, o: ProfileExportOptions): DocModel {
  const year = new Date().getFullYear();
  const n = p.numerology;
  const a = p.analysis;

  const sections: DocSection[] = [
    {
      title: 'Signes astrologiques',
      text: `Signe tropical : ${p.tropical.sign.name} (${p.tropical.sign.dates}). Signe sidéral : ${p.sign.name} (${p.sign.dates}). ${p.dominantPlanet}`,
    },
    { title: 'Chemin de vie', text: `${n.lifePathText} ${n.details.lifePath}`.trim() },
    { title: "Nombre d'expression", text: `${n.expressionText} ${n.details.expression}`.trim() },
    { title: 'Élan spirituel (âme)', text: `${n.soulText} ${n.details.soul}`.trim() },
    { title: 'Nombre intime', text: `${n.intimateText} ${n.details.intimate}`.trim() },
    {
      title: `Année personnelle (${year}) · ${n.personalYearLabel}`,
      text: `${n.personalYearText} ${n.details.personalYear}`.trim(),
    },
    { title: 'Inclusion et maturité', text: `${n.inclusionText} ${n.maturityText}`.trim() },
    { title: 'Top 10 qualités', text: p.qualities.join(' · ') },
    { title: 'Top 10 défauts', text: p.flaws.join(' · ') },
    { title: "Domaines d'excellence", text: p.excellenceDomains.join(' · ') },
    {
      title: 'Analyse croisée',
      text: [...a.convergences.map((c) => c.text), ...a.tensions, ...a.portrait, ...a.pitfalls].join(' '),
    },
    {
      title: `Plan d'action : ${a.planMonth}`,
      text: a.plan.map((w) => `${w.title}. ${w.text}`).join(' '),
    },
    { title: 'Habitudes quotidiennes', text: a.daily.join(' · ') },
    { title: 'Fiche de calcul', text: a.sheet.join(' · ') },
  ];

  return {
    title: `Profil astrologique et numérologique – ${o.name}`,
    subtitle: o.birthISO
      ? `Né(e) le ${formatBirth(o.birthISO)} · Généré le ${o.generatedLabel}`
      : `Profil établi à partir du nom · Généré le ${o.generatedLabel}`,
    headline: `Signe sidéral ${p.sign.name} · Signe tropical ${p.tropical.sign.name}`,
    project: o.brand.projectName,
    author: o.brand.authorName,
    sections,
    conseilTitle: 'Synthèse astrologique & numérologique',
    conseil: n.summaryText,
    ...footerFor(o.brand),
    provisional: false,
    fileBase: buildFileBase(o.brand, o.name, o.generatedKey),
  };
}

/** Document pour un profil établi à partir du seul nom. */
export function buildNameProfileDocumentModel(p: NameProfile, o: ProfileExportOptions): DocModel {
  const sections: DocSection[] = [
    { title: "Nombre d'expression", text: `${p.expressionText} ${p.expressionDetail}`.trim() },
    { title: 'Élan spirituel (âme)', text: `${p.soulText} ${p.soulDetail}`.trim() },
    { title: 'Nombre intime', text: `${p.intimateText} ${p.intimateDetail}`.trim() },
    { title: 'Qualités', text: p.qualities.join(' · ') },
    { title: 'Points de vigilance', text: p.flaws.join(' · ') },
    { title: "Domaines d'excellence", text: p.excellenceDomains.join(' · ') },
    { title: 'Inclusion et maturité', text: p.inclusionText },
  ];

  return {
    title: `Profil numérologique – ${o.name}`,
    subtitle: `Profil établi à partir du nom · Généré le ${o.generatedLabel}`,
    headline: 'Ajoutez une date de naissance pour obtenir votre signe astrologique.',
    project: o.brand.projectName,
    author: o.brand.authorName,
    sections,
    conseilTitle: 'Signature cabalistique',
    conseil: p.cabal.keyPhrase,
    ...footerFor(o.brand),
    provisional: false,
    fileBase: buildFileBase(o.brand, o.name, o.generatedKey),
  };
}
