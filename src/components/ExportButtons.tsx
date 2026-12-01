import React, { useState } from 'react';
import { FileDown, FileText, Loader2 } from 'lucide-react';
import { BRAND } from '../config/brand';
import { buildDocumentModel, type ExportKind } from '../lib/exporters/model';
import type { DailyReading, MonthlyReading, ZodiacSign } from '../types';

interface ExportButtonsProps {
  reading: DailyReading | MonthlyReading;
  kind: ExportKind;
  sign: ZodiacSign;
  /** Libellé lisible de la période, ex. « mardi 1 décembre 2026 » ou « décembre 2026 » */
  periodLabel: string;
  /** Clé stable pour le nom de fichier, ex. « 2026-12-01 » ou « 2026-12 » */
  periodKey: string;
}

type ExportFormat = 'pdf' | 'word';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-xs transition disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

export default function ExportButtons({ reading, kind, sign, periodLabel, periodKey }: ExportButtonsProps) {
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [error, setError] = useState<string>('');

  const handleExport = async (format: ExportFormat) => {
    if (busy) return;
    setBusy(format);
    setError('');
    try {
      const model = buildDocumentModel(reading, {
        kind,
        sign,
        periodLabel,
        periodKey,
        brand: BRAND,
      });

      // Import dynamique : les bibliothèques d'export ne sont chargées qu'au clic.
      if (format === 'pdf') {
        const { exportPdf } = await import('../lib/exporters/pdf');
        await exportPdf(model);
      } else {
        const { exportDocx } = await import('../lib/exporters/word');
        await exportDocx(model);
      }
    } catch (err) {
      console.error('Échec de l’export', err);
      setError('La génération du document a échoué. Réessayez, ou essayez un autre navigateur.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
        <button
          type="button"
          onClick={() => handleExport('pdf')}
          disabled={busy !== null}
          aria-label="Télécharger mes prévisions en PDF"
          aria-busy={busy === 'pdf'}
          className={`${BASE_CLASSES} bg-rose-700 hover:bg-rose-800 focus-visible:ring-rose-600`}
        >
          {busy === 'pdf' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileDown size={16} aria-hidden="true" />}
          MES PRÉVISIONS EN PDF
        </button>

        <button
          type="button"
          onClick={() => handleExport('word')}
          disabled={busy !== null}
          aria-label="Télécharger mes prévisions en Word"
          aria-busy={busy === 'word'}
          className={`${BASE_CLASSES} bg-sky-700 hover:bg-sky-800 focus-visible:ring-sky-600`}
        >
          {busy === 'word' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileText size={16} aria-hidden="true" />}
          MES PRÉVISIONS EN WORD
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
}
