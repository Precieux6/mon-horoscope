/** Nom de fichier sans accents, sans espaces ni caractères spéciaux. */
export function toAsciiSlug(input: string): string {
  return input
    .replace(/Œ/g, 'OE')
    .replace(/œ/g, 'oe')
    .replace(/Æ/g, 'AE')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Adapte le texte aux polices PDF standard (WinAnsi).
 * Les guillemets « » et les accents français sont conservés.
 * Les symboles courants du profil (′, →, –, —) sont convertis plutôt que remplacés par « ? ».
 */
export function toPdfSafe(input: string): string {
  return input
    .replace(/[’‘′]/g, "'")
    .replace(/[“”″]/g, '"')
    .replace(/…/g, '...')
    .replace(/[–—]/g, '-')
    .replace(/→/g, '->')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .replace(/[^\x00-\xFF]/g, '?');
}
