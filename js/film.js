// Film-Modus „Köln im Wandel“ als reine Zustandsmaschine: aus → halt (Impulsfrage, wartet auf „Weiter“) → … → ende.
export const FILM_AUS = Object.freeze({ modus: 'aus', index: -1 });

export function filmSchritt(z, ereignis, anzahl) {
  if (ereignis === 'stop' || ereignis === 'modulwechsel') return FILM_AUS;
  if (ereignis === 'start') return { modus: 'halt', index: 0 };
  if (ereignis === 'weiter' && z.modus === 'halt') return z.index < anzahl - 1 ? { modus: 'halt', index: z.index + 1 } : { modus: 'ende', index: z.index };
  return z;
}
