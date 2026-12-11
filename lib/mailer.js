import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROW_PNG = fileURLToPath(new URL('../public/img/mascots/row.png', import.meta.url));

let transporter;
let ready;
let mode = 'console';

// Gmail always sends from the logged-in address, but the display name can be anything.
const FROM = process.env.MAIL_FROM || (process.env.SMTP_USER ? `"Santa Claus" <${process.env.SMTP_USER}>` : '"Santa Claus" <santa@northpole.example>');

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

export async function initMailer() {
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
    mode = 'smtp';
    if (process.env.VERCEL) return;
    try {
      await withTimeout(transporter.verify(), 10000);
      console.log(`📮 Mail: SMTP ready (${process.env.SMTP_HOST})`);
    } catch (err) {
      console.warn(`⚠️  Mail: SMTP verify failed (${err.message}). Will still try to send.`);
    }
    return;
  }

  try {
    const acct = await withTimeout(nodemailer.createTestAccount(), 8000);
    transporter = nodemailer.createTransport({
      host: acct.smtp.host,
      port: acct.smtp.port,
      secure: acct.smtp.secure,
      auth: { user: acct.user, pass: acct.pass },
    });
    mode = 'ethereal';
    console.log('📮 Mail: no SMTP_HOST set, using an Ethereal test inbox. Preview links are printed below.');
  } catch {
    transporter = nodemailer.createTransport({ jsonTransport: true });
    mode = 'console';
    console.log('📮 Mail: no SMTP_HOST set and Ethereal unreachable. Emails are only printed to this console.');
  }
}

async function send(msg, consoleHint, origin) {
  if (!transporter) await (ready ||= initMailer());
  const row = fs.existsSync(ROW_PNG) ? { path: ROW_PNG } : { href: `${origin}/img/mascots/row.png` };
  const attachments = [{ filename: 'mascots.png', ...row, cid: 'mascots@northpole' }, ...(msg.attachments || [])];
  const info = await transporter.sendMail({ from: FROM, ...msg, attachments });
  if (mode === 'ethereal') {
    console.log(`✉️  ${msg.subject} → ${msg.to}\n   preview: ${nodemailer.getTestMessageUrl(info)}`);
  } else if (mode === 'console') {
    console.log(`✉️  ${msg.subject} → ${msg.to}\n   ${consoleHint}`);
  }
  return info;
}

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Every value passed in is escaped before it reaches the letter.
const COPY = {
  vi: {
    memo: 'Công văn chính thức từ Bắc Cực',
    footer: 'Hậu cần Chim Cánh Cụt · Phòng Giao Hàng Vịt · Xưởng Gói Quà Rái Cá · Đội Ôm Ấp Mèo · Chuyển Phát Cá Hề · Tuần Tra Tuyết Gấu Bắc Cực',
    alt: 'Chim cánh cụt, vịt, rái cá, mèo, cá hề, gấu Bắc Cực và ông già Noel',
    when: 'Thời gian',
    where: 'Địa điểm',
    budget: 'Ngân sách',
    sign: '<p>Ho ho ho,<br><b>Santa Trưởng</b><br><i>Trưởng phòng Quà tặng, Bắc Cực</i></p>',
    login: {
      title: 'Chìa khoá xe tuần lộc đã tới!',
      body: ({ name, event }) => `<p>Santa Nhí <b>${name}</b> thân mến,</p>
        <p>Santa Trưởng đây. Chim cánh cụt đã kiểm tra danh sách hai lần, và tên bạn có trong đó!
           Bạn được mời tới <b>${event}</b>.</p>
        <p>Bấm nút thần kỳ bên dưới để vào xưởng và quay Vòng Quay Trao Quà.
           Vòng quay sẽ chọn người may mắn mà bạn sẽ chuẩn bị quà.</p>`,
      button: 'Vào xưởng quà',
      expiry: 'Link này dùng được trong 3 ngày. Nếu nút không bấm được, hãy dán link này vào trình duyệt:',
      subject: ({ name, event }) => `Santa Nhí ${name}, link đăng nhập ${event} của bạn`,
      text: ({ name, event, link }) => `Santa Nhí ${name} thân mến,\n\nBạn được mời tới ${event}. Đăng nhập và quay vòng quay tại đây:\n${link}\n\nHo ho ho,\nSanta Trưởng`,
    },
    mission: {
      title: (updated) => (updated ? 'Đổi kế hoạch rồi, Santa Nhí ơi!' : 'Chào mừng tới bữa tiệc, Santa Nhí!'),
      dear: (name) => `<p>Santa Nhí <b>${name}</b> thân mến,</p>`,
      updated: `<p>Santa Trưởng đây, có <b>thay đổi kế hoạch</b> nhé. Vừa có một Santa mới tới Bắc Cực,
        và để ai cũng có quà, các chú lùn đã giao cho bạn một <b>người nhận quà mới</b>.
        Bạn hãy quên người nhận quà cũ đi và giữ bí mật nhé. Nếu lỡ mua quà rồi cũng đừng lo:
        một món quà hay thì ai cũng thích, và rái cá sẽ gói lại giúp bạn.</p>`,
      intro: `<p>Santa Trưởng đang nói từ xưởng quà Bắc Cực đây.
        Vòng quay đã dừng, chim cánh cụt lạch bạch mang kết quả tới,
        vịt quạc quạc đồng ý, rái cá đang tập thắt nơ, mèo đang ngủ trên giấy gói quà,
        và một chú cá hề đã bơi cả quãng đường từ rạn san hô để mang lá thư này tới bạn.</p>`,
      welcome: (event) => `<p>Chào mừng bạn tới <b>${event}</b>! Năm nay có bạn trong đội, Santa Trưởng tự hào lắm.</p>`,
      sealedLabel: 'Người nhận quà tối mật đã được niêm phong bên trong',
      qrAlt: 'Mã QR cho nhiệm vụ bí mật của bạn',
      scan: 'Quét bằng camera điện thoại, hoặc mở link niêm phong của bạn:',
      sealedNote: 'Trang sẽ được niêm phong cho tới khi bạn bấm nút mở. Hãy tự mình mở, và đừng chuyển tiếp lá thư này nhé!',
      missionTitle: 'Nhiệm vụ của bạn, Santa Nhí:',
      steps: (budget) => [
        '<b>Xem trộm danh sách điều ước</b> trên trang nhiệm vụ niêm phong. Trang luôn hiện điều ước mới nhất.',
        `<b>Chuẩn bị một món quà thật ý nghĩa cho người nhận</b>${budget ? ` (ngân sách: ${budget})` : ''}.`,
        '<b>Giữ bí mật.</b> Santa thật không bao giờ tiết lộ mình đang mua quà cho ai. Kể cả với lũ vịt.',
        '<b>Gói quà bằng cả tấm lòng.</b> Rái cá sẽ kiểm tra từng chiếc nơ.',
        '<b>Mang quà tới bữa tiệc</b> và tận hưởng khoảnh khắc người ấy mở quà.',
      ],
      note: 'Lời nhắn từ ban tổ chức:',
      watching: 'Santa Trưởng sẽ dõi theo bạn từ Bắc Cực (một cách vui vẻ, không đáng sợ đâu). Đừng làm Santa thất vọng nhé!',
      subject: ({ name, event, updated }) => (updated
        ? `Đổi kế hoạch rồi, Santa Nhí ${name}! Nhiệm vụ bí mật mới của bạn cho ${event}`
        : `Ho ho ho, Santa Nhí ${name}! Nhiệm vụ bí mật của bạn cho ${event}`),
      text: ({ name, event, link, budget, date, location, updated }) =>
        `Santa Nhí ${name} thân mến,\n\n` +
        (updated ? 'Đổi kế hoạch rồi! Có Santa mới tham gia nên các chú lùn đã giao cho bạn người nhận quà mới.\n\n' : `Chào mừng bạn tới ${event}! Santa Trưởng đây.\n\n`) +
        `Người nhận quà và danh sách điều ước của họ được niêm phong sau link này. Hãy tự mở và bấm nút mở:\n${link}\n\n` +
        `Chuẩn bị quà${budget ? ` (ngân sách: ${budget})` : ''} và giữ bí mật nhé!\n` +
        `${date ? `\nThời gian: ${date}` : ''}${location ? `\nĐịa điểm: ${location}` : ''}\n\nHo ho ho,\nSanta Trưởng`,
    },
    wish: {
      title: 'Điều ước vừa được cập nhật!',
      body: `<p>Tin nóng từ Bắc Cực: người nhận quà bí mật của bạn vừa <b>cập nhật danh sách điều ước</b>.
        Chim cánh cụt đã dán điều ước mới vào trang nhiệm vụ niêm phong của bạn rồi đó.</p>`,
      button: 'Xem điều ước mới nhất',
      hint: 'Link vẫn là trang nhiệm vụ niêm phong như cũ, nhớ tự mình mở nhé:',
      subject: (event) => `Điều ước mới cho nhiệm vụ ${event}`,
      text: ({ name, link }) => `Santa Nhí ${name} thân mến,\n\nNgười nhận quà của bạn vừa cập nhật danh sách điều ước. Xem điều ước mới nhất tại trang nhiệm vụ niêm phong:\n${link}\n\nHo ho ho,\nSanta Trưởng`,
    },
  },
  en: {
    memo: 'Official memo from the North Pole',
    footer: 'Penguin Logistics · Duck Delivery Dept. · Otter Wrapping Co. · Cat Cuddle Crew · Clownfish Reef Couriers · Polar Bear Snow Patrol',
    alt: 'Penguin, duck, otter, cat, clownfish, polar bear and Santa',
    when: 'When',
    where: 'Where',
    budget: 'Gift budget',
    sign: '<p>Ho ho ho,<br><b>Senior Santa</b><br><i>Head of Gift Operations, North Pole</i></p>',
    login: {
      title: 'Your sleigh key has arrived!',
      body: ({ name, event }) => `<p>Dear Junior Santa <b>${name}</b>,</p>
        <p>Senior Santa here. The penguins have checked the list twice, and your name is on it!
           You are invited to <b>${event}</b>.</p>
        <p>Click the magic button below to enter the workshop and spin the Wheel of Giving.
           The wheel will choose the lucky person you will prepare a gift for.</p>`,
      button: 'Enter the workshop',
      expiry: 'This magic link works for 3 days. If the button does not work, paste this into your browser:',
      subject: ({ name, event }) => `Junior Santa ${name}, your login link for ${event}`,
      text: ({ name, event, link }) => `Dear Junior Santa ${name},\n\nYou are invited to ${event}. Log in and spin the wheel here:\n${link}\n\nHo ho ho,\nSenior Santa`,
    },
    mission: {
      title: (updated) => (updated ? 'Change of plans, Junior Santa!' : 'Welcome to the party, Junior Santa!'),
      dear: (name) => `<p>Dear Junior Santa <b>${name}</b>,</p>`,
      updated: `<p>This is Senior Santa with a <b>change of plans</b>. A new Santa just arrived at the North Pole,
        and to make sure everyone gets a gift, the elves have given you a <b>new giftee</b>.
        Please forget your earlier giftee and keep it secret. If you already bought something, no worries:
        a good gift usually works for anyone, and the otters can re-wrap it.</p>`,
      intro: `<p>This is Senior Santa speaking from the North Pole workshop.
        The wheel has stopped spinning, the penguins waddled over with the results,
        the ducks quacked their approval, the otters are already practicing their ribbon knots,
        the cats are napping on the wrapping paper, and a clownfish swam all the way from the reef to deliver this letter.</p>`,
      welcome: (event) => `<p>Welcome to <b>${event}</b>! I am proud to have you on the team this year.</p>`,
      sealedLabel: 'Your top-secret giftee is sealed inside',
      qrAlt: 'QR code for your secret mission',
      scan: 'Scan it with your phone camera, or open your sealed link:',
      sealedNote: 'The page stays sealed until you press the open button. Open it yourself, and do not forward this letter!',
      missionTitle: 'Your mission, Junior Santa:',
      steps: (budget) => [
        '<b>Peek at their wish list</b> on your sealed mission page. It always shows their latest wishes.',
        `<b>Prepare a thoughtful gift for your giftee</b>${budget ? ` (budget: ${budget})` : ''}.`,
        '<b>Keep it secret.</b> A real Santa never reveals who they are shopping for. Not even to the ducks.',
        '<b>Wrap it with love.</b> The otters will be inspecting the bows.',
        '<b>Bring it to the party</b> and enjoy the moment they open it.',
      ],
      note: 'Note from the organizer:',
      watching: 'I will be watching from the North Pole (in a jolly, not creepy, way). Do not let me down!',
      subject: ({ name, event, updated }) => (updated
        ? `Change of plans, Junior Santa ${name}! Your new secret mission for ${event}`
        : `Ho ho ho, Junior Santa ${name}! Your secret mission for ${event}`),
      text: ({ name, event, link, budget, date, location, updated }) =>
        `Dear Junior Santa ${name},\n\n` +
        (updated ? 'Change of plans! A new Santa joined, so the elves gave you a new giftee.\n\n' : `Welcome to ${event}! This is Senior Santa speaking.\n\n`) +
        `Your giftee and their wish list are sealed behind this link. Open it yourself and press the open button:\n${link}\n\n` +
        `Prepare a gift${budget ? ` (budget: ${budget})` : ''} and keep it a secret!\n` +
        `${date ? `\nWhen: ${date}` : ''}${location ? `\nWhere: ${location}` : ''}\n\nHo ho ho,\nSenior Santa`,
    },
    wish: {
      title: 'Fresh wishes just arrived!',
      body: `<p>Hot news from the North Pole: your secret giftee just <b>updated their wish list</b>.
        The penguins have already pinned the new wishes to your sealed mission page.</p>`,
      button: 'See the latest wishes',
      hint: 'It is the same sealed mission page as before. Remember to open it yourself:',
      subject: (event) => `New wishes for your ${event} mission`,
      text: ({ name, link }) => `Dear Junior Santa ${name},\n\nYour giftee just updated their wish list. See the latest wishes on your sealed mission page:\n${link}\n\nHo ho ho,\nSenior Santa`,
    },
  },
};

const copyFor = (person) => COPY[person?.lang] || COPY.vi;

function layout(c, title, inner) {
  return `<!doctype html><html><body style="margin:0;background:#eef6f0;font-family:Georgia,'Times New Roman',serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef6f0;padding:24px 0;">
<tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fffdf9;border-radius:18px;overflow:hidden;border:5px solid #ee9b9b;">
    <tr><td style="background:repeating-linear-gradient(45deg,#ee9b9b 0 14px,#ffffff 14px 28px);height:14px;font-size:0;">&nbsp;</td></tr>
    <tr><td align="center" style="padding:28px 24px 8px;">
      <img src="cid:mascots@northpole" width="420" height="60" alt="${c.alt}" style="display:block;margin:0 auto;max-width:100%;height:auto;">
      <h1 style="margin:14px 0 0;color:#c65a5d;font-size:28px;">${title}</h1>
      <div style="color:#4b8a62;font-size:14px;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">${c.memo}</div>
    </td></tr>
    <tr><td style="padding:12px 36px 28px;color:#4f4a48;font-size:16px;line-height:1.6;">${inner}</td></tr>
    <tr><td align="center" style="background:#e4f3e8;color:#4b8a62;padding:14px;font-size:13px;">
      ${c.footer}
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

function eventLines(c, event) {
  const rows = [
    event.date && [c.when, event.date],
    event.location && [c.where, event.location],
    event.budget && [c.budget, event.budget],
  ].filter(Boolean);
  if (!rows.length) return '';
  return `<table role="presentation" cellpadding="6" style="margin:10px 0;background:#e4f3e8;border-radius:10px;width:100%;">
    ${rows.map(([k, v]) => `<tr><td style="color:#4b8a62;width:140px;"><b>${k}</b></td><td>${esc(v)}</td></tr>`).join('')}
  </table>`;
}

function button(href, label) {
  return `<p style="text-align:center;margin:26px 0;">
    <a href="${esc(href)}" style="background:#e88a8c;color:#fff;text-decoration:none;padding:14px 28px;border-radius:30px;font-weight:bold;font-size:17px;display:inline-block;">${label}</a>
  </p>`;
}

export function sendLoginEmail(participant, link, event) {
  const c = copyFor(participant);
  const html = layout(
    c,
    c.login.title,
    `${c.login.body({ name: esc(participant.name), event: esc(event.name) })}
     ${button(link, c.login.button)}
     <p style="font-size:13px;color:#777;">${c.login.expiry}<br>
        <span style="word-break:break-all;">${esc(link)}</span></p>
     ${c.sign}`,
  );
  return send(
    {
      to: `"${participant.name}" <${participant.email}>`,
      subject: c.login.subject({ name: participant.name, event: event.name }),
      html,
      text: c.login.text({ name: participant.name, event: event.name, link }),
    },
    `login link: ${link}`,
    new URL(link).origin,
  );
}

// The giftee's name and photo are never in the letter itself, only behind the QR code / short link,
// so the sending mailbox's "Sent" folder does not give the pairings away.
export async function sendAssignmentEmail(giver, link, event, baseUrl, { updated = false } = {}) {
  const c = copyFor(giver);
  const m = c.mission;
  const qr = await QRCode.toBuffer(link, { width: 440, margin: 2, color: { dark: '#4b8a62', light: '#ffffff' } });

  const html = layout(
    c,
    m.title(updated),
    `${m.dear(esc(giver.name))}
     ${updated ? m.updated : m.intro}
     ${m.welcome(esc(event.name))}
     <div style="text-align:center;background:#fdf1ee;border:3px dashed #ee9b9b;border-radius:16px;padding:20px;margin:20px 0;">
       <div style="color:#c65a5d;font-size:14px;letter-spacing:2px;text-transform:uppercase;margin-bottom:12px;">${m.sealedLabel}</div>
       <img src="cid:qr@northpole" width="220" height="220" alt="${m.qrAlt}" style="display:block;margin:0 auto;border-radius:12px;">
       <p style="margin:14px 0 4px;">${m.scan}</p>
       <a href="${esc(link)}" style="color:#c65a5d;font-weight:bold;font-size:17px;word-break:break-all;">${esc(link.replace(/^https?:\/\//, ''))}</a>
       <p style="font-size:13px;color:#8a817d;margin:10px 0 0;">${m.sealedNote}</p>
     </div>
     <p><b>${m.missionTitle}</b></p>
     <ol style="padding-left:22px;">
       ${m.steps(esc(event.budget)).map((s) => `<li>${s}</li>`).join('\n       ')}
     </ol>
     ${eventLines(c, event)}
     ${event.note ? `<p style="background:#fff6e6;border-radius:10px;padding:12px;"><b>${m.note}</b> ${esc(event.note)}</p>` : ''}
     <p>${m.watching}</p>
     ${c.sign}`,
  );

  // Kept so later wish-list notices can reply in the same thread.
  const thread = { messageId: newMessageId(), subject: m.subject({ name: giver.name, event: event.name, updated }) };
  await send(
    {
      to: `"${giver.name}" <${giver.email}>`,
      subject: thread.subject,
      messageId: thread.messageId,
      html,
      text: m.text({ name: giver.name, event: event.name, link, budget: event.budget, date: event.date, location: event.location, updated }),
      attachments: [{ filename: 'secret-mission-qr.png', content: qr, cid: 'qr@northpole' }],
    },
    `mission link: ${link}`,
    baseUrl,
  );
  return thread;
}

const newMessageId = () => `<${crypto.randomUUID()}@${(process.env.SMTP_USER || 'santa@northpole.example').split('@')[1]}>`;

// Like the mission letter, this never names the giftee or copies their wishes:
// it just points back to the sealed page, which always shows the latest list.
export function sendWishUpdateEmail(giver, link, event, baseUrl, thread) {
  const c = copyFor(giver);
  const w = c.wish;
  const subject = thread?.subject ? `Re: ${thread.subject.replace(/^Re: /, '')}` : w.subject(event.name);
  const html = layout(
    c,
    w.title,
    `${c.mission.dear(esc(giver.name))}
     ${w.body}
     ${button(link, w.button)}
     <p style="font-size:13px;color:#8a817d;">${w.hint}<br><span style="word-break:break-all;">${esc(link)}</span></p>
     ${c.sign}`,
  );
  return send(
    {
      to: `"${giver.name}" <${giver.email}>`,
      subject,
      ...(thread?.messageId ? { inReplyTo: thread.messageId, references: [thread.messageId] } : {}),
      html,
      text: w.text({ name: giver.name, link }),
    },
    `wish update link: ${link}`,
    baseUrl,
  );
}
