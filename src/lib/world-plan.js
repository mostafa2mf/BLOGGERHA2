/** How many of each piece the requirements ask for. */
export function planOf(text = '') {
  const part = text.split('\n\nجزئیات برنامه:\n')[1] || '';
  const num = (name, or) => Number(part.match(new RegExp(name.replace(/[()]/g, '\\$&') + ': (\\d{1,3})'))?.[1] ?? or);
  return { stories: num('تعداد استوری', 0), reels: num('تعداد ریلز', 0), posts: num('تعداد پست', 0), days: num('مهلت انتشار (روز)', 7) };
}
