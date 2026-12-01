/**
 * Identité du projet. Modifier ici uniquement : les documents et les mentions légales
 * se mettent à jour automatiquement.
 */
export interface Brand {
  projectName: string;
  authorName: string;
  developerCredit: string;
  siteUrl: string;
  disclaimer: string;
}

export const BRAND: Brand = {
  projectName: 'ASTRAEA',
  authorName: 'Maître Folly Valère TOSSOU',
  developerCredit: 'Plateforme développée par Précieux Trésor TOSSOU',
  siteUrl: 'https://mon-horoscope.vercel.app/',
  disclaimer:
    'Contenu proposé à titre de divertissement. Il ne constitue ni un conseil médical, ni un conseil financier, ni un conseil juridique.',
};
