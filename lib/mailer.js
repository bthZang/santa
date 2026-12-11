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
    memo: 'Thư được gửi từ xưởng quà Bắc Cực',
    footer: 'Hậu cần Chim Cánh Cụt',
    alt: 'Chim cánh cụt, vịt, rái cá, mèo, cá hề, gấu Bắc Cực và ông già Noel',
    when: 'Thời gian',
    where: 'Địa điểm',
    budget: 'Ngân sách',
    sign: '<p>Ho ho ho,<br><b>Senior Santa</b><br><i>Trưởng xưởng quà, Bắc Cực</i></p>',
    login: {
      title: 'Chìa khoá xe tuần lộc tới rồi nè!',
      body: ({ name, event }) => `<p>Gửi Santa tập sự <b>${name}</b>,</p>
        <p>Senior Santa đây! Chim cánh cụt đã dò danh sách hai lần, và có tên bạn trong đó nha.
           Bạn được mời tới <b>${event}</b>.</p>
        <p>Bấm nút bên dưới để vào xưởng quà và quay vòng quay. Vòng quay sẽ chọn giúp bạn người may mắn được nhận quà từ bạn.</p>`,
      button: 'Vào xưởng quà',
      expiry: 'Link dùng được trong 3 ngày. Nếu nút không bấm được thì bạn dán link này vào trình duyệt nha:',
      subject: ({ name, event }) => `Santa tập sự ${name} ơi, link vào ${event} của bạn đây`,
      text: ({ name, event, link }) => `Gửi Santa tập sự ${name},\n\nBạn được mời tới ${event}. Vào đây để quay vòng quay nha:\n${link}\n\nHo ho ho,\nSenior Santa`,
    },
    mission: {
      title: (updated) => (updated ? 'Đổi kế hoạch rồi, Santa tập sự ơi!' : 'Senior Santa đem đến cho bạn<br>1 <i>Bí mật</i>'),
      dear: (name) => `<p>Dear Santa tập sự <b>${name}</b>,</p>`,
      updated: `<p>Senior Santa đây, có chút <b>thay đổi kế hoạch</b>. Vừa có thêm một bạn mới tham gia,
        và để ai cũng có quà, bạn đã được đổi sang <b>một <i>Bí mật</i> mới</b>.
        Hãy quên người cũ đi và giữ bí mật nhé. Lỡ mua quà rồi cũng đừng lo, quà xịn thì ai cũng thích.</p>`,
      intro: `<p>Senior Santa đây, hiện ta đang bị mắc kẹt ở xưởng quà Bắc Cực vì lượng điều ước quá tải và rất cần sự giúp đỡ từ bạn.
        Hãy giúp ta hoàn thành ít nhất 1 điều trong Wish list của <i>Bí mật</i> của bạn, các gợi ý đều được tổng hợp ở dưới đây.
        Hãy kiểm tra cẩn thận và hoàn thành nhiệm vụ đúng hạn.</p>`,
      sealedLabel: '<i>Bí mật</i> của bạn đang được giấu ở đây',
      qrAlt: 'Mã QR mở nhiệm vụ bí mật của bạn',
      scan: 'Quét bằng camera điện thoại, hoặc bấm vào link bí mật này:',
      sealedNote: 'Trang sẽ được che kín cho tới khi bạn bấm nút mở. Bạn tự mở nha, đừng chuyển tiếp thư này cho ai nhé!',
      missionTitle: 'Nhiệm vụ của Santa tập sự:',
      steps: (budget) => [
        '<b>Ngó qua Wish list</b> trên trang nhiệm vụ bí mật. Trang luôn hiện những món mới nhất.',
        `<b>Chuẩn bị một món quà thật xịn</b>${budget ? ` (ngân sách: ${budget})` : ''}.`,
        '<b>Giữ bí mật tuyệt đối.</b> 1 Santa xuất sắc không bao giờ khai mình mua quà cho ai, kể cả với lũ vịt.',
        '<b>Gói quà thật xinh</b> và nhớ ghi tên người nhận trên món quà, sau cùng hãy bọc nó bằng 1 túi đen kín, đảm bảo bí mật của bạn không thể bị rò rỉ.',
        '<b>Bí mật đặt quà dưới gốc cây thông</b> trước khi bữa tiệc diễn ra. Nếu gặp khó khăn hãy liên lạc với Chim Cánh Cụt, Cánh Cụt sẽ giúp bạn.',
      ],
      note: 'Lời nhắn từ Senior Santa:',
      watching: 'Senior Santa sẽ dõi theo bạn từ Bắc Cực!',
      text: ({ name, link, budget, date, location, updated }) =>
        `Dear Santa tập sự ${name},\n\n` +
        (updated
          ? 'Đổi kế hoạch rồi! Có bạn mới tham gia nên Senior Santa đã đổi cho bạn một Bí mật mới.\n\n'
          : 'Senior Santa đây, hiện ta đang bị mắc kẹt ở xưởng quà Bắc Cực vì lượng điều ước quá tải và rất cần sự giúp đỡ từ bạn. ' +
            'Hãy giúp ta hoàn thành ít nhất 1 điều trong Wish list của Bí mật của bạn.\n\n') +
        `Bí mật của bạn và Wish list đang được giấu sau link này. Bạn tự mở rồi bấm nút mở nha:\n${link}\n\n` +
        `Chuẩn bị một món quà thật xịn${budget ? ` (ngân sách: ${budget})` : ''}, gói thật xinh, ghi tên người nhận, bọc túi đen kín ` +
        'và bí mật đặt dưới gốc cây thông trước khi bữa tiệc diễn ra.\n' +
        `${date ? `\nThời gian: ${date}` : ''}${location ? `\nĐịa điểm: ${location}` : ''}\n\nSenior Santa sẽ dõi theo bạn từ Bắc Cực!\nSenior Santa`,
    },
    wish: {
      title: 'Wish list vừa có món mới!',
      body: `<p>Tin nóng từ Bắc Cực: người bạn sẽ tặng quà vừa <b>cập nhật Wish list</b> đó.
        Chim cánh cụt đã ghim mấy món mới lên trang nhiệm vụ bí mật của bạn rồi nha.</p>`,
      button: 'Xem Wish list mới nhất',
      hint: 'Vẫn là trang nhiệm vụ bí mật lúc trước, bạn nhớ tự mở nha:',
      subject: (event) => `Wish list mới cho nhiệm vụ ${event}`,
      text: ({ name, link }) => `Gửi Santa tập sự ${name},\n\nNgười bạn sẽ tặng quà vừa cập nhật Wish list. Xem những món mới nhất ở trang nhiệm vụ bí mật nha:\n${link}\n\nHo ho ho,\nSenior Santa`,
    },
  },
  en: {
    memo: 'Sent from the North Pole gift workshop',
    footer: 'Penguin Logistics',
    alt: 'Penguin, duck, otter, cat, clownfish, polar bear and Santa',
    when: 'When',
    where: 'Where',
    budget: 'Gift budget',
    sign: '<p>Ho ho ho,<br><b>Senior Santa</b><br><i>Head of Gift Operations, North Pole</i></p>',
    login: {
      title: 'Your sleigh key has arrived!',
      body: ({ name, event }) => `<p>Dear Junior Santa <b>${name}</b>,</p>
        <p>I'm Senior Santa. The penguins have checked the list twice, and your name is on it!
           You are invited to <b>${event}</b>.</p>
        <p>Click the magic button below to enter the workshop and spin the Wheel of Fate.
           The wheel will choose the lucky person you will prepare a gift for.</p>`,
      button: 'Enter the workshop',
      expiry: 'This magic link works for 3 days. If the button does not work, paste this into your browser:',
      subject: ({ name, event }) => `Junior Santa ${name}, your login link for ${event}`,
      text: ({ name, event, link }) => `Dear Junior Santa ${name},\n\nYou are invited to ${event}. Log in and spin the wheel here:\n${link}\n\nHo ho ho,\nSenior Santa`,
    },
    mission: {
      title: (updated) => (updated ? 'Change of plans, Junior Santa!' : 'Senior Santa brings you<br>a <i>Secret</i>'),
      dear: (name) => `<p>Dear Junior Santa <b>${name}</b>,</p>`,
      updated: `<p>I'm Senior Santa, and I have a <b>change of plans</b>. A new Santa just joined,
        so to make sure everyone gets a gift, you now have a <b>new <i>Secret</i></b>.
        Please forget the earlier one and keep it secret. If you already bought something, no worries:
        a great gift works for anyone.</p>`,
      intro: `<p>I'm Senior Santa. I am stuck at the North Pole gift workshop with far too many wishes, and I really need your help.
        Please help me make at least 1 wish on your <i>Secret</i>'s Wish list come true. All the hints are gathered below.
        Check them carefully and complete your mission on time.</p>`,
      sealedLabel: 'Your <i>Secret</i> is sealed inside',
      qrAlt: 'QR code for your secret mission',
      scan: 'Scan it with your phone camera, or open your sealed link:',
      sealedNote: 'The page stays sealed until you press the open button. Open it yourself, and do not forward this letter!',
      missionTitle: 'Your mission, Junior Santa:',
      steps: (budget) => [
        '<b>Peek at the Wish list</b> on your secret mission page. It always shows the latest wishes.',
        `<b>Prepare a really great gift</b>${budget ? ` (budget: ${budget})` : ''}.`,
        '<b>Keep it top secret.</b> A great Santa never tells who they are shopping for, not even the ducks.',
        '<b>Wrap it nicely</b> and write the recipient\'s name on the gift. Finally, put it in a sealed black bag so your secret can never leak.',
        '<b>Secretly place it under the Christmas tree</b> before the party starts. If you run into any trouble, contact the Penguin, the Penguin will help you.',
      ],
      note: 'Note from Senior Santa:',
      watching: 'Senior Santa will be watching you from the North Pole!',
      text: ({ name, link, budget, date, location, updated }) =>
        `Dear Junior Santa ${name},\n\n` +
        (updated
          ? 'Change of plans! A new Santa joined, so Senior Santa gave you a new Secret.\n\n'
          : "I'm Senior Santa. I am stuck at the North Pole gift workshop with far too many wishes, and I really need your help. " +
            "Please help me make at least 1 wish on your Secret's Wish list come true.\n\n") +
        `Your Secret and their Wish list are sealed behind this link. Open it yourself and press the open button:\n${link}\n\n` +
        `Prepare a really great gift${budget ? ` (budget: ${budget})` : ''}, wrap it nicely, write the recipient's name on it, put it in a sealed black bag ` +
        'and secretly place it under the Christmas tree before the party starts.\n' +
        `${date ? `\nWhen: ${date}` : ''}${location ? `\nWhere: ${location}` : ''}\n\nSenior Santa will be watching you from the North Pole!\nSenior Santa`,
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
  const subject = updated ? `Secret Santa - Change of plans for ${event.name}` : `Secret Santa - Welcome to ${event.name}`;
  const qr = await QRCode.toBuffer(link, { width: 440, margin: 2, color: { dark: '#4b8a62', light: '#ffffff' } });

  const html = layout(
    c,
    m.title(updated),
    `${m.dear(esc(giver.name))}
     ${updated ? m.updated : m.intro}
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
  const thread = { messageId: newMessageId(), subject };
  await send(
    {
      to: `"${giver.name}" <${giver.email}>`,
      subject: thread.subject,
      messageId: thread.messageId,
      html,
      text: m.text({ name: giver.name, link, budget: event.budget, date: event.date, location: event.location, updated }),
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
