// Далайн дэвсгэр: "Номтой терапи" танилцуулга ба 90 минутын хөтөлбөр (30 + 60).
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import CountUp from '@/components/site/CountUp';
import { M_ACCENT, M_BR, M_EYEBROW, M_TITLE } from './type';

const STEPS = [
  {
    min: 30,
    time: 'ЭХНИЙ 30 МИНУТ',
    title: 'Номын сэдвээр ярилцана.',
    text: ['Сонгосон номын гол санаа, төрсөн асуулт, өөрийн амьдралтай', 'холбогдсон зүйлээ хэлэлцэнэ. Уулзалтын ном, унших хэсгийн', 'мэдээллийг оролцогчдод урьдчилан хүргэнэ.']
  },
  {
    min: 60,
    time: 'ДАРААГИЙН 60 МИНУТ',
    title: 'Бүлгийн сэтгэл зүйн зөвлөгөө.',
    text: ['Сэтгэл зүйчийн чиглүүлгээр өөрийн мэдрэмж, хэрэгцээгээ', 'ярилцаж, бусдын туршлагыг сонсон, өөрт хэрэгтэй ойлголт,', 'алхмаа хуваалцана.']
  }
];

/** Мөрүүдийг 1180px-ээс өргөн дэлгэцэд тасалж, нарийнд нэг догол болгоно */
function Lines({ lines }: { lines: string[] }) {
  return lines.map((l, i) => (
    <span key={i}>{i > 0 && <>{' '}</>}{l}{i < lines.length - 1 && <br className={M_BR} />}</span>
  ));
}

const CARD = 'rounded-[22px]';

export default function Ocean() {
  return (
    <section
      className="[background:linear-gradient(143.36deg,rgba(247,246,237,.44)_0%,rgba(247,246,237,.082)_50%,rgba(230,242,229,.14)_100%),url('/assets/meeting/ocean.png')_center/cover_no-repeat,#a9d5d8] pt-[72px] pb-[76px] max-md:pt-14 max-md:pb-16"
      aria-labelledby="m-about-title"
    >
      <div className="wrap">
        <Reveal
          as="div"
          className="m-reveal reveal-ease grid grid-cols-[minmax(0,1fr)_minmax(0,557px)] items-start gap-12 max-[1180.98px]:grid-cols-[1fr_1fr] max-md:grid-cols-1 max-md:gap-7"
        >
          <div className="pt-6 max-md:pt-0">
            <p className={`${M_EYEBROW} mb-[18px]`}>ХАМТДАА ОЙЛГОХ ОРОН ЗАЙ</p>
            <SplitHeading
              id="m-about-title"
              className={`${M_TITLE} text-[49.068px] leading-[56.919px] max-md:text-[40px] max-md:leading-[46px] max-sm:text-[34px] max-sm:leading-10`}
            >
              Номтой терапи<br /><span className={M_ACCENT}>сэтгэлээ хайрлая</span>
            </SplitHeading>
          </div>

          <div className={`${CARD} border border-[rgba(255,255,255,.61)] bg-[rgba(251,250,242,.93)] px-8 pt-[30px] pb-[31px] text-[16px] leading-[29.6px] max-sm:px-5 max-sm:py-6 max-sm:text-[15px] max-sm:leading-[27px] [&_p]:max-w-[65ch] [&_p+p]:mt-5`}>
            <p>
              <Lines lines={['Зарим ном өөрийнхөө тухай асууж үзээгүй асуултыг төрүүлдэг.', 'Тэр асуултаа бусадтай ярилцахад өөрийн мэдрэмж, харилцааг', 'шинэ өнцгөөс харах боломж нээгддэг.']} />
            </p>
            <p>
              <Lines lines={['Уулзалтын эхний 30 минутад тухайн номын сэдвийг өдөр', 'тутмын амьдралтай холбон хэлэлцэнэ. Дараагийн 60 минутад', 'сэтгэл зүйчийн чиглүүлэгтэй бүлгийн зөвлөгөөгөөр өөрт хэцүү', 'байгаа зүйл, мэдрэмж, хэрэгцээгээ анхааран ярилцана.']} />
            </p>
            {/* Урилгын ишлэл Lora налуу */}
            <p className="border-l-2 border-[#9aa778] pl-5 font-serif text-[16.5px] leading-[29.6px] font-normal text-[#244a3b] italic">
              Хүн бүрийн үзэл бодол, хувийн хил хязгаарыг хүндэтгэнэ.
              Юуг, хэрхэн хуваалцахаа та өөрөө сонгоно. Уулзалтын эхэнд
              бүлгийн харилцаа, нууцлалын зарчмыг хамтдаа тохирно.
            </p>
          </div>
        </Reveal>

        <Reveal
          as="div"
          className={`m-reveal reveal-ease ${CARD} mt-11 border border-[rgba(255,255,255,.69)] bg-[rgba(251,250,242,.94)] px-9 pt-[31px] pb-[30px] max-md:px-6 max-md:py-7`}
          aria-labelledby="m-program-title"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-[26.7px] max-md:block">
            <p className={`${M_EYEBROW} mb-[5px] max-md:mb-3`}>УУЛЗАЛТЫН ХӨТӨЛБӨР</p>
            <SplitHeading id="m-program-title" className={`${M_TITLE} text-[40px] leading-[46.4px] max-md:text-[32px] max-md:leading-[38px]`}>
              Нэг уулзалт. <span className={`${M_ACCENT} whitespace-nowrap`}>90 минут.</span>
            </SplitHeading>
          </div>

          <CountUp
            as="ol"
            selector=".m-program-num"
            className="m-program-grid relative m-0 grid list-none grid-cols-2 border-t border-[#d9dece] p-0 max-md:grid-cols-1"
          >
            {STEPS.map((s) => (
              <li key={s.min} className="relative pt-[33px] pb-[26px] max-md:pt-[26px]">
                {/* Алхам бүрийн том бүдэг минут */}
                <span
                  className="m-program-num pointer-events-none absolute top-6 right-6 text-[46px] leading-none font-medium tracking-[-.05em] text-[#82946b] tabular-nums max-sm:right-0 max-sm:text-[36px]"
                  aria-hidden="true"
                >
                  {s.min}<small className="ml-[3px] text-[13px] font-bold tracking-[.02em]">мин</small>
                </span>
                <p className="text-[14px] font-bold leading-[24.5px] tracking-[.035em] text-[#5f765b]">{s.time}</p>
                <h3 className="mt-4 text-[19px] font-medium leading-[28.5px] tracking-[-.04em] text-[#244a3b]">{s.title}</h3>
                <p className="mt-[13px] text-[15px] leading-[27.75px]"><Lines lines={s.text} /></p>
              </li>
            ))}
          </CountUp>

          <p className="border-t border-dashed border-[#d9dece] pt-[14px] text-[14px] leading-[24.5px]">
            Нэг бүлэгт 10 хүртэл хүн оролцоно. Уулзалтад урьдчилан бүртгүүлнэ.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
