// Vietnamese is the default. The choice is sent with every API call (x-lang header),
// and the server remembers it so the mission email goes out in the same language.
// Vietnamese copy keeps the game's English names (Junior Santa, Senior Santa, Secret Santa, wish list).
const STRINGS = {
  vi: {
    'mascot.penguin': 'Noot noot! Giáng sinh vui vẻ!',
    'mascot.duck': 'Quạc quạc, Noel vui nha!',
    'mascot.otter': 'Rái cá gửi lời chúc nè!',
    'mascot.cat': 'Meo meo, Merry Christmas!',
    'mascot.clownfish': 'Cứ tặng quà thôi!',
    'mascot.santa': 'Ho ho ho!',
    'mascot.polarbear': 'Ôm gấu một cái cho ấm nè!',

    'home.title': 'Secret Santa · Xưởng quà Bắc Cực',
    'home.checkin': 'Junior Santa điểm danh',
    'home.email': 'Email của bạn',
    'home.emailHint': 'Quay xong, Senior Santa sẽ gửi thư nhiệm vụ bí mật vào email này. Lần trước vào rồi thì cứ nhập lại email cũ là được nha.',
    'home.continue': 'Tiếp tục',
    'home.checking': 'Đang tìm tên bạn…',
    'home.whoAreYou': 'Bạn là ai trong số này?',
    'home.whoHint': 'Senior Santa đã thêm sẵn mọi người rồi. Bấm vào đúng tên và ảnh của bạn nhé, chỉ cần chọn một lần thôi.',
    'home.otherEmail': 'Dùng email khác',
    'home.step1': 'Nhập email rồi chọn nhân vật của bạn',
    'home.step2': 'Quay vòng quay để biết bạn sẽ tặng quà cho ai',
    'home.step3': 'Mở thư nhiệm vụ bí mật từ Senior Santa',
    'home.organizer': 'Dành cho ban tổ chức',
    'home.expired': 'Link này hết hạn mất rồi. Bạn nhập email bên dưới để vào lại nha.',
    'home.taken': 'có người chọn rồi',
    'home.confirm': 'Bạn là {name} đúng không? Chọn rồi là không đổi được đâu nha.',
    'home.error': 'Ơ, có gì đó trục trặc rồi. Bạn thử lại giúp mình nhé.',

    'spin.title': 'Vòng quay Secret Santa',
    'spin.logout': 'Đăng xuất',
    'spin.junior': 'Junior Santa {name}',
    'spin.heading': 'Vòng Quay Trao Quà',
    'spin.ready': 'Sẵn sàng chưa, Junior Santa?',
    'spin.readyText': 'Trên vòng quay có đủ mặt mọi người. Senior Santa đã yểm bùa để ai cũng có quà, không ai bị trùng, và chỉ mình bạn biết bạn quay trúng ai.',
    'spin.spin': 'QUAY',
    'spin.spinning': 'Đang quay…',
    'spin.progress': '{done}/{total} người đã quay',
    'spin.onWheel': '{n} người trên vòng quay',
    'spin.yourGiftee': 'Bạn sẽ tặng quà cho',
    'spin.dear': 'Gửi Junior Santa {name},',
    'spin.letter': 'Chào mừng bạn đến với <b>{event}</b>! Senior Santa đây. Nhiệm vụ của bạn là chuẩn bị một món quà thật xịn cho <b>{receiver}</b> và giữ bí mật tới ngày tiệc nhé. Cả hội chim cánh cụt, vịt, rái cá, mèo, cá hề và gấu Bắc Cực đều đang trông vào bạn đó!',
    'spin.sign': 'Ho ho ho, Senior Santa',
    'spin.stamp': 'BẮC CỰC',
    'spin.when': 'Thời gian:',
    'spin.where': 'Địa điểm:',
    'spin.budget': 'Ngân sách:',
    'spin.note': 'Ghi chú:',
    'spin.resend': 'Gửi lại email nhiệm vụ',
    'spin.waitTitle': 'Chờ thêm một người nữa nha',
    'spin.waitText': 'Cần ít nhất 2 người mới quay được. Senior Santa thêm người là vòng quay mở liền.',
    'spin.waitHint': 'Trang tự cập nhật, bạn không cần tải lại đâu.',
    'spin.emptyTitle': 'Vòng quay đang trống',
    'spin.emptyNone': 'Hiện chưa còn ai để bạn quay. Bạn nhắn ban tổ chức giúp nhé.',
    'spin.emptyFew': 'Ban tổ chức chưa thêm đủ người. Lát nữa quay lại nha!',
    'spin.wishTitle': 'Wish list của bạn',
    'spin.wishHint': 'Ghi lại vài món bạn thích để Secret Santa dễ chọn quà hơn nha. Chỉ Secret Santa của bạn thấy thôi, sửa lúc nào cũng được.',
    'spin.wishFirst': 'Trước khi quay, kể cho Secret Santa nghe bạn đang thích gì nè! Mỗi món một dòng, dán link shop cũng được luôn. Chưa nghĩ ra thì cứ bấm "Để sau", lúc nào nhớ ra thì mở lại bằng nút 🎁 ở góc màn hình.',
    'spin.wishItem': 'Ví dụ: một đôi tất len thật ấm',
    'spin.wishAdd': 'Thêm món',
    'spin.wishRemove': 'Xoá món này',
    'spin.wishMax': 'Tối đa 20 món thôi nha.',
    'spin.wishSave': 'Lưu wish list',
    'spin.wishUnsaved': 'Chưa lưu',
    'spin.wishToast': 'Đã lưu wish list!',
    'spin.wishToastNotified': 'Đã lưu! Secret Santa của bạn sẽ nhận được email báo có món mới.',
    'spin.wishFab': 'Wish list',
    'spin.wishSkip': 'Để sau',
    'spin.wishLater': 'Okie! Lúc nào nghĩ ra thì bấm nút 🎁 ở góc màn hình nha.',
    'spin.gifteeWish': 'Wish list của {name}',
    'spin.gifteeWishEmpty': '{name} chưa ghi món nào. Khi bạn ấy thêm, trang này sẽ tự cập nhật nha!',
    'spin.mailSending': 'Senior Santa đang gửi thư nhiệm vụ tới {to}…',
    'spin.mailSent': 'Thư nhiệm vụ đã bay tới {to} rồi đó! Bạn mở hộp thư kiểm tra nha (nhớ ngó cả mục Spam).',
    'spin.mailFailed': 'Ối, thư chưa tới được {to}. Bạn bấm "Gửi lại email nhiệm vụ" giúp mình nhé.',
    'spin.resent': 'Đã gửi lại thư nhiệm vụ!',
    'spin.hoho': 'Ho ho ho!',
    'spin.spoken': 'Vòng quay đã chọn! Bạn sẽ là Secret Santa của…',
    'spin.accept': 'Nhận nhiệm vụ',
  },
  en: {
    'mascot.penguin': 'Noot noot! Merry Xmas!',
    'mascot.duck': 'Quack-mas cheer!',
    'mascot.otter': 'Otterly festive!',
    'mascot.cat': 'Meowy Christmas!',
    'mascot.clownfish': 'Just keep giving!',
    'mascot.santa': 'Ho ho ho!',
    'mascot.polarbear': 'Beary merry Christmas!',

    'home.title': 'Secret Santa · North Pole Workshop',
    'home.checkin': 'Junior Santa check-in',
    'home.email': 'Your email',
    'home.emailHint': 'Senior Santa will send your sealed secret mission here after you spin. Been here before? Just enter the same email.',
    'home.continue': 'Continue',
    'home.checking': 'Checking the list…',
    'home.whoAreYou': 'Which Santa are you?',
    'home.whoHint': 'Senior Santa already made the list. Tap your own name and photo. You only do this once.',
    'home.otherEmail': 'Use a different email',
    'home.step1': 'Enter your email and pick your character',
    'home.step2': 'Spin the Wheel of Giving to find your giftee',
    'home.step3': 'Get a sealed mission letter from Senior Santa',
    'home.organizer': 'Organizer page',
    'home.expired': 'That link has melted. Just enter your email below.',
    'home.taken': 'already taken',
    'home.confirm': 'Are you {name}? You cannot change this later.',
    'home.error': 'Something went wrong. Please try again.',

    'spin.title': 'Spin the Wheel of Giving · Secret Santa',
    'spin.logout': 'Log out',
    'spin.junior': 'Junior Santa {name}',
    'spin.heading': 'The Wheel of Giving',
    'spin.ready': 'Ready, Junior Santa?',
    'spin.readyText': "Every Santa is on your wheel. Senior Santa's magic makes sure nobody gets two gifts and nobody gets forgotten, and only you will know who you got.",
    'spin.spin': 'SPIN',
    'spin.spinning': 'Spinning…',
    'spin.progress': '{done} of {total} Santas have spun',
    'spin.onWheel': '{n} Santas on your wheel',
    'spin.yourGiftee': 'Your secret giftee',
    'spin.dear': 'Dear Junior Santa {name},',
    'spin.letter': 'Welcome to <b>{event}</b>! Senior Santa here. Your mission is to prepare a wonderful gift for <b>{receiver}</b> and keep it a secret until the party. The penguins, ducks, otters, cats, clownfish and polar bears are counting on you!',
    'spin.sign': 'Ho ho ho, Senior Santa',
    'spin.stamp': 'NORTH POLE',
    'spin.when': 'When:',
    'spin.where': 'Where:',
    'spin.budget': 'Budget:',
    'spin.note': 'Note:',
    'spin.resend': 'Resend my mission email',
    'spin.waitTitle': 'Waiting for one more Santa',
    'spin.waitText': 'Senior Santa needs at least 2 Santas on the list. The wheel opens as soon as one more is added.',
    'spin.waitHint': 'This page updates by itself. Your wheel appears by itself as soon as it is ready.',
    'spin.emptyTitle': 'The wheel is empty',
    'spin.emptyNone': 'There is nobody left on the wheel for you right now. Please ask the organizer.',
    'spin.emptyFew': 'The organizer has not added enough Santas yet. Check back soon!',
    'spin.wishTitle': 'My wish list',
    'spin.wishHint': 'Help your Secret Santa out with a few things you would love. Only your Secret Santa will see this, and you can change it any time.',
    'spin.wishFirst': 'Before you spin, tell your Secret Santa what you would love! One wish per line, shop links welcome. Not sure yet? Press "Later" and come back any time with the 🎁 button in the corner.',
    'spin.wishItem': 'e.g. Warm fluffy socks',
    'spin.wishAdd': 'Add a wish',
    'spin.wishRemove': 'Remove this wish',
    'spin.wishMax': 'Up to 20 wishes.',
    'spin.wishSave': 'Save my wish list',
    'spin.wishUnsaved': 'Not saved yet',
    'spin.wishToast': 'Wish list saved!',
    'spin.wishToastNotified': 'Saved! Your Secret Santa will get an email about your new wishes.',
    'spin.wishFab': 'Wish list',
    'spin.wishSkip': 'Later',
    'spin.wishLater': 'No problem! Press the 🎁 button in the corner whenever you think of something.',
    'spin.gifteeWish': "{name}'s wish list",
    'spin.gifteeWishEmpty': '{name} has not written any wishes yet. This page updates by itself when they do!',
    'spin.mailSending': 'Senior Santa is sending your sealed mission letter to {to}…',
    'spin.mailSent': 'Your mission letter has been sent! Please check your inbox at {to} (and the Spam folder, just in case).',
    'spin.mailFailed': 'The reindeer could not deliver your letter to {to}. Please press "Resend my mission email".',
    'spin.resent': 'Mission letter sent again!',
    'spin.hoho': 'Ho ho ho!',
    'spin.spoken': 'The wheel has spoken. You are the Secret Santa for…',
    'spin.accept': 'Accept my mission',
  },
};

const KEY = 'santa-lang';
const listeners = [];

export let lang = STRINGS[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : 'vi';

export function t(key, vars = {}) {
  const s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

const escape = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Like t(), but for strings with markup: the inserted values are escaped.
export const tHtml = (key, vars = {}) => t(key, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, escape(v)])));

// data-i18n sets the text, data-i18n-ph the placeholder, data-i18n-title the <title>.
export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-ph]')) el.placeholder = t(el.dataset.i18nPh);
  const title = document.querySelector('[data-i18n-title]');
  if (title) document.title = t(title.dataset.i18nTitle);
}

export const onLangChange = (fn) => listeners.push(fn);

export function setLang(next) {
  if (!STRINGS[next] || next === lang) return;
  lang = next;
  localStorage.setItem(KEY, next);
  applyI18n();
  for (const fn of listeners) fn(next);
}

export function langSwitch() {
  const wrap = document.createElement('div');
  wrap.className = 'lang-switch';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Language / Ngôn ngữ');
  const buttons = [['vi', '🇻🇳 VI', 'Tiếng Việt'], ['en', '🇺🇸 EN', 'English (US)']].map(([code, label, title]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.title = title;
    b.addEventListener('click', () => setLang(code));
    wrap.append(b);
    return [code, b];
  });
  const sync = () => buttons.forEach(([code, b]) => b.setAttribute('aria-pressed', String(code === lang)));
  sync();
  onLangChange(sync);
  return wrap;
}
