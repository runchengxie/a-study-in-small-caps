import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sellComparison} from '../src/lib/book-figures.ts';
const book=JSON.parse(readFileSync('public/evidence/execution-costs.json','utf8')).static;
test('sell comparison preserves order and rejects duplicate or inconsistent evidence',()=>{
  const reversed={...book,rows:book.rows.toReversed()};
  const [one,ten]=sellComparison(reversed);
  assert.deepEqual([one.cost.count,ten.cost.count],[207415,31520]);
  assert.throws(()=>sellComparison({...book,rows:[...book.rows,one]}));
  assert.throws(()=>sellComparison({...book,books:book.books+1}));
  assert.throws(()=>sellComparison({...book,rows:[ten]}));
  assert.throws(()=>sellComparison({...book,rows:[ten,{...one,coverage:null}]}));
});
