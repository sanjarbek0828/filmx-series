/** Qidiruv uchun matnni normallashtiradi: kichik harf va turli xil apostroflar (o‘ o' oʻ) bitta ko'rinishga keltiriladi. */
export function norm(s: string | undefined | null): string {
  return (s || '').toLowerCase().replace(/[‘’ʻʼ`´′]/g, "'").trim();
}

/** Scraper'dan kelgan davomiylikdagi ruscha/inglizcha qisqartmalarni o'zbekchaga o'giradi. */
export function fmtDuration(s?: string): string {
  if (!s) return '';
  return s.replace(/(^|\s)ч\.?(?=\s|$)/g, '$1soat').replace(/мин\.?/g, 'daq').replace(/\bmin\b/gi, 'daq').replace(/\s+/g, ' ').trim();
}
