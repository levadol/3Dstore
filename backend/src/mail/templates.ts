interface OrderItemView {
  titleAtBuy: string;
  priceAtBuy: number;
  quantity: number;
}

interface OrderView {
  id: number;
  customerName: string;
  email: string;
  phone: string | null;
  note: string | null;
  totalILS: number;
  items: OrderItemView[];
  createdAt: Date;
}

const BRAND = '#B5492A';
const DARK = '#2B2622';
const MUTED = '#4F463E';

type Dir = 'ltr' | 'rtl';

function itemsTable(items: OrderItemView[], dir: Dir = 'ltr'): string {
  const end = dir === 'rtl' ? 'left' : 'right';
  const rows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 0;color:${DARK};">${i.titleAtBuy} <span style="color:${MUTED};">× ${i.quantity}</span></td>
        <td style="padding:8px 0;text-align:${end};color:${DARK};font-weight:bold;">₪${(i.priceAtBuy * i.quantity).toFixed(2)}</td>
      </tr>`,
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;margin:16px 0;">${rows}</table>`;
}

function shell(title: string, body: string, dir: Dir = 'ltr'): string {
  const tagline =
    dir === 'rtl'
      ? 'מודלי STL איכותיים להדפסת תלת-ממד'
      : 'Premium STL models for 3D printing';
  return `
  <div dir="${dir}" style="font-family:Arial,Helvetica,sans-serif;background:#F4EEE6;padding:32px;">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E6DDD1;">
      <div style="background:${BRAND};padding:24px 32px;">
        <span dir="ltr" style="display:inline-block;color:#fff;font-size:22px;font-weight:800;">printworks<span style="opacity:.7;">3d</span></span>
      </div>
      <div style="padding:32px;">
        <h1 style="color:${DARK};font-size:22px;margin:0 0 16px;">${title}</h1>
        ${body}
      </div>
      <div style="padding:20px 32px;border-top:1px solid #E6DDD1;color:#6F665D;font-size:12px;">
        PrintWorks3D · ${tagline}
      </div>
    </div>
  </div>`;
}

export function orderConfirmationEmail(order: OrderView): { subject: string; html: string } {
  const body = `
    <p style="color:${MUTED};line-height:1.6;">
      שלום ${order.customerName}, תודה על ההזמנה! קיבלנו אותה וניצור איתכם קשר בקרוב.
    </p>
    <div style="background:#F4EEE6;border-radius:12px;padding:16px 20px;margin:20px 0;">
      <div style="color:${MUTED};font-size:13px;">מספר הזמנה</div>
      <div style="color:${DARK};font-size:20px;font-weight:800;">#${order.id}</div>
    </div>
    ${itemsTable(order.items, 'rtl')}
    <table style="width:100%;border-top:2px solid #E6DDD1;margin-top:8px;">
      <tr>
        <td style="padding-top:12px;color:${DARK};font-weight:bold;font-size:18px;">סה״כ</td>
        <td style="padding-top:12px;text-align:left;color:${DARK};font-weight:800;font-size:18px;">₪${order.totalILS.toFixed(2)}</td>
      </tr>
    </table>
    ${order.note ? `<p style="color:${MUTED};margin-top:20px;"><strong>ההערה שלכם:</strong> ${order.note}</p>` : ''}
    <p style="color:${MUTED};line-height:1.6;margin-top:24px;">
      ניצור איתכם קשר בכתובת <strong dir="ltr">${order.email}</strong>${order.phone ? ` או בטלפון <span dir="ltr">${order.phone}</span>` : ''} לגבי השלבים הבאים.
    </p>`;
  return {
    subject: `הזמנה #${order.id} התקבלה – PrintWorks3D`,
    html: shell('ההזמנה התקבלה 🎉', body, 'rtl'),
  };
}

export function adminNewOrderEmail(order: OrderView): { subject: string; html: string } {
  const body = `
    <p style="color:${MUTED};line-height:1.6;">A new order has been placed.</p>
    <div style="background:#F4EEE6;border-radius:12px;padding:16px 20px;margin:20px 0;">
      <div style="color:${DARK};"><strong>#${order.id}</strong> · ${new Date(order.createdAt).toLocaleString()}</div>
      <div style="color:${MUTED};margin-top:6px;">
        ${order.customerName}<br/>
        ${order.email}${order.phone ? `<br/>${order.phone}` : ''}
      </div>
    </div>
    ${itemsTable(order.items)}
    <table style="width:100%;border-top:2px solid #E6DDD1;">
      <tr>
        <td style="padding-top:12px;color:${DARK};font-weight:bold;">Total</td>
        <td style="padding-top:12px;text-align:right;color:${DARK};font-weight:800;">₪${order.totalILS.toFixed(2)}</td>
      </tr>
    </table>
    ${order.note ? `<p style="color:${MUTED};margin-top:20px;"><strong>Note:</strong> ${order.note}</p>` : ''}`;
  return {
    subject: `New order #${order.id} — ₪${order.totalILS.toFixed(2)}`,
    html: shell('New order received', body),
  };
}
