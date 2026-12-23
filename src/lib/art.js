import cafe from '../assets/cafe-dark.jpg';
import cafeLight from '../assets/cafe-light.jpg';
import hotel from '../assets/hotel-dark.jpg';
import hotelLight from '../assets/hotel-light.jpg';
import beauty from '../assets/beauty-dark.jpg';
import beautyLight from '../assets/beauty-light.jpg';
import table from '../assets/table-dark.jpg';
import tableLight from '../assets/table-light.jpg';
import breakfast from '../assets/breakfast-dark.jpg';
import breakfastLight from '../assets/breakfast-light.jpg';
import pastry from '../assets/pastry-dark.jpg';
import pastryLight from '../assets/pastry-light.jpg';
import rose from '../assets/rose-dark.jpg';
import roseLight from '../assets/rose-light.jpg';
import qeshm from '../assets/qeshm-dark.jpg';
import qeshmLight from '../assets/qeshm-light.jpg';
import tea from '../assets/tea-dark.jpg';
import teaLight from '../assets/tea-light.jpg';

/** Pictures are named by what they show. Each has a twin for the light mode, which `Pic` swaps in. */
export const art = { cafe, hotel, beauty, table, breakfast, pastry, rose, qeshm, tea };
export const twin = new Map([
  [cafe, cafeLight],
  [hotel, hotelLight],
  [beauty, beautyLight],
  [table, tableLight],
  [breakfast, breakfastLight],
  [pastry, pastryLight],
  [rose, roseLight],
  [qeshm, qeshmLight],
  [tea, teaLight],
]);
