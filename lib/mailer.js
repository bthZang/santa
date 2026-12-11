import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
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

function layout(title, inner) {
  return `<!doctype html><html><body style="margin:0;background:#eef6f0;font-family:Georgia,'Times New Roman',serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef6f0;padding:24px 0;">
<tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fffdf9;border-radius:18px;overflow:hidden;border:5px solid #ee9b9b;">
    <tr><td style="background:repeating-linear-gradient(45deg,#ee9b9b 0 14px,#ffffff 14px 28px);height:14px;font-size:0;">&nbsp;</td></tr>
    <tr><td align="center" style="padding:28px 24px 8px;">
      <img src="cid:mascots@northpole" width="380" height="60" alt="Penguin, duck, otter, cat, clownfish and Santa" style="display:block;margin:0 auto;max-width:100%;height:auto;">
      <h1 style="margin:14px 0 0;color:#c65a5d;font-size:28px;">${title}</h1>
      <div style="color:#4b8a62;font-size:14px;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">Official memo from the North Pole</div>
    </td></tr>
    <tr><td style="padding:12px 36px 28px;color:#4f4a48;font-size:16px;line-height:1.6;">${inner}</td></tr>
    <tr><td align="center" style="background:#e4f3e8;color:#4b8a62;padding:14px;font-size:13px;">
      Penguin Logistics · Duck Delivery Dept. · Otter Wrapping Co. · Cat Cuddle Crew · Clownfish Reef Couriers
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

function eventLines(event) {
  const rows = [
    event.date && ['When', event.date],
    event.location && ['Where', event.location],
    event.budget && ['Gift budget', event.budget],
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
  const html = layout(
    'Your sleigh key has arrived!',
    `<p>Dear Junior Santa <b>${esc(participant.name)}</b>,</p>
     <p>Senior Santa here. The penguins have checked the list twice, and your name is on it!
        You are invited to <b>${esc(event.name)}</b>.</p>
     <p>Click the magic button below to enter the workshop and spin the Wheel of Giving.
        The wheel will choose the lucky person you will prepare a gift for.</p>
     ${button(link, 'Enter the workshop')}
     <p style="font-size:13px;color:#777;">This magic link works for 3 days. If the button does not work, paste this into your browser:<br>
        <span style="word-break:break-all;">${esc(link)}</span></p>
     <p>Ho ho ho,<br><b>Senior Santa</b><br><i>Head of Gift Operations, North Pole</i></p>`,
  );
  return send(
    {
      to: `"${participant.name}" <${participant.email}>`,
      subject: `Junior Santa ${participant.name}, your login link for ${event.name}`,
      html,
      text: `Dear Junior Santa ${participant.name},\n\nYou are invited to ${event.name}. Log in and spin the wheel here:\n${link}\n\nHo ho ho,\nSenior Santa`,
    },
    `login link: ${link}`,
    new URL(link).origin,
  );
}

// The giftee's name and photo are never in the letter itself, only behind the QR code / short link,
// so the sending mailbox's "Sent" folder does not give the pairings away.
export async function sendAssignmentEmail(giver, link, event, baseUrl, { updated = false } = {}) {
  const qr = await QRCode.toBuffer(link, { width: 440, margin: 2, color: { dark: '#4b8a62', light: '#ffffff' } });
  const intro = updated
    ? `<p>This is Senior Santa with a <b>change of plans</b>. A new Santa just arrived at the North Pole,
        and to make sure everyone gets a gift, the elves have given you a <b>new giftee</b>.
        Please forget your earlier giftee and keep it secret. If you already bought something, no worries:
        a good gift usually works for anyone, and the otters can re-wrap it.</p>`
    : `<p>This is Senior Santa speaking from the North Pole workshop.
        The wheel has stopped spinning, the penguins waddled over with the results,
        the ducks quacked their approval, the otters are already practicing their ribbon knots,
        the cats are napping on the wrapping paper, and a clownfish swam all the way from the reef to deliver this letter.</p>`;

  const html = layout(
    updated ? 'Change of plans, Junior Santa!' : 'Welcome to the party, Junior Santa!',
    `<p>Dear Junior Santa <b>${esc(giver.name)}</b>,</p>
     ${intro}
     <p>Welcome to <b>${esc(event.name)}</b>! I am proud to have you on the team this year.</p>
     <div style="text-align:center;background:#fdf1ee;border:3px dashed #ee9b9b;border-radius:16px;padding:20px;margin:20px 0;">
       <div style="color:#c65a5d;font-size:14px;letter-spacing:2px;text-transform:uppercase;margin-bottom:12px;">Your top-secret giftee is sealed inside</div>
       <img src="cid:qr@northpole" width="220" height="220" alt="QR code for your secret mission" style="display:block;margin:0 auto;border-radius:12px;">
       <p style="margin:14px 0 4px;">Scan it with your phone camera, or open your sealed link:</p>
       <a href="${esc(link)}" style="color:#c65a5d;font-weight:bold;font-size:17px;word-break:break-all;">${esc(link.replace(/^https?:\/\//, ''))}</a>
       <p style="font-size:13px;color:#8a817d;margin:10px 0 0;">The page stays sealed until you press the open button. Open it yourself, and do not forward this letter!</p>
     </div>
     <p><b>Your mission, Junior Santa:</b></p>
     <ol style="padding-left:22px;">
       <li><b>Peek at their wish list</b> on your sealed mission page. It always shows their latest wishes.</li>
       <li><b>Prepare a thoughtful gift for your giftee</b>${event.budget ? ` (budget: ${esc(event.budget)})` : ''}.</li>
       <li><b>Keep it secret.</b> A real Santa never reveals who they are shopping for. Not even to the ducks.</li>
       <li><b>Wrap it with love.</b> The otters will be inspecting the bows.</li>
       <li><b>Bring it to the party</b> and enjoy the moment they open it.</li>
     </ol>
     ${eventLines(event)}
     ${event.note ? `<p style="background:#fff6e6;border-radius:10px;padding:12px;"><b>Note from the organizer:</b> ${esc(event.note)}</p>` : ''}
     <p>I will be watching from the North Pole (in a jolly, not creepy, way). Do not let me down!</p>
     <p>Ho ho ho,<br><b>Senior Santa</b><br><i>Head of Gift Operations, North Pole</i></p>`,
  );

  return send(
    {
      to: `"${giver.name}" <${giver.email}>`,
      subject: updated
        ? `Change of plans, Junior Santa ${giver.name}! Your new secret mission for ${event.name}`
        : `Ho ho ho, Junior Santa ${giver.name}! Your secret mission for ${event.name}`,
      html,
      text:
        `Dear Junior Santa ${giver.name},\n\n` +
        (updated
          ? 'Change of plans! A new Santa joined, so the elves gave you a new giftee.\n\n'
          : `Welcome to ${event.name}! This is Senior Santa speaking.\n\n`) +
        `Your giftee and their wish list are sealed behind this link. Open it yourself and press the open button:\n${link}\n\n` +
        `Prepare a gift${event.budget ? ` (budget: ${event.budget})` : ''} and keep it a secret!\n` +
        `${event.date ? `\nWhen: ${event.date}` : ''}${event.location ? `\nWhere: ${event.location}` : ''}\n\nHo ho ho,\nSenior Santa`,
      attachments: [{ filename: 'secret-mission-qr.png', content: qr, cid: 'qr@northpole' }],
    },
    `mission link: ${link}`,
    baseUrl,
  );
}

