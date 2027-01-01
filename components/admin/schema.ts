// «Мэдээллийн сан» хэсгийн хүснэгтүүдийн тайлбар: багана бүрийн нэр, төрөл, засаж болох эсэх.
// Бүтэц нь supabase/migrations/*.sql-тэй тохирно. Шинэ багана нэмбэл энд бас нэмнэ.

export type ColType =
  | 'text' // нэг мөр
  | 'longtext' // олон мөр
  | 'int'
  | 'bool'
  | 'json' // JSON (жагсаалт, объект)
  | 'lines' // text[]: мөр бүр нэг утга
  | 'time' // timestamptz
  | 'enum'
  | 'ref' // өөр хүснэгтийн мөр
  | 'user'; // auth.users (имэйлээр харуулна)

export type Ref = 'courses' | 'modules' | 'lessons' | 'orders';

export type Col = {
  name: string;
  label: string;
  type: ColType;
  options?: { value: string; label: string }[];
  ref?: Ref;
  /** Хоосон байж болно (null) */
  nullable?: boolean;
  /** Мэдээллийн сан өөрөө бөглөнө (id, огноо): нэмэхэд харагдахгүй, засаж болохгүй */
  auto?: boolean;
  /** Зөвхөн шинэ мөр нэмэхэд бөглөнө, дараа нь засахгүй (түлхүүр) */
  fixed?: boolean;
  /** Засахгүй, зөвхөн харна */
  readonly?: boolean;
  hint?: string;
};

export type Table = {
  name: string;
  label: string;
  note: string;
  /** Мөрийг ялгах багана(ууд) */
  pk: string[];
  order: { col: string; asc?: boolean }[];
  /** Жагсаалтад харагдах баганууд */
  list: string[];
  cols: Col[];
  canInsert: boolean;
  canDelete: boolean;
};

const created: Col = { name: 'created_at', label: 'Үүсгэсэн', type: 'time', auto: true };
const updated: Col = { name: 'updated_at', label: 'Шинэчилсэн', type: 'time', auto: true };

export const TABLES: Table[] = [
  {
    name: 'courses',
    label: 'Бүтээгдэхүүн, сургалт',
    note: 'Сургалт, ном, уулзалт, зөвлөгөө. Нэр, тайлбар (meta), үнэ нь сагс болон сайтын хуудсуудад харагдана. Номын «Нийтлэгдсэн»-ийг унтраавал дэлгүүр түр хаагдана.',
    pk: ['id'],
    order: [{ col: 'sort' }, { col: 'created_at' }],
    list: ['title', 'kind', 'price', 'published'],
    canInsert: true,
    canDelete: true,
    cols: [
      { name: 'id', label: 'ID', type: 'text', auto: true },
      { name: 'slug', label: 'Slug (хаяг)', type: 'text', hint: 'Жижиг латин үсэг, тоо, зураас. Сагсны id-тэй ижил (book, meeting, consult-…).' },
      {
        name: 'kind', label: 'Төрөл', type: 'enum',
        options: [
          { value: 'course', label: 'Онлайн сургалт' }, { value: 'book', label: 'Ном' },
          { value: 'meeting', label: 'Бүлгийн уулзалт' }, { value: 'consult', label: 'Зөвлөгөө' },
          { value: 'app', label: 'Апп' }
        ]
      },
      { name: 'title', label: 'Нэр', type: 'text' },
      { name: 'subtitle', label: 'Дэд гарчиг', type: 'text' },
      { name: 'meta', label: 'Тайлбар (богино)', type: 'text', hint: 'Сагсанд нэрийн доор харагдана.' },
      { name: 'description', label: 'Дэлгэрэнгүй тайлбар', type: 'longtext' },
      { name: 'price', label: 'Үнэ (₮)', type: 'int' },
      { name: 'image_url', label: 'Зургийн хаяг', type: 'text' },
      { name: 'published', label: 'Нийтлэгдсэн', type: 'bool' },
      { name: 'sort', label: 'Дараалал', type: 'int' },
      { name: 'access_months', label: 'Эрхийн хугацаа (сар)', type: 'int', nullable: true, readonly: true, hint: 'Хоосон бол хугацаагүй.' },
      created,
      updated
    ]
  },
  {
    name: 'modules',
    label: 'Өдрүүд (модуль)',
    note: 'Сургалтын өдөр бүр. Гарчиг нь тухайн өдрийн сэдэв; хураангуй нь хичээлийн хуудсанд харагдана.',
    pk: ['id'],
    order: [{ col: 'course_id' }, { col: 'position' }],
    list: ['position', 'title', 'course_id'],
    canInsert: true,
    canDelete: true,
    cols: [
      { name: 'id', label: 'ID', type: 'text', auto: true },
      { name: 'course_id', label: 'Сургалт', type: 'ref', ref: 'courses' },
      { name: 'position', label: 'Өдөр (дараалал)', type: 'int' },
      { name: 'label', label: 'Шошго', type: 'text' },
      { name: 'title', label: 'Гарчиг', type: 'text' },
      { name: 'summary', label: 'Хураангуй', type: 'longtext' },
      { name: 'points', label: 'Гол санаанууд', type: 'lines', hint: 'Мөр бүр нэг санаа.' }
    ]
  },
  {
    name: 'lessons',
    label: 'Хичээлүүд',
    note: 'Өдөр бүрийн хичээл: видео хичээл эсвэл асуулт, тэмдэглэлийн хуудас. Видеог «Хичээлийн видео» хүснэгтэд холбоно.',
    pk: ['id'],
    order: [{ col: 'module_id' }, { col: 'position' }],
    list: ['title', 'module_id', 'position', 'kind', 'published'],
    canInsert: true,
    canDelete: true,
    cols: [
      { name: 'id', label: 'ID', type: 'text', auto: true },
      { name: 'course_id', label: 'Сургалт', type: 'ref', ref: 'courses' },
      { name: 'module_id', label: 'Өдөр', type: 'ref', ref: 'modules' },
      { name: 'position', label: 'Дараалал', type: 'int' },
      { name: 'kind', label: 'Төрөл', type: 'enum', options: [{ value: 'video', label: 'Видео хичээл' }, { value: 'practice', label: 'Асуулт, тэмдэглэл' }] },
      { name: 'title', label: 'Нэр', type: 'text' },
      { name: 'duration_min', label: 'Хугацаа (минут)', type: 'int', nullable: true },
      { name: 'is_preview', label: 'Үнэгүй үзэх боломжтой', type: 'bool' },
      { name: 'published', label: 'Нийтлэгдсэн', type: 'bool' },
      created
    ]
  },
  {
    name: 'lesson_content',
    label: 'Хичээлийн агуулга',
    note: 'Хичээлийн тайлбар, асуултууд, хавсралт. Асуулт, хавсралт нь JSON жагсаалт.',
    pk: ['lesson_id'],
    order: [{ col: 'lesson_id' }],
    list: ['lesson_id', 'description'],
    canInsert: true,
    canDelete: true,
    cols: [
      { name: 'lesson_id', label: 'Хичээл', type: 'ref', ref: 'lessons', fixed: true },
      { name: 'description', label: 'Тайлбар', type: 'longtext' },
      { name: 'questions', label: 'Асуултууд (JSON)', type: 'json', hint: 'Жагсаалт: [ ... ]' },
      { name: 'attachments', label: 'Хавсралт (JSON)', type: 'json', hint: 'Жагсаалт: [ ... ]' },
      updated
    ]
  },
  {
    name: 'lesson_media',
    label: 'Хичээлийн видео',
    note: 'Хичээл бүрийн видео. Bunny Stream-ийн видео ID-г энд холбоно.',
    pk: ['lesson_id'],
    order: [{ col: 'lesson_id' }],
    list: ['lesson_id', 'provider', 'video_id'],
    canInsert: true,
    canDelete: true,
    cols: [
      { name: 'lesson_id', label: 'Хичээл', type: 'ref', ref: 'lessons', fixed: true },
      { name: 'provider', label: 'Үйлчилгээ', type: 'enum', options: [{ value: 'bunny', label: 'Bunny Stream' }, { value: 'vimeo', label: 'Vimeo' }] },
      { name: 'video_id', label: 'Видео ID', type: 'text', hint: 'Bunny Stream → Library → видео → Video ID (GUID).' },
      updated
    ]
  },
  {
    name: 'enrollments',
    label: 'Сургалтын эрх',
    note: 'Хэн ямар сургалтыг үзэх эрхтэй. Гараар нэмсэн эрх «Гараар» эх сурвалжтай, таны нэрээр бүртгэгдэнэ. Vision Board-ийн 1 сарын эрхийг эндээс биш «Суралцагчид» хэсгээс нээж, цуцална.',
    pk: ['user_id', 'course_id'],
    order: [{ col: 'created_at', asc: false }],
    list: ['user_id', 'course_id', 'source', 'expires_at', 'created_at'],
    canInsert: true,
    canDelete: true,
    cols: [
      { name: 'user_id', label: 'Хэрэглэгч', type: 'user', fixed: true },
      { name: 'course_id', label: 'Сургалт', type: 'ref', ref: 'courses', fixed: true },
      { name: 'source', label: 'Эх сурвалж', type: 'enum', options: [{ value: 'manual', label: 'Гараар' }, { value: 'qpay', label: 'QPay' }], readonly: true },
      { name: 'order_id', label: 'Захиалга', type: 'ref', ref: 'orders', nullable: true },
      { name: 'granted_by', label: 'Нээсэн админ', type: 'user', nullable: true, readonly: true },
      { name: 'starts_at', label: 'Эрх эхэлсэн', type: 'time', auto: true },
      { name: 'expires_at', label: 'Эрх дуусах', type: 'time', auto: true },
      created
    ]
  },
  {
    name: 'shop_orders',
    label: 'Сайтын захиалга',
    note: 'Сагсаар Byl-ээр төлсөн захиалга. Шинэ мөрийг сервер үүсгэж, төлөгдөхөд Byl-ийн webhook «Төлөгдсөн» болгоно. Энд төлөв, захиалагчийн мэдээллийг засна.',
    pk: ['id'],
    order: [{ col: 'created_at', asc: false }],
    list: ['short_no', 'customer_name', 'amount', 'status', 'created_at'],
    canInsert: false,
    canDelete: true,
    cols: [
      { name: 'id', label: 'ID', type: 'text', auto: true },
      { name: 'short_no', label: 'Захиалгын дугаар (№)', type: 'int', readonly: true, hint: 'Хэрэглэгчид харагддаг богино дугаар.' },
      { name: 'order_no', label: 'Дотоод дугаар', type: 'text', readonly: true, hint: 'Төлбөрийн хуудасны хаяг, Byl-ийн client_reference_id. Хэрэглэгчид харагдахгүй.' },
      {
        name: 'status', label: 'Төлөв', type: 'enum',
        options: [
          { value: 'pending', label: 'Төлөөгүй' }, { value: 'paid', label: 'Төлөгдсөн' },
          { value: 'cancelled', label: 'Цуцлагдсан' }, { value: 'expired', label: 'Хугацаа дууссан' }
        ]
      },
      { name: 'customer_name', label: 'Нэр', type: 'text' },
      { name: 'customer_phone', label: 'Утас', type: 'text' },
      { name: 'customer_email', label: 'Имэйл', type: 'text' },
      { name: 'delivery_address', label: 'Хүргэлтийн хаяг', type: 'text', hint: 'Сагсанд ном байвал захиалагч бичнэ.' },
      { name: 'note', label: 'Тэмдэглэл', type: 'text', hint: 'Бүлгийн уулзалтын маягтын «Сонирхож буй сэдэв» г.м.' },
      { name: 'items', label: 'Бараа (JSON)', type: 'json', readonly: true },
      { name: 'amount', label: 'Үнэ (₮)', type: 'int', readonly: true, hint: 'Хөнгөлөлтөөс өмнөх дүн.' },
      { name: 'amount_paid', label: 'Төлсөн дүн (₮)', type: 'text', readonly: true, nullable: true },
      { name: 'promo_codes', label: 'Хөнгөлөлтийн код (JSON)', type: 'json', readonly: true },
      { name: 'byl_checkout_id', label: 'Byl checkout ID', type: 'text', readonly: true, nullable: true },
      { name: 'byl_event_id', label: 'Byl event ID', type: 'text', readonly: true, nullable: true },
      { name: 'paid_at', label: 'Төлсөн огноо', type: 'time', nullable: true },
      created,
      updated
    ]
  },
  {
    name: 'guide_requests',
    label: 'Дэвтэр татсан хүмүүс',
    note: '«Өөрчлөлт 2027» хуудсын дэвтэр татах маягтыг бөглөсөн хүмүүсийн нэр, утас, имэйл. Хуучин дэвтрийн бүртгэлд утас байхгүй. Нэг хүн олон удаа татвал мөр бүр тусдаа бүртгэгдэнэ.',
    pk: ['id'],
    order: [{ col: 'created_at', asc: false }],
    list: ['name', 'phone', 'email', 'guide', 'created_at'],
    canInsert: false,
    canDelete: true,
    cols: [
      { name: 'id', label: 'ID', type: 'text', auto: true },
      { name: 'name', label: 'Нэр', type: 'text' },
      { name: 'phone', label: 'Утас', type: 'text', nullable: true },
      { name: 'email', label: 'Имэйл', type: 'text' },
      { name: 'guide', label: 'Дэвтэр', type: 'text', readonly: true },
      created
    ]
  },
  {
    name: 'orders',
    label: 'Сургалтын захиалга (хуучин)',
    note: 'Онлайн сургалтын эрхэд зориулсан хуучин QPay-ийн захиалга. Одоо сайтын төлбөр «Сайтын захиалга»-д бүртгэгдэнэ.',
    pk: ['id'],
    order: [{ col: 'created_at', asc: false }],
    list: ['sender_invoice_no', 'user_id', 'amount', 'status', 'created_at'],
    canInsert: false,
    canDelete: true,
    cols: [
      { name: 'id', label: 'ID', type: 'text', auto: true },
      { name: 'sender_invoice_no', label: 'Нэхэмжлэхийн дугаар', type: 'text', readonly: true },
      { name: 'user_id', label: 'Хэрэглэгч', type: 'user', readonly: true },
      { name: 'course_id', label: 'Сургалт', type: 'ref', ref: 'courses', readonly: true },
      { name: 'amount', label: 'Дүн (₮)', type: 'int' },
      {
        name: 'status', label: 'Төлөв', type: 'enum',
        options: [{ value: 'pending', label: 'Хүлээгдэж буй' }, { value: 'paid', label: 'Төлөгдсөн' }, { value: 'cancelled', label: 'Цуцлагдсан' }]
      },
      { name: 'invoice_id', label: 'QPay нэхэмжлэх ID', type: 'text', nullable: true },
      { name: 'qpay_payment_id', label: 'QPay төлбөрийн ID', type: 'text', nullable: true },
      { name: 'paid_at', label: 'Төлсөн огноо', type: 'time', nullable: true },
      created
    ]
  },
  {
    name: 'progress',
    label: 'Хичээлийн явц',
    note: 'Суралцагч хичээл бүрийг хэзээ үзэж, дуусгасан.',
    pk: ['user_id', 'lesson_id'],
    order: [{ col: 'last_seen_at', asc: false }],
    list: ['user_id', 'lesson_id', 'completed_at', 'last_seen_at'],
    canInsert: false,
    canDelete: true,
    cols: [
      { name: 'user_id', label: 'Хэрэглэгч', type: 'user', fixed: true },
      { name: 'lesson_id', label: 'Хичээл', type: 'ref', ref: 'lessons', fixed: true },
      { name: 'completed_at', label: 'Дуусгасан', type: 'time', nullable: true },
      { name: 'last_seen_at', label: 'Сүүлд үзсэн', type: 'time' }
    ]
  },
  {
    name: 'answers',
    label: 'Суралцагчдын хариулт',
    note: 'Хичээлийн асуултад өгсөн хариулт (JSON).',
    pk: ['user_id', 'lesson_id'],
    order: [{ col: 'updated_at', asc: false }],
    list: ['user_id', 'lesson_id', 'updated_at'],
    canInsert: false,
    canDelete: true,
    cols: [
      { name: 'user_id', label: 'Хэрэглэгч', type: 'user', fixed: true },
      { name: 'lesson_id', label: 'Хичээл', type: 'ref', ref: 'lessons', fixed: true },
      { name: 'data', label: 'Хариулт (JSON)', type: 'json', hint: 'Объект: { ... }' },
      { name: 'updated_at', label: 'Шинэчилсэн', type: 'time' }
    ]
  },
  {
    name: 'admins',
    label: 'Админууд',
    note: 'Админ эрхтэй хэрэглэгчид. Өөрийгөө хасах боломжгүй.',
    pk: ['user_id'],
    order: [{ col: 'created_at' }],
    list: ['user_id', 'created_at'],
    canInsert: true,
    canDelete: true,
    cols: [{ name: 'user_id', label: 'Хэрэглэгч', type: 'user', fixed: true }, created]
  }
];
