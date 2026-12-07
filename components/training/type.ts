// Сургалт хуудасны давтагддаг үсгийн хэв маяг (хуучин training.css-ийн .t-eyebrow, .t-h2, .t-link).

/** Бүх жижиг гарчиг: 12px, тод, зайтай. Өнгийг тухайн газар нь нэмнэ. */
export const T_EYEBROW = 'text-[12px] font-bold leading-[21px] tracking-[.11em]';
/** Цайвар дэвсгэр дээрх жижиг гарчиг */
export const T_EYEBROW_LIGHT = `${T_EYEBROW} text-[#70876c]`;

/** Хэсгийн том гарчиг; өнгөт хэсэг нь T_ACCENT span */
export const T_H2 = 'pt-5 text-[length:clamp(34px,4.2vw,49px)] font-semibold leading-[1.4] tracking-[-.035em] text-[#193e33]';
export const T_ACCENT = 'text-[#73936b]';
/** Бараан дэвсгэр дээрх гарчгийн өнгөт хэсэг */
export const T_ACCENT_ON_DARK = 'text-[#e5ffc0]';

/** Доогуур зураастай текст холбоос */
const T_LINK_BASE = 'inline-flex items-center gap-[6px] border-b pb-1 text-[13px] leading-[22.75px] transition-[color,border-color] duration-200 ease-[ease]';
export const T_LINK = `${T_LINK_BASE} border-[#b3c4a6] text-[#627a58] hover:border-[#193e33] hover:text-[#193e33]`;
export const T_LINK_LIGHT = `${T_LINK_BASE} border-[rgba(230,242,229,.55)] text-[#e6f2e5] hover:border-white hover:text-white`;
