import type { HabitCardData } from '../../habits/services/habitsMapper';

export interface GroupMember {
  id: number;
  user: { id: number; full_name: string; username: string };
  role: 'مدیر' | 'عضو';
  completed: number;
}

export interface GroupMessage {
  id: string;
  author: string;
  body: string;
  time: string;
  date: string;
  own?: boolean;
}

export const mockGroup = {
  id: 'HT-1024',
  name: 'کتاب‌خوان‌های کوچک',
  visibility: 'خصوصی',
  currentUserId: 214,
  currentUser: 'سارا محمدی',
  sharedChallenge: {
    title: 'مطالعهٔ روزانه',
    goal: 'روزانه ۲۰ دقیقه، به مدت ۴۰ روز',
    completed: 20,
    total: 40,
    streak: 5,
  },
};

export function groupHabitForToday(done: boolean): HabitCardData {
  const challenge = mockGroup.sharedChallenge;
  const completed = challenge.completed + Number(done);
  return {
    id: 'group-reading', title: challenge.title, subtitle: challenge.goal,
    polarity: 'positive', status: 'active', nextOccurrence: null,
    today: {
      timezone: 'Asia/Tehran', date: new Intl.DateTimeFormat('fa-IR-u-nu-latn', {
        timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit',
      }).format(new Date()), due: true, done, hasLog: done,
    },
    stats: {
      completed, total: challenge.total, percent: Math.round(100 * completed / challenge.total),
      streak: challenge.streak + Number(done), best: 8, unit: 'day',
    },
    plant: {
      id: 1, species: 'orchid', nickname: '', show_in_garden: false, garden_selected_at: null,
      stage: { stage_index: 3, stage_code: 'small_plant' },
    },
  };
}

export const mockMembers: GroupMember[] = [
  { id: 501, user: { id: 214, full_name: 'سارا محمدی', username: 'sara_mohammadi' }, role: 'عضو', completed: 20 },
  { id: 502, user: { id: 87, full_name: 'علی رضایی', username: 'ali_rezaei' }, role: 'مدیر', completed: 18 },
  { id: 503, user: { id: 165, full_name: 'مریم احمدی', username: 'maryam_ahmadi' }, role: 'عضو', completed: 20 },
  { id: 504, user: { id: 348, full_name: 'نرگس موسوی', username: 'narges_mousavi' }, role: 'عضو', completed: 17 },
  { id: 505, user: { id: 139, full_name: 'نیما کریمی', username: 'nima_karimi' }, role: 'عضو', completed: 12 },
  { id: 506, user: { id: 402, full_name: 'آوا حسینی', username: 'ava_hosseini' }, role: 'عضو', completed: 16 },
  { id: 507, user: { id: 258, full_name: 'سینا رحیمی', username: 'sina_rahimi' }, role: 'عضو', completed: 15 },
  { id: 508, user: { id: 316, full_name: 'مهسا مرادی', username: 'mahsa_moradi' }, role: 'عضو', completed: 18 },
  { id: 509, user: { id: 94, full_name: 'رضا کاظمی', username: 'reza_kazemi' }, role: 'عضو', completed: 20 },
  { id: 510, user: { id: 285, full_name: 'ریحانه جعفری', username: 'reyhaneh_jafari' }, role: 'عضو', completed: 16 },
  { id: 511, user: { id: 173, full_name: 'امیر صادقی', username: 'amir_sadeghi' }, role: 'عضو', completed: 11 },
  { id: 512, user: { id: 362, full_name: 'زهرا اکبری', username: 'zahra_akbari' }, role: 'عضو', completed: 14 },
  { id: 513, user: { id: 429, full_name: 'پویا قاسمی', username: 'pouya_ghasemi' }, role: 'عضو', completed: 10 },
];

const conversationDate = 'سه‌شنبه، ۵ آبان ۱۴۰۵';

export const mockMessages: GroupMessage[] = [
  { id: '1', author: 'مریم احمدی', body: 'سلام همراه‌ها! امروز ۲۰ دقیقه کتاب خوندم. شما چی می‌خونید؟', date: conversationDate, time: '۰۹:۴۱' },
  { id: '2', author: 'نرگس موسوی', body: 'من عادت‌های اتمی رو شروع کردم؛ فصل قدم‌های کوچک خیلی خوب بود.', date: conversationDate, time: '۰۹:۴۵' },
  { id: '3', author: mockGroup.currentUser, body: 'چه عالی! من هم امشب ادامه می‌دم. همین همراهی‌ها انگیزه می‌ده 🌱', date: conversationDate, time: '۰۹:۴۸', own: true },
  { id: '4', author: 'علی رضایی', body: 'دو روز جا موندم، ولی امروز دوباره شروع می‌کنم. ممنون از یادآوری مهربونتون.', date: conversationDate, time: '۰۹:۵۲' },
];
