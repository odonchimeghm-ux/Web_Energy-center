import Contour from '@/components/site/Contour';
import Eyebrow from '@/components/site/Eyebrow';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import ValuesRail from './ValuesRail';
import { H2_SERIF } from './type';

const VALUES = [
  {
    title: 'Нинж сэтгэл, итгэлцлийн харилцаа',
    text: 'Өөрийн бодол, мэдрэмжээ тухтай илэрхийлж болох, итгэлцэлтэй орон зайг хамтдаа бүрдүүлнэ. Уулзалтын хугацаанд сэтгэл зүйч анхаарлаа танд бүрэн зориулж, Таны мэдрэмж, хэрэгцээ, хил хязгаарыг хүндэтгэх нь бидний хамтын ажлын суурь юм.'
  },
  {
    title: 'Бодол, мэдрэмж, биеийн хариу үйлдлийг хамтад нь анзаарна',
    text: 'Эерэг сэтгэл заслын зөвлөгөөний техник болон хүнд хэцүү байгаа мэдрэмж бие дээр хэрхэн илэрч байгааг анзаарч, биеийн одоогийн илэрхийлэмжид тулгуурласан арга барилаар ажиллана. Таны хэрэгцээ, зөвшөөрөлд нийцүүлэн биеэ анзаарах, одоо цагтаа амьсгалдаа анхаарах зэрэг дадлыг ярилцлагатай хослуулж болно.'
  },
  {
    title: 'Та өөрийн хэмнэлээр оролцоно',
    text: 'Өнгөрсөнд тохиолдсон хүнд хэцүү зүйлээ заавал эргэн санаж, дэлгэрэнгүй ярих шаардлагагүй. Юу хуваалцах, хэзээ түр завсарлахаа та өөрөө шийднэ. Таны бэлэн байдал, мэдрэлийн тогтолцооны даацад тулгуурлан биеийн мэдрэмжээ анзаарах, тухтай байдлаа дэмжих, соматик аргачлалыг ярилцлагатай хослуулдаг.'
  },
  {
    title: 'Дотоод нөөц чадавхийг хөгжүүлнэ',
    text: 'Өөртөө энэрэнгүй хандаж, хэрэгцээ, давуу тал, дотоод нөөцөө танихад тусална. Та байгаагаараа үнэ цэнтэй гэдгээ мэдэрч, өөрийн энергиэр оршихуйгаа дэмжин тэтгэхэд дэмжлэг үзүүлнэ.'
  }
];

export default function Values() {
  return (
    <div className="wrap">
      <Reveal className="relative isolate overflow-clip rounded-2xl bg-surface-values p-12 max-md:px-6 max-md:py-8 max-sm:px-4 max-sm:py-7" aria-labelledby="values-title">
        <Contour seed={1.7} />
        <Eyebrow>ОНЦЛОГ, ДАВУУ ТАЛ</Eyebrow>
        <SplitHeading id="values-title" className={H2_SERIF}>Үнэ цэн, арга барил</SplitHeading>
        <ValuesRail items={VALUES} />
      </Reveal>
    </div>
  );
}
