import { ItemCountPipe } from './item-count.pipe';

describe('ItemCountPipe', () => {
  const pipe = new ItemCountPipe();

  it('uses the correct Polish forms for singular, few, and many', () => {
    expect(pipe.transform(1)).toBe('1 produkt');
    expect(pipe.transform(3)).toBe('3 produkty');
    expect(pipe.transform(5)).toBe('5 produktów');
  });

  it('uses the many form for teen numbers and the few form for larger matching counts', () => {
    expect(pipe.transform(12)).toBe('12 produktów');
    expect(pipe.transform(22)).toBe('22 produkty');
  });
});
