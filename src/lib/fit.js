const KIND = { 'غذا و کافه': 'غذا', سفر: 'سفر', زیبایی: 'زیبایی' };
const COUNT = { یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6 };

/** How well an offer suits a blogger, out of 100, with the reasons behind it. */
export function fit(offer, me, busy) {
  const kind = KIND[me.kind];
  const ratio = Number(me.fans) / 1000 / offer.fans;
  const work = offer.ask.split(' ').reduce((a, w) => a + (COUNT[w] || 0), 0);
  const parts = [
    !kind
      ? [20, true, 'سبک زندگی با همه دسته‌ها جور است']
      : offer.kind === kind
        ? [30, true, 'هم‌دسته توست']
        : [5, false, 'دسته‌اش با تو فرق دارد'],
    offer.city === 'سراسری'
      ? [20, true, 'به همه شهرها می‌رسد']
      : offer.city === me.city
        ? [20, true, 'در شهر خودت است']
        : [5, false, 'در شهر دیگری است'],
    ratio >= 2
      ? [20, true, 'فالوورت خیلی بیشتر از حداقل است']
      : ratio >= 1
        ? [Math.round(10 + 10 * (ratio - 1)), true, 'فالوورت از حداقل بیشتر است']
        : [0, false, 'فالوورت از حداقل کمتر است'],
    busy.includes(offer.iso) ? [0, false, 'آن روز قرار دیگری داری'] : [15, true, 'آن روز آزادی'],
    work <= 1 ? [15, true, 'کارش سبک است'] : work <= 3 ? [15 - (work - 1) * 3, true, 'کارش متوسط است'] : [4, false, 'کارش زیاد است'],
  ];
  return { score: parts.reduce((a, p) => a + p[0], 0), why: parts.map(([, ok, text]) => ({ ok, text })) };
}
