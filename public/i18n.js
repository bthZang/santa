// Vietnamese is the default. The choice is sent with every API call (x-lang header),
// and the server remembers it so the mission email goes out in the same language.
const STRINGS = {
  vi: {
    'mascot.penguin': 'Noot noot! Giáng sinh vui vẻ!',
    'mascot.duck': 'Quạc quạc, Noel an lành!',
    'mascot.otter': 'Rái cá chúc mừng Giáng sinh!',
    'mascot.cat': 'Meo meo, Noel vui nha!',
    'mascot.clownfish': 'Cứ trao quà thôi!',
    'mascot.santa': 'Ho ho ho!',
    'mascot.polarbear': 'Ôm gấu cho ấm nè!',

    'home.title': 'Secret Santa · Xưởng quà Bắc Cực',
    'home.checkin': 'Santa Nhí điểm danh',
    'home.email': 'Email của bạn',
    'home.emailHint': 'Sau khi bạn quay, Santa Trưởng sẽ gửi lá thư nhiệm vụ niêm phong tới email này. Đã vào trước đó? Chỉ cần nhập lại đúng email cũ.',
    'home.continue': 'Tiếp tục',
    'home.checking': 'Đang dò danh sách…',
    'home.whoAreYou': 'Bạn là Santa nào?',
    'home.whoHint': 'Santa Trưởng đã lập sẵn danh sách. Hãy bấm vào đúng tên và ảnh của bạn. Bạn chỉ cần chọn một lần.',
    'home.otherEmail': 'Dùng email khác',
    'home.step1': 'Nhập email và chọn nhân vật của bạn',
    'home.step2': 'Quay Vòng Quay Trao Quà để tìm người nhận quà',
    'home.step3': 'Nhận lá thư nhiệm vụ niêm phong từ Santa Trưởng',
    'home.organizer': 'Trang ban tổ chức',
    'home.expired': 'Link này đã tan như tuyết rồi. Bạn chỉ cần nhập email bên dưới.',
    'home.taken': 'đã có người chọn',
    'home.confirm': 'Bạn là {name}? Sau này bạn không đổi lại được đâu nhé.',
    'home.error': 'Có lỗi xảy ra. Bạn thử lại nhé.',

    'spin.title': 'Vòng Quay Trao Quà · Secret Santa',
    'spin.logout': 'Đăng xuất',
    'spin.junior': 'Santa Nhí {name}',
    'spin.heading': 'Vòng Quay Trao Quà',
    'spin.ready': 'Sẵn sàng chưa, Santa Nhí?',
    'spin.readyText': 'Vòng quay có tất cả các Santa. Phép màu của Santa Trưởng đảm bảo không ai nhận hai món quà, không ai bị bỏ quên, và chỉ mình bạn biết bạn quay trúng ai.',
    'spin.spin': 'QUAY',
    'spin.spinning': 'Đang quay…',
    'spin.progress': '{done} / {total} Santa đã quay',
    'spin.onWheel': '{n} người trên vòng quay của bạn',
    'spin.yourGiftee': 'Người nhận quà bí mật của bạn',
    'spin.dear': 'Santa Nhí {name} thân mến,',
    'spin.letter': 'Chào mừng bạn đến với <b>{event}</b>! Santa Trưởng đây. Nhiệm vụ của bạn là chuẩn bị một món quà thật tuyệt cho <b>{receiver}</b> và giữ bí mật tới ngày tiệc. Chim cánh cụt, vịt, rái cá, mèo và cá hề đều trông cậy vào bạn đó!',
    'spin.sign': 'Ho ho ho, Santa Trưởng',
    'spin.stamp': 'BẮC CỰC',
    'spin.when': 'Thời gian:',
    'spin.where': 'Địa điểm:',
    'spin.budget': 'Ngân sách:',
    'spin.note': 'Ghi chú:',
    'spin.resend': 'Gửi lại email nhiệm vụ',
    'spin.waitTitle': 'Đang chờ thêm một Santa',
    'spin.waitText': 'Santa Trưởng cần ít nhất 2 Santa trong danh sách. Vòng quay sẽ mở ngay khi có thêm một người.',
    'spin.waitHint': 'Trang này tự cập nhật. Vòng quay sẽ tự hiện ra khi sẵn sàng.',
    'spin.emptyTitle': 'Vòng quay trống trơn',
    'spin.emptyNone': 'Hiện không còn ai trên vòng quay cho bạn. Bạn hỏi ban tổ chức nhé.',
    'spin.emptyFew': 'Ban tổ chức chưa thêm đủ Santa. Quay lại sau nhé!',
    'spin.wishTitle': 'Danh sách điều ước của tôi',
    'spin.wishHint': 'Giúp Secret Santa của bạn một tay nhé! Mỗi dòng một điều ước, có thể dán link shop. Chỉ Secret Santa của bạn thấy được, và bạn sửa lúc nào cũng được.',
    'spin.wishPlaceholder': 'Đôi tất lông ấm áp\nMột cuốn sách về mèo\nhttps://shopee.vn/...',
    'spin.wishSave': 'Lưu điều ước',
    'spin.wishUnsaved': 'Chưa lưu',
    'spin.wishSaved': 'Đã lưu! Secret Santa của bạn giờ đã thấy được.',
    'spin.wishToast': 'Đã lưu danh sách điều ước!',
    'spin.wishToastNotified': 'Đã lưu! Secret Santa của bạn sẽ nhận được email báo điều ước mới.',
    'spin.wishFab': 'Điều ước của tôi',
    'spin.wishFirst': 'Trước khi quay, hãy cho Secret Santa của bạn biết bạn thích gì nhé! Mỗi dòng một điều ước, có thể dán link shop. Chỉ Secret Santa của bạn thấy được. Chưa nghĩ ra thì bấm "Để sau", bạn có thể cập nhật bất cứ lúc nào bằng nút 🎁 ở góc màn hình.',
    'spin.wishSkip': 'Để sau',
    'spin.wishLater': 'Được thôi! Khi nào nghĩ ra thì bấm nút 🎁 ở góc màn hình nhé.',
    'spin.gifteeWish': 'Điều ước của {name}',
    'spin.gifteeWishEmpty': '{name} chưa viết điều ước nào. Trang này sẽ tự cập nhật khi bạn ấy viết!',
    'spin.mailSending': 'Santa Trưởng đang gửi lá thư nhiệm vụ niêm phong tới {to}…',
    'spin.mailSent': 'Thư nhiệm vụ đã được gửi! Hãy kiểm tra hòm thư của bạn tại địa chỉ {to} (xem cả mục Spam cho chắc).',
    'spin.mailFailed': 'Tuần lộc chưa giao được thư tới {to}. Bạn bấm "Gửi lại email nhiệm vụ" nhé.',
    'spin.resent': 'Đã gửi lại thư nhiệm vụ!',
    'spin.hoho': 'Ho ho ho!',
    'spin.spoken': 'Vòng quay đã chọn. Bạn là Secret Santa của…',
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
    'spin.letter': 'Welcome to <b>{event}</b>! Senior Santa here. Your mission is to prepare a wonderful gift for <b>{receiver}</b> and keep it a secret until the party. The penguins, ducks, otters, cats and clownfish are counting on you!',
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
    'spin.wishHint': 'Help your Secret Santa out! Write one wish per line. Links to shops are welcome. Only your Secret Santa will see this, and you can change it any time.',
    'spin.wishPlaceholder': 'Warm fluffy socks\nA book about cats\nhttps://shopee.vn/...',
    'spin.wishSave': 'Save my wish list',
    'spin.wishUnsaved': 'Not saved yet',
    'spin.wishSaved': 'Saved! Your Secret Santa can see it now.',
    'spin.wishToast': 'Wish list saved!',
    'spin.wishToastNotified': 'Saved! Your Secret Santa will get an email about your new wishes.',
    'spin.wishFab': 'My wish list',
    'spin.wishFirst': 'Before you spin, tell your Secret Santa what you would love! One wish per line, shop links welcome. Only your Secret Santa will see it. Not sure yet? Press "Later". You can update it any time with the 🎁 button in the corner.',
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
