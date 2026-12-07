// Дэлгүүр хуудасны давтагддаг хэв маяг (хуучин shop.css-ийн .s-eyebrow, гарчиг, .s-specs, em).

/** Жижиг гарчиг: 12px, тод, зайтай (өнгөгүй) */
export const S_EYEBROW_BASE = 'text-[12px] font-bold leading-[19.2px] tracking-[.13em]';
/** Цайвар дэвсгэр дээрх жижиг гарчиг */
export const S_EYEBROW = `${S_EYEBROW_BASE} text-[#5a6e5b]`;

/** Бүх гарчгийн суурь (жин, үсгийн зай). Хэмжээг тухайн газар нь нэмнэ. */
export const S_TITLE_BASE = 'font-medium tracking-[-.045em]';
export const S_TITLE = `${S_TITLE_BASE} text-[#243f35]`;
/** Гарчгийн өнгөт хэсэг */
export const S_ACCENT = 'text-[#7d906c]';

/** Гол санааг илэрхийлэх хэллэг Lora налуугаар */
export const S_EM = 'font-serif text-[1.06em] font-normal italic text-[#5f7a52]';

/** Үзүүлэлтийн жижиг хайрцгууд (ном, дэвтэр ижил) */
export const S_SPECS = 'flex flex-wrap gap-2';
export const S_SPEC = 'rounded-[8px] border border-[#cad6c1] px-[10px] py-[3px] text-[11px] leading-[20.35px] text-[#6a7e60]';

/** Томруулах тэмдэг (галерей ба дотор хуудасны карт) */
export const S_ZOOM_MARK = 's-zoom-mark absolute right-[14px] bottom-[14px] grid h-[34px] w-[34px] place-items-center rounded-full bg-[rgba(255,254,245,.93)] text-[#2e4938] shadow-[0_2px_8px_rgba(36,63,53,.12)] transition-[background-color,color] duration-200 ease-[ease]';
