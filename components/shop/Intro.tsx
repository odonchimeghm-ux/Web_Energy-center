// Дэлгүүрийн нүүр: том гарчиг, баруун талд товч тайлбар ба доорх хэсгүүд рүү очих 2 холбоос.
import SplitHeading from '@/components/site/SplitHeading';
import { S_ACCENT, S_EYEBROW, S_TITLE } from './type';

const TAGS = [
  { href: '#book', label: 'Ном' },
  { href: '#journal', label: 'Зорилгын дэвтэр' }
];

export default function Intro() {
  return (
    <section className="wrap-1160 grid grid-cols-[1fr_auto] gap-x-8 pt-[52px] max-md:grid-cols-1 max-sm:pt-8" aria-labelledby="s-intro-title">
      {/* Ганц жижиг гарчиг, гарчигтай нэг шулуунд */}
      <p className={`${S_EYEBROW} col-span-full`}>ЭНЕРЖИ · ДЭЛГҮҮР</p>
      <SplitHeading
        as="h1"
        id="s-intro-title"
        className={`${S_TITLE} mt-[26px] text-[length:clamp(36px,5vw,68px)] leading-[1.12] max-sm:mt-[18px]`}
      >
        Өөрийгөө ойлгох.<br /><span className={S_ACCENT}>Өдөр тутмаа бүтээх.</span>
      </SplitHeading>
      <div className="mt-[30px] self-stretch border-l border-[#d3dccc] pl-[29px] text-[16px] leading-[29.6px] text-[#647367] max-md:mt-6">
        <p className="md:whitespace-nowrap">
          Унших, анзаарах, тэмдэглэх.<br />Өөрийгөө жинхэнээсээ хайрлах энгийн дадлуудыг<br className="max-md:hidden" /> өдөр тутмын амьдралдаа шингээгээрэй.
        </p>
        <ul className="mt-[18px] flex flex-wrap gap-2" aria-label="Бүтээгдэхүүн">
          {TAGS.map((t) => (
            <li key={t.href}>
              {/* ↓ сум — доорх хэсэгтэй холбогдсон холбоос */}
              <a
                className="group inline-flex items-center gap-[6px] rounded-full border border-[#cdd7c5] bg-[rgba(255,255,255,.31)] py-1 pr-[13px] pl-[15px] text-[12px] leading-[22.2px] text-[#243f35] transition-[background-color,border-color] duration-200 ease-[ease] hover:border-[#9dac95] hover:bg-white"
                href={t.href}
              >
                {t.label} <span className="text-[#7d906c] transition-transform duration-200 ease-[ease] group-hover:translate-y-[2px]" aria-hidden="true">↓</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
