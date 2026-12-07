'use client';

// Номын тавиур (хуучин meeting.js §2–3): ангиллаар шүүх, хайх, тасралтгүй гүйдэг эгнээ,
// номын дэлгэрэнгүй цонх. 3-аас цөөн ном үлдвэл эргэлдүүлэхгүй.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Contour from '@/components/site/Contour';
import SplitHeading from '@/components/site/SplitHeading';
import { motionOK } from '@/lib/motion';
import { useMeeting } from './MeetingContext';
import { M_ACCENT, M_BR, M_EYEBROW, M_TITLE, TOPICS } from './type';

type Book = { cat: string; title: string; author: string; n: number; w: number };

// Хүснэгт: ангилал, нэр, зохиолч, хавтасны дугаар (book-N.png), 278px өндөрт харагдах өргөн.
// book-6…20 хавтсыг хуучин сайтын дэлгэцийн зурагнаас тайрсан (чанар нь book-1…5-аас бага).
const BOOKS: Book[] = [
  { cat: 'Сэтгэл хөдлөл', title: 'Сэтгэлээ тогтоох дадал', author: 'Даниэл Гоулман, Эллен Лангер, Сюзан Дэвид, Кристина Конглетон нар', n: 6, w: 191 },
  { cat: 'Сэтгэл хөдлөл', title: 'Бид яагаад унтдаг вэ?', author: 'Мэттью Уокер', n: 7, w: 196 },
  { cat: 'Өөрийгөө ойлгох', title: 'Хүмүүний утга учрын эрэлд', author: 'Виктор Франкл', n: 1, w: 199 },
  { cat: 'Өөрийгөө ойлгох', title: 'Төгс бусын гайхамшиг', author: 'Брене Браун', n: 2, w: 192 },
  { cat: 'Өөрийгөө ойлгох', title: 'Ад үзэгдэх зориг', author: 'Кишими Ичиро, Кога Фүмитакэ', n: 3, w: 190 },
  { cat: 'Өөрийгөө ойлгох', title: 'Жаргалтай болох зориг', author: 'Кишими Ичиро, Кога Фүмитакэ', n: 4, w: 195 },
  { cat: 'Өөрийгөө ойлгох', title: 'Дуугай', author: 'Сьюзан Кейн', n: 5, w: 174 },
  { cat: 'Харилцаа', title: 'Хайрлах урлаг', author: 'Эрих Фромм', n: 8, w: 173 },
  { cat: 'Харилцаа', title: 'Хайрын таван хэл', author: 'Гэри Чэпмэн', n: 9, w: 175 },
  { cat: 'Харилцаа', title: 'Хүүхдийн хайрын таван хэл', author: 'Гэри Чэпмэн, Росс Кэмпбелл', n: 10, w: 191 },
  { cat: 'Харилцаа', title: 'Ээж аавын ном', author: 'Филиппа Пэрри', n: 11, w: 186 },
  { cat: 'Харилцаа', title: 'Зоригтой манлайлал', author: 'Брене Браун', n: 12, w: 179 },
  { cat: 'Дадал ба сонголт', title: 'Энгийн дадал', author: 'Жеймс Клейр', n: 13, w: 268 },
  { cat: 'Дадал ба сонголт', title: 'Зуршлын хүч', author: 'Чарльз Дахигг', n: 14, w: 197 },
  { cat: 'Дадал ба сонголт', title: 'Хандлага', author: 'Кэрол Дуэк', n: 15, w: 188 },
  { cat: 'Дадал ба сонголт', title: 'Дахин бод', author: 'Адам Грант', n: 16, w: 188 },
  { cat: 'Дадал ба сонголт', title: 'Тунгаан бодох уу, түргэн шийдэх үү', author: 'Даниэл Канэман', n: 17, w: 190 },
  { cat: 'Дадал ба сонголт', title: 'Нөлөөлөл', author: 'Роберт Б. Чалдини', n: 18, w: 178 },
  { cat: 'Дадал ба сонголт', title: 'Дөрвөн мянган долоо хоног', author: 'Оливер Буркеман', n: 19, w: 179 },
  { cat: 'Сэтгэл хөдлөл', title: 'Сэтгэл хөдлөлийн чадамж', author: 'Даниел Гоулман', n: 20, w: 183 }
];
const cover = (b: Book) => `/assets/meeting/book-${b.n}.png`;
const normalize = (t: string) => t.toLowerCase().replace(/\s+/g, ' ').trim();

const AUTO_MS = 3500;

export default function Library() {
  const { setTopic } = useMeeting();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [sets, setSets] = useState(0);        // тасралтгүй эргэлтийн хуулбар эгнээний тоо
  const [resized, setResized] = useState(0);
  const [playing, setPlayingState] = useState(true);
  const [open, setOpen] = useState<Book | null>(null);

  const shelf = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const setWidth = useRef(0);                  // нэг бүтэн эгнээний өргөн
  const live = useRef({ playing: true, hoverPause: false, looping: false });

  const q = normalize(query);
  const visible = BOOKS.filter((b) =>
    (filter === 'all' || b.cat === filter) && (!q || normalize(b.title + ' ' + b.author).includes(q))
  );
  const looping = visible.length >= 3;
  live.current.looping = looping;

  function pitch() {
    const first = list.current?.querySelector('.m-book');
    if (!first || !list.current) return 0;
    return first.getBoundingClientRect().width + parseFloat(getComputedStyle(list.current).columnGap || '28');
  }
  const jump = (left: number) => shelf.current?.scrollTo({ left, behavior: 'instant' });

  // Шүүлт, хайлт, хэмжээ өөрчлөгдөхөд эхнээс нь эхэлж, дэлгэц дүүргэх хэмжээний хуулбар нэмнэ
  useLayoutEffect(() => {
    jump(0);
    if (!looping || !shelf.current) { setSets(0); return; }
    setWidth.current = visible.length * pitch();
    setSets(1 + Math.ceil(shelf.current.clientWidth / setWidth.current));
    // visible нь filter, query-ээс шууд гардаг
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, query, resized, looping]);

  // Эгнээ нэг бүтэн тойрсон бол анзаарагдахгүйгээр эхэнд нь буцаана
  function wrap() {
    const s = shelf.current;
    if (s && live.current.looping && s.scrollLeft >= setWidth.current - 1) jump(s.scrollLeft - setWidth.current);
  }
  function step(dir: number) {
    const s = shelf.current;
    if (!s || !live.current.looping) return;
    const p = pitch();
    wrap();
    if (dir < 0 && s.scrollLeft < p / 2) jump(s.scrollLeft + setWidth.current);
    s.scrollBy({ left: dir * p, behavior: motionOK() ? 'smooth' : 'instant' });
  }
  const stepRef = useRef(step);
  stepRef.current = step;

  function setPlaying(v: boolean) {
    live.current.playing = v;
    setPlayingState(v);
  }

  useEffect(() => {
    const s = shelf.current!;
    if (!motionOK()) setPlaying(false);

    let settle = 0;
    const onScroll = () => { clearTimeout(settle); settle = window.setTimeout(wrap, 160); };
    s.addEventListener('scroll', onScroll, { passive: true });

    // Хулгана эсвэл гарын фокус тавиур дээр байхад түр зогсоно
    const pause = () => { live.current.hoverPause = true; };
    const leave = () => { live.current.hoverPause = false; };
    const focusOut = (e: FocusEvent) => { if (!s.contains(e.relatedTarget as Node)) live.current.hoverPause = false; };
    s.addEventListener('mouseenter', pause);
    s.addEventListener('focusin', pause);
    s.addEventListener('mouseleave', leave);
    s.addEventListener('focusout', focusOut);

    const timer = window.setInterval(() => {
      const l = live.current;
      if (l.playing && !l.hoverPause && !document.hidden) stepRef.current(1);
    }, AUTO_MS);

    let resizeTimer = 0;
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => setResized((n) => n + 1), 200); };
    window.addEventListener('resize', onResize);

    return () => {
      s.removeEventListener('scroll', onScroll);
      s.removeEventListener('mouseenter', pause);
      s.removeEventListener('focusin', pause);
      s.removeEventListener('mouseleave', leave);
      s.removeEventListener('focusout', focusOut);
      window.removeEventListener('resize', onResize);
      clearInterval(timer);
      clearTimeout(settle);
      clearTimeout(resizeTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function show(b: Book) {
    const d = dialog.current;
    if (!d || typeof d.showModal !== 'function') return;
    setOpen(b);
    d.showModal();
  }

  const card = (b: Book, clone: string | null) => (
    <li
      key={clone ? `${clone}-${b.n}` : b.n}
      className={`m-book flex-[0_0_220px] snap-start rounded-[14px] bg-[rgba(255,255,255,.55)] px-[11px] pt-[11px] pb-4 max-sm:basis-[184px] ${clone ? 'm-clone' : ''}`}
      aria-hidden={clone ? true : undefined}
    >
      <button
        className="m-book-cover flex h-[278px] w-full cursor-pointer items-end justify-center border-0 bg-none p-0 max-sm:h-[229px]"
        type="button"
        aria-label={`${b.title} — дэлгэрэнгүй`}
        tabIndex={clone ? -1 : undefined}
        onClick={() => show(b)}
      >
        <img
          className={
            // Картын дотор (198px)-оос өргөн хавтасыг өргөнөөр нь багтаана, эс бөгөөс 278px өндөртэй
            b.w > 198 ? 'h-auto w-full' : 'h-[278px] w-auto max-w-full object-contain max-sm:h-[229px]'
          }
          src={cover(b)}
          alt=""
          width={b.w}
          height={278}
          loading="lazy"
        />
      </button>
      <p className="mt-[18px] px-[5px] text-[12px] leading-[19.2px] tracking-[.03em] text-[#5f765b]">{b.cat}</p>
      <h3 className="mt-[9px] px-[5px] text-[17px] font-semibold leading-[24.65px] tracking-[-.025em] text-[#244a3b]">{b.title}</h3>
      <p className="mt-[7.8px] px-[5px] font-serif text-[13px] leading-[22.1px] font-normal text-[#687460] italic">{b.author}</p>
    </li>
  );

  const clones = looping
    ? Array.from({ length: sets }, (_, s) => visible.map((b) => card(b, `c${s}`)))
    : [];

  return (
    <section
      className="relative isolate bg-[linear-gradient(144.36deg,#eaf0e3_0%,#f3f4e9_50%,#e4ebd9_100%)] pt-[72px] pb-[76px] max-md:py-14"
      id="library"
      aria-labelledby="m-library-title"
    >
      <Contour seed={2.6} />
      <div className="wrap">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,470px)] items-end gap-x-12 gap-y-6 max-[1180.98px]:grid-cols-[1fr_1fr] max-md:grid-cols-1">
          <div>
            <p className={`${M_EYEBROW} mb-[18px]`}>УУЛЗАЛТЫН СЭДЭВ БОЛГОХ НОМУУД</p>
            <SplitHeading
              id="m-library-title"
              className={`${M_TITLE} text-[54px] leading-[62.64px] max-md:text-[44px] max-md:leading-[50px] max-sm:text-[36px] max-sm:leading-[42px]`}
            >
              20 ном.<br /><span className={M_ACCENT}>Олон шинэ асуулт.</span>
            </SplitHeading>
          </div>
          <p className="mb-[5.5px] text-[16px] leading-[29.6px]">
            Өөрийгөө ойлгох, харилцаа, дадал, сэтгэл хөдлөлийн тухай<br className={M_BR} />{' '}
            Монгол хэлээр хэвлэгдсэн 20 ном. Хамтдаа уншиж,<br className={M_BR} />{' '}
            хамтдаа тунгаая.
          </p>
        </div>

        <div className="mt-6 flex items-start justify-between gap-x-6 gap-y-4 border-b border-[#cbd4c2] pb-[18px] max-md:flex-col max-md:items-stretch">
          {/* 5 шүүлтүүр нэг хүрээнд холбогдсон segmented удирдлага */}
          <div
            className="m-filters flex w-max max-w-full rounded-[8px] border border-[#ced7c4] bg-[rgba(248,250,239,.6)] p-[3px] max-md:flex-nowrap max-md:overflow-x-auto"
            role="group"
            aria-label="Ангиллаар шүүх"
          >
            {['all', ...TOPICS].map((f) => (
              <button key={f} className="m-filter" type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? <>Бүгд <span className="ml-[6px]">{BOOKS.length}</span></> : f}
              </button>
            ))}
          </div>

          <label className="m-search relative flex-[0_0_240px] max-md:basis-auto">
            <span className="sr-only">Ном, зохиолчоор хайх</span>
            <img className="pointer-events-none absolute top-1/2 left-[13px] h-4 w-4 -translate-y-1/2" src="/assets/meeting/icon-search.svg" alt="" width={16} height={16} />
            <input
              className="h-[43.2px] w-full rounded-[8px] border border-[#cad3c0] bg-[#f8faf3] pr-3 pl-[35.5px] font-manrope text-[14px] leading-[19.6px] text-[#244a3b] focus:outline-2 focus:outline-offset-1 focus:outline-[#244a3b]"
              type="search"
              id="m-book-search"
              placeholder="Ном, зохиолчоор хайх…"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="mt-[18px] flex items-center justify-between gap-4 max-sm:flex-wrap">
          <p className="text-[14px] leading-[24.5px] text-[#687460]" id="m-result" aria-live="polite">{visible.length} ном</p>
          {/* Зогсоох, өмнөх, дараах — нэг удирдлагын хүрээнд */}
          <div
            className="flex h-[42px] items-center gap-[2px] rounded-full border border-[#bbc9ad] bg-[rgba(248,250,239,.7)] p-[3px]"
            hidden={!looping}
          >
            <button
              className="m-pill mr-1 inline-flex min-w-[124px] items-center justify-center gap-2 rounded-full px-4 font-manrope text-[14px] leading-[24.5px] font-normal"
              type="button"
              id="m-motion"
              data-playing={String(playing)}
              onClick={() => setPlaying(!playing)}
            >
              <span className="m-motion-icon" aria-hidden="true" />
              <span>{playing ? 'Түр зогсоох' : 'Үргэлжлүүлэх'}</span>
            </button>
            <button className="m-round grid w-[34px] place-items-center rounded-full p-0" type="button" id="m-prev" aria-label="Өмнөх ном" onClick={() => step(-1)}>
              <img className="block h-[10.2px] w-[5.1px]" src="/assets/meeting/chevron-left.svg" alt="" width={5.1} height={10.2} />
            </button>
            <button className="m-round grid w-[34px] place-items-center rounded-full p-0" type="button" id="m-next" aria-label="Дараагийн ном" onClick={() => step(1)}>
              <img className="block h-[10.2px] w-[5.1px]" src="/assets/meeting/chevron-right.svg" alt="" width={5.1} height={10.2} />
            </button>
          </div>
        </div>

        <div className="m-shelf mt-7 snap-x snap-mandatory overflow-x-auto overscroll-x-contain" id="m-shelf" ref={shelf}>
          <ul className="m-0 flex list-none gap-4 p-0 pb-1" id="m-books" ref={list}>
            {visible.map((b) => card(b, null))}
            {clones}
          </ul>
          <p className="py-12 text-[15px]" id="m-empty" hidden={visible.length > 0}>Энэ шүүлтүүрт тохирох ном олдсонгүй.</p>
        </div>

        <p className="mt-[18px] text-[13px] leading-[23.4px] text-[#687460] max-md:mt-4">
          Хавтас дээр дарж номын тухай болон хамтдаа ярилцах асуултыг нээгээрэй. Номоо уншсан эсвэл уншаагүй байж болно.
        </p>
      </div>

      {/* Номын дэлгэрэнгүй */}
      <dialog
        className="m-book-dialog"
        id="m-book-dialog"
        aria-labelledby="m-dialog-title"
        ref={dialog}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
      >
        <div className="grid grid-cols-[160px_1fr] items-center gap-7 max-sm:grid-cols-1 max-sm:justify-items-start">
          <img
            className="h-auto w-full max-sm:w-[120px]"
            src={open ? cover(open) : undefined}
            alt={open ? `${open.title} номын хавтас` : ''}
            width={open?.w ?? 199}
            height={278}
          />
          <div>
            <p className="text-[12px] leading-[19.2px] tracking-[.03em] text-[#5f765b]">{open?.cat}</p>
            <h3 className="mt-2 text-[24px] font-semibold leading-[31px] tracking-[-.03em] text-[#244a3b]" id="m-dialog-title">{open?.title}</h3>
            <p className="mt-[7.8px] text-[13px] leading-[22.1px] text-[#687460]">{open?.author}</p>
            <p className="mt-4 mb-5 text-[14px] leading-[24.5px]">Энэ номын сэдвээр ярилцах уулзалтад бүртгүүлэхдээ сонирхож буй сэдвээ сонгоорой.</p>
            <a
              className="m-btn"
              href="#register"
              onClick={() => { if (open) setTopic(open.cat); dialog.current?.close(); }}
            >
              Энэ сэдвээр бүртгүүлэх
            </a>
          </div>
        </div>
        <button
          className="m-dialog-close absolute top-3 right-3 h-9 w-9 cursor-pointer rounded-full border border-[#dce1d2] bg-[#fbfcf7] font-manrope text-[22px] leading-none font-normal text-[#244a3b] hover:border-[#94a389] hover:bg-white"
          type="button"
          aria-label="Хаах"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </dialog>
    </section>
  );
}
