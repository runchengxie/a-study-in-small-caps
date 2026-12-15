type Book = {
  days: number[];
  books: number;
  rows: {side: string; notionalCNY: number; coverage: number; cost: {count: number}}[];
};

// Both the article and exported figures use the same denominator and order.
export function sellComparison(book: Book) {
  if (!Number.isSafeInteger(book.books) || book.books <= 0 || !book.days.length)
    throw new Error('Missing snapshot sample');
  return [1_000_000, 10_000_000].map(amount => {
    const rows = book.rows.filter(r => r.side === 'sell' && r.notionalCNY === amount);
    const row = rows[0];
    if (rows.length !== 1 || !Number.isFinite(row.coverage) ||
        row.coverage < 0 || row.coverage > 1 || !Number.isInteger(row.cost.count) ||
        Math.abs(row.cost.count / book.books - row.coverage) > 1e-12)
      throw new Error('Inconsistent sell coverage for ' + amount);
    return row;
  });
}

export const figurePages = ['bookCover','bookData','bookBoundary'] as const;
export const figureId = (language:string, page:number) => 'INV-007-' + language + '-' + page;
