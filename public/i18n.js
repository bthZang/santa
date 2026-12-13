// Vietnamese is the default. The choice is sent with every API call (x-lang header),
// and the server remembers it so the mission email goes out in the same language.
// Vietnamese copy keeps the game's English names (Senior Santa, Secret Santa, Wish list); Junior Santa becomes "Santa tập sự".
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
    'home.checkin': 'Santa tập sự điểm danh',
    'home.email': 'Email của bạn',
    'home.emailHint': 'Hãy đăng nhập để chọn <i>Bí mật</i> của bạn<br><i>(lưu ý chỉ dùng 1 email thôi nhá)</i>',
    'home.continue': 'Tiếp tục',
    'home.checking': 'Đang tìm tên bạn…',
    'home.whoAreYou': 'Bạn là ai trong số này?',
    'home.whoHint': 'Senior Santa đã thêm sẵn mọi người rồi. Bấm vào đúng tên và ảnh của bạn nhé, chỉ cần chọn một lần thôi.',
    'home.otherEmail': 'Dùng email khác',
    'home.organizer': 'Dành cho Senior Santa',
    'home.expired': 'Link này hết hạn mất rồi. Bạn nhập email bên dưới để vào lại nha.',
    'home.taken': 'có người chọn rồi',
    'home.confirm': 'Bạn là {name} đúng không? Chọn rồi là không đổi được đâu nha.',
    'home.confirmTitle': 'Đây là bạn phải không?',
    'home.confirmYes': 'Đúng, là mình',
    'home.confirmNo': 'Chọn lại',
    'home.error': 'Ơ, có gì đó trục trặc rồi. Bạn thử lại giúp mình nhé.',

    'spin.title': 'Vòng quay Secret Santa',
    'spin.logout': 'Đăng xuất',
    'spin.junior': 'Santa tập sự {name}',
    'spin.heading': 'Vòng Quay Số Phận',
    'spin.ready': 'Sẵn sàng chưa, Santa tập sự?',
    'spin.spin': 'QUAY',
    'spin.spinning': 'Đang quay…',
    'spin.progress': '{done}/{total} người đã quay',
    'spin.onWheel': '{n} người trên vòng quay',
    'spin.yourGiftee': 'Bạn sẽ tặng quà cho',
    'spin.dear': 'Gửi Santa tập sự {name},',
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
    'spin.wishFirst': 'Gửi cho Santa danh sách điều ước của bạn, biết đâu nó sẽ thành hiện thực. Nếu chưa nghĩ ra, bạn có thể mở lại bất cứ lúc nào bằng cách bấm nút 🎁 ở góc màn hình.',
    'spin.wishItem': 'Ví dụ: một đôi tất len thật ấm',
    'spin.wishAdd': 'Thêm món',
    'spin.wishRemove': 'Xoá món này',
    'spin.wishMax': 'Tối đa 20 món thôi nha.',
    'spin.wishSave': 'Lưu Wish list',
    'spin.wishUnsaved': 'Chưa lưu',
    'spin.wishToast': 'Đã lưu Wish list!',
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
    'spin.doneTitle': 'Bạn quay xong rồi!',
    'spin.doneText': '<i>Bí mật</i> của bạn đã được gửi qua email. Mở email ở chỗ kín đáo để xem nhiệm vụ nha, đừng để ai nhìn trộm!',
    'spin.doneBtn': 'Đã quay ✓',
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
    'home.emailHint': 'Log in to pick your <i>Secret</i><br><i>(heads up: please stick to just one email)</i>',
    'home.continue': 'Continue',
    'home.checking': 'Checking the list…',
    'home.whoAreYou': 'Which Santa are you?',
    'home.whoHint': 'Senior Santa already made the list. Tap your own name and photo. You only do this once.',
    'home.otherEmail': 'Use a different email',
    'home.organizer': 'For Senior Santa',
    'home.expired': 'That link has melted. Just enter your email below.',
    'home.taken': 'already taken',
    'home.confirm': 'Are you {name}? You cannot change this later.',
    'home.confirmTitle': 'Is this you?',
    'home.confirmYes': "Yes, that's me",
    'home.confirmNo': 'Pick again',
    'home.error': 'Something went wrong. Please try again.',

    'spin.title': 'Spin the Wheel of Fate · Secret Santa',
    'spin.logout': 'Log out',
    'spin.junior': 'Junior Santa {name}',
    'spin.heading': 'The Wheel of Fate',
    'spin.ready': 'Ready, Junior Santa?',
    'spin.spin': 'SPIN',
    'spin.spinning': 'Spinning…',
    'spin.progress': '{done} of {total} Santas have spun',
    'spin.onWheel': '{n} Santas on your wheel',
    'spin.yourGiftee': 'Your secret giftee',
    'spin.dear': 'Dear Junior Santa {name},',
    'spin.letter': 'Welcome to <b>{event}</b>! I\'m Senior Santa. Your mission is to prepare a wonderful gift for <b>{receiver}</b> and keep it a secret until the party. The penguins, ducks, otters, cats, clownfish and polar bears are counting on you!',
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
    'spin.wishFirst': 'Send Santa your wish list, who knows, it might just come true. Not sure yet? You can come back any time with the 🎁 button in the corner.',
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
    'spin.doneTitle': 'You have spun!',
    'spin.doneText': 'Your <i>Secret</i> has been sent to your email. Open it somewhere private to see your mission, no peeking allowed!',
    'spin.doneBtn': 'Spun ✓',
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

// data-i18n sets the text, data-i18n-html sets markup (only for our own strings, never user input),
// data-i18n-ph the placeholder, data-i18n-title the <title>.
export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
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
