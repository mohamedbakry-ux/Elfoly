/* =========================================================
   عطارة الفولي — البيانات والمنطق وإدارة الحالة السحابية
   ========================================================= */

const SUPABASE_URL = 'https://irzixqaadyobsuzovxsh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlyeml4cWFhZHlvYnN1em92eHNoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwODM3ODgsImV4cCI6MjExMjY1OTc4OH0.SBV4P5uTSVUqg4gaXWvKlCVSbo5Wx4AnN3VtD8P-V0s';
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

/* ---------- أدوات مساعدة ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pn = n => Number(n || 0).toLocaleString('ar-EG');
const clone = o => JSON.parse(JSON.stringify(o));
const ld = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const nz = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652\u0640]/g, '');
const pic = (e, cls) => e.includes('/') ? `<img src="${esc(e)}" alt="" class="${cls} object-cover" onerror="this.outerHTML='📦'">` : e;

/* ---------- الأوزان والأقسام ---------- */
const W = {
  att: [[125,'تُمن كيلو'],[250,'رُبع كيلو'],[500,'نُص كيلو'],[1000,'كيلو'],[2000,'2 كيلو']],
  leg: [[250,'رُبع كيلو'],[500,'نُص كيلو'],[1000,'كيلو'],[2000,'2 كيلو'],[5000,'5 كيلو']],
  ela: [[500,'نُص كيلو'],[1000,'كيلو'],[2000,'2 كيلو'],[5000,'5 كيلو'],[25000,'شكارة كاملة (25 كجم)']]
};
const DN = { att:'العطارة', leg:'البقوليات السايبة', ela:'العلافة', pkg:'المغلفة والسوبر ماركت', deals:'العروض والخصومات' };

/* ---------- المنتجات الابتدائية ---------- */
const seed = `att|فلفل أسود مطحون|420|images/فلفل ناعم.webp|كجم|
att|فلفل أسود برازيلي حصى|440|images/3etara.jpg|كجم|
att|كمون بلدي حصى|380|images/kamon 7asa.webp|كجم|320
att|كمون بلدي ناعم|400|images/كمون ناعم.webp|كجم|
att|كزبرة ناشفة|160|🌱|كجم|
att|قرفة عيدان|300|images/قرفة عيدان.avif|كجم|
att|حبهان فاخر|1800|images/حبهان.webp|كجم|
att|يانسون|220|images/ينسون.jpg|كجم|185
att|زنجبيل مطحون|260|images/زنجبيل مطحون.webp|كجم|
leg|عدس أصفر|70|🟡|كجم|
leg|فاصوليا بيضاء|95|⚪|كجم|
leg|حمص شامي|110|🟤|كجم|
leg|فول بلدي|65|🫘|كجم|58
leg|لوبيا|100|🫛|كجم|
leg|عدس أسود|85|⚫|كجم|
ela|ذرة صفراء|18|🌽|كجم|
ela|قمح علف|17|🌾|كجم|
ela|شعير|15|🌾|كجم|
ela|علف دواجن نمو|22|🐔|كجم|19
ela|ردة ناعمة|14|🐄|كجم|
pkg|زيت عباد الشمس ١ لتر|78|🛢️|زجاجة|
pkg|سمنة نباتية|54|🧈|علبة|
pkg|تونة معلبة|62|🥫|علبة|
pkg|مكرونة|12|🍝|باكت|
pkg|سكر ١ كجم|28|🍚|باكت|
pkg|صلصة طماطم|15|🍅|علبة|
pkg|باقة التموين الشهرية (زيت+سكر+رز+شاي+مكرونة)|480|🎁|باقة|399`;

const P0 = seed.split('\n').map((l, i) => {
  const a = l.split('|');
  return { id: i + 1, d: a[0], n: a[1], price: +a[2], e: a[3], u: a[4], sale: +a[5] || 0, deal: !!a[5], oos: false };
});

/* ---------- إعدادات المتجر الابتدائية ---------- */
const S0 = {
  name: 'عطارة الفولي',
  slogan: 'خبرة سنين في أجود أنواع العطارة والمنتجات الغذائية',
  phones: ['0100 123 4567', '0122 765 4321'],
  wa: '201001234567',
  hours: 'يوميًا من 8 ص حتى 11 م',
  areas: { 'وسط البلد':20, 'سموحة':25, 'العجمي':35, 'المنتزه':30, 'خارج المدينة':50 }
};

/* ---------- الحالة العامة ---------- */
let P = clone(P0);
let S = clone(S0);
let O = [];
let C = ld('foly_cart', []);
let tab = 'all';
let q = '';
let selW = {};
let selQ = {};
let admTab = 'orders';
let admLogged = false;

/* ---------- طبقة الاتصال بـ Supabase ---------- */
const DB = {
  async loadAll() {
    try {
      const [prRes, stRes] = await Promise.all([
        sb.from('products').select('*').order('id', { ascending: true }),
        sb.from('settings').select('*').eq('id', 1).maybeSingle()
      ]);
      P = prRes.data?.length
        ? prRes.data.map(p => ({ ...p, e: p.e || '📦', u: p.u || 'كجم', oos: !!p.oos, deal: !!p.deal, sale: +p.sale || 0, price: +p.price }))
        : clone(P0);
      S = stRes.data?.config ? stRes.data.config : clone(S0);
    } catch (err) {
      P = clone(P0); S = clone(S0);
    }
  },
  async loadOrders() {
    const { data } = await sb.from('orders').select('*').order('no', { ascending: false });
    O = data || [];
  },
  async saveProducts(list) {
    const { error } = await sb.from('products').upsert(list);
    if (error) { toast('خطأ في الحفظ: تأكد من تسجيل الدخول'); return false; }
    P = clone(list); return true;
  },
  async deleteProduct(id) {
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) { toast('خطأ في الحذف'); return false; }
    P = P.filter(p => p.id != id); return true;
  },
  async saveSettings(cfg) {
    const { error } = await sb.from('settings').upsert({ id: 1, config: cfg });
    if (error) { toast('خطأ في حفظ الإعدادات'); return false; }
    S = clone(cfg); return true;
  },
  // يحاول الإدخال، ولو عمود غير موجود في الجدول يشيله ويعيد المحاولة تلقائيًا
  async createOrder(orderObj) {
    const obj = { ...orderObj };
    for (let i = 0; i < 10; i++) {
      const { error } = await sb.from('orders').insert([obj]);
      if (!error) return obj;
      const m = /Could not find the '([^']+)' column/.exec(error.message || '');
      if (m && m[1] in obj) { delete obj[m[1]]; continue; }
      throw error;
    }
    throw new Error('تعذر حفظ الطلب');
  },
  async isAdmin() {
    const { data } = await sb.auth.getSession();
    return !!data.session;
  },
  async login(email, password) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    return !error;
  },
  async logout() {
    await sb.auth.signOut();
  }
};

/* ---------- التنبيهات والسلة ---------- */
function toast(msg) {
  let t = $('#toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'fixed bottom-5 right-5 z-50 em px-4 py-3 rounded-xl shadow-lg font-bold transition-opacity';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(t._tm);
  t._tm = setTimeout(() => { t.style.opacity = '0'; }, 4000);
}

const unitPrice = p => (p.deal && p.sale > 0) ? p.sale : p.price;
const saveCart = () => { sv('foly_cart', C); renderCartUI(); };

function addToCart(id) {
  const p = P.find(x => x.id == id);
  if (!p || p.oos) return;
  const isBulk = !!W[p.d];
  const g = isBulk ? (selW[p.id] || W[p.d][2][0]) : 0;
  const qty = isBulk ? 1 : (selQ[p.id] || 1);
  const price = isBulk ? Math.round(unitPrice(p) * (g / 1000)) : unitPrice(p) * qty;
  const label = isBulk ? (W[p.d].find(x => x[0] === g)?.[1] || `${g} جم`) : `${qty} ${p.u}`;
  const key = `${p.id}_${g}`;
  const ex = C.find(x => x.key === key);
  if (ex) {
    ex.qty += qty;
    ex.total += price;
  } else {
    C.push({ key, id: p.id, n: p.n, e: p.e, g, qty, label, unit: isBulk ? Math.round(unitPrice(p) * (g / 1000)) : unitPrice(p), total: price });
  }
  saveCart();
  toast(`تمت إضافة "${p.n}" إلى السلة`);
}

/* ---------- رسم الهيدر والأقسام ---------- */
function renderHeader() {
  $('#nm').textContent = S.name;
  $('#sl').textContent = S.slogan;
  $('#top').innerHTML = `
    <div class="flex flex-wrap gap-4">
      ${S.phones.map(ph => `<a href="tel:${esc(ph.replace(/\s+/g,''))}" class="hover:underline">📞 ${esc(ph)}</a>`).join('')}
      <a href="https://wa.me/${esc(S.wa)}" target="_blank" class="gd font-bold hover:underline">💬 واتساب</a>
    </div>
    <div>🕒 ${esc(S.hours)}</div>
  `;
  const tabs = [['all','الكل'], ['deals','🔥 العروض'], ['att',DN.att], ['leg',DN.leg], ['ela',DN.ela], ['pkg',DN.pkg]];
  $('#nav').innerHTML = tabs.map(([k, lbl]) => `
    <button data-tab="${k}" class="px-4 py-3 font-bold whitespace-nowrap border-b-4 transition ${tab === k ? 'border-[#C8963E] text-[#1B4332]' : 'border-transparent text-stone-500 hover:text-[#1B4332]'}">${lbl}</button>
  `).join('');
}

/* ---------- رسم المنتجات ---------- */
function renderStore() {
  const nq = nz(q.trim());
  const list = P.filter(p => {
    if (tab === 'deals' && !p.deal) return false;
    if (tab !== 'all' && tab !== 'deals' && p.d !== tab) return false;
    if (nq && !nz(p.n).includes(nq) && !nz(DN[p.d] || '').includes(nq)) return false;
    return true;
  });

  if (!list.length) {
    $('#view').innerHTML = `<div class="text-center py-16 text-stone-500 text-lg">لا توجد أصناف مطابقة لبحثك حالياً.</div>`;
    return;
  }

  $('#view').innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
      ${list.map(p => {
        const isBulk = !!W[p.d];
        const wList = W[p.d] || [];
        const curW = selW[p.id] || (wList[2]?.[0] || 1000);
        const curQ = selQ[p.id] || 1;
        const up = unitPrice(p);
        const finalPrice = isBulk ? Math.round(up * (curW / 1000)) : up * curQ;
        const picHtml = p.e.includes('/')
          ? `<div class="h-40 w-full rounded-lg overflow-hidden bg-stone-100 mb-3">${pic(p.e, 'w-full h-full')}</div>`
          : `<div class="h-32 w-full rounded-lg bg-[#F5EFE6] flex items-center justify-center text-6xl mb-3">${esc(p.e)}</div>`;

        return `
          <div class="bg-white bd rounded-xl p-4 flex flex-col justify-between shadow-sm relative ${p.oos ? 'opacity-60' : ''}">
            ${p.deal && p.sale ? `<span class="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">خصم</span>` : ''}
            ${p.oos ? `<span class="absolute top-3 left-3 bg-stone-800 text-white text-xs font-bold px-2.5 py-1 rounded-full">نفدت الكمية</span>` : ''}
            <div>
              ${picHtml}
              <div class="text-xs gd font-bold">${esc(DN[p.d] || '')}</div>
              <h3 class="font-bold text-lg text-[#1B4332] mt-0.5">${esc(p.n)}</h3>
              <div class="mt-1 flex items-baseline gap-2">
                <span class="font-bold text-xl text-[#1B4332]">${pn(up)} ج.م</span>
                <span class="text-xs text-stone-500">/ ${esc(p.u)}</span>
                ${p.deal && p.sale ? `<span class="text-sm text-stone-400 line-through">${pn(p.price)} ج.م</span>` : ''}
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-stone-100">
              ${isBulk ? `
                <div class="flex flex-wrap gap-1.5 mb-3">
                  ${wList.map(([g, lbl]) => `
                    <button data-w="${p.id}:${g}" class="text-xs px-2.5 py-1 rounded-lg border font-bold ${curW === g ? 'em border-[#1B4332]' : 'bg-stone-50 border-stone-200 text-stone-700'}">${lbl}</button>
                  `).join('')}
                </div>
              ` : `
                <div class="flex items-center justify-between mb-3">
                  <span class="text-sm text-stone-600">الكمية (${esc(p.u)}):</span>
                  <div class="flex items-center gap-2">
                    <button data-q="${p.id}:-1" class="w-8 h-8 rounded-lg bg-stone-100 font-bold">-</button>
                    <span class="font-bold w-6 text-center">${pn(curQ)}</span>
                    <button data-q="${p.id}:1" class="w-8 h-8 rounded-lg bg-stone-100 font-bold">+</button>
                  </div>
                </div>
              `}
              <button data-add="${p.id}" ${p.oos ? 'disabled' : ''} class="btn w-full justify-center">
                ${p.oos ? 'غير متوفر حالياً' : `أضف للسلة — ${pn(finalPrice)} ج.م`}
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/* ---------- رسم السلة ---------- */
function renderCartUI() {
  const count = C.reduce((s, x) => s + x.qty, 0);
  const sub = C.reduce((s, x) => s + x.total, 0);
  $('#cc').textContent = pn(count);

  const fbar = $('#fbar');
  if (count > 0 && location.hash !== '#admin') {
    fbar.className = 'md:hidden fixed bottom-3 left-3 right-3 z-30 em rounded-xl p-3 shadow-xl flex items-center justify-between';
    fbar.innerHTML = `
      <div><span class="font-bold">${pn(count)} أصناف</span> • <span class="gd font-bold">${pn(sub)} ج.م</span></div>
      <button data-a="cart" class="bg-[#C8963E] text-[#1B4332] font-bold px-4 py-1.5 rounded-lg">عرض السلة</button>
    `;
  } else {
    fbar.className = 'hide';
  }

  $('#dr').innerHTML = `
    <div class="flex items-center justify-between pb-3 border-b border-stone-300">
      <h2 class="f-amiri text-2xl font-bold text-[#1B4332]">🛒 سلة المشتريات</h2>
      <button data-a="close-cart" class="text-2xl px-2">✕</button>
    </div>
    ${!C.length ? `<div class="text-center py-16 text-stone-500">السلة فارغة حالياً</div>` : `
      <div class="divide-y divide-stone-200 my-3">
        ${C.map((x, idx) => `
          <div class="py-3 flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-[#1B4332]">${esc(x.n)}</div>
              <div class="text-xs text-stone-500">${esc(x.label)} × ${pn(x.qty)}</div>
              <div class="font-bold text-sm mt-0.5">${pn(x.total)} ج.م</div>
            </div>
            <div class="flex items-center gap-1.5">
              <button data-cq="${idx}:-1" class="w-7 h-7 rounded bg-stone-200 font-bold">-</button>
              <span class="w-6 text-center font-bold">${pn(x.qty)}</span>
              <button data-cq="${idx}:1" class="w-7 h-7 rounded bg-stone-200 font-bold">+</button>
              <button data-cdel="${idx}" class="text-red-600 mr-2 text-sm">حذف</button>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="border-t border-stone-300 pt-3">
        <div class="flex justify-between font-bold text-lg mb-3">
          <span>الإجمالي قبل التوصيل:</span>
          <span class="text-[#1B4332]">${pn(sub)} ج.م</span>
        </div>
        <button data-a="checkout" class="btn w-full justify-center text-lg py-3">إتمام الطلب</button>
      </div>
    `}
  `;
}

/* ---------- إتمام الطلب ---------- */
function openCheckout() {
  const sub = C.reduce((s, x) => s + x.total, 0);
  const areas = Object.entries(S.areas || {});
  const firstFee = areas[0]?.[1] || 0;
  $('#drawer').classList.add('hide');
  $('#modal').classList.remove('hide');
  $('#md').innerHTML = `
    <div class="flex items-center justify-between pb-3 border-b border-stone-300 mb-4">
      <h2 class="f-amiri text-2xl font-bold text-[#1B4332]">📋 بيانات التوصيل</h2>
      <button data-a="close-modal" class="text-2xl">✕</button>
    </div>
    <form id="chk-form" class="space-y-3">
      <div>
        <label class="block text-sm font-bold mb-1">الاسم بالكامل *</label>
        <input name="name" required class="inp" placeholder="اكتب اسمك">
      </div>
      <div>
        <label class="block text-sm font-bold mb-1">رقم الموبايل (يفضل واتساب) *</label>
        <input name="phone" required type="tel" class="inp" placeholder="01xxxxxxxxx">
      </div>
      <div>
        <label class="block text-sm font-bold mb-1">المنطقة *</label>
        <select name="area" id="chk-area" class="inp">
          ${areas.map(([k, v]) => `<option value="${esc(k)}" data-fee="${v}">${esc(k)} (+${pn(v)} ج.م توصيل)</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-sm font-bold mb-1">العنوان بالتفصيل *</label>
        <textarea name="addr" required rows="2" class="inp" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"></textarea>
      </div>
      <div>
        <label class="block text-sm font-bold mb-1">ملاحظات إضافية (اختياري)</label>
        <input name="note" class="inp" placeholder="مثال: الفلفل مطحون ناعم جداً">
      </div>
      <div class="bg-white p-3 rounded-lg border border-stone-200 text-sm space-y-1">
        <div class="flex justify-between"><span>قيمة الطلبات:</span><b>${pn(sub)} ج.م</b></div>
        <div class="flex justify-between"><span>مصاريف التوصيل:</span><b id="chk-fee">${pn(firstFee)} ج.م</b></div>
        <div class="flex justify-between text-base font-bold text-[#1B4332] pt-1 border-t"><span>الإجمالي النهائي:</span><span id="chk-tot">${pn(sub + firstFee)} ج.م</span></div>
      </div>
      <button type="submit" class="btn w-full justify-center text-lg py-3">تأكيد الطلب الآن</button>
    </form>
  `;
  $('#chk-area').onchange = e => {
    const fee = +e.target.selectedOptions[0].dataset.fee || 0;
    $('#chk-fee').textContent = `${pn(fee)} ج.م`;
    $('#chk-tot').textContent = `${pn(sub + fee)} ج.م`;
  };
  $('#chk-form').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const area = fd.get('area');
    const fee = S.areas[area] || 0;
    const orderObj = {
      // أعمدة الجدول القديم
      name: fd.get('name'),
      time: new Date().toISOString(),
      tel: fd.get('phone'),
      addr: fd.get('addr'),
      pay: 'الدفع عند الاستلام',
      sub: sub,
      fee: fee,
      // أعمدة الجدول الجديد
      customer_name: fd.get('name'),
      phone: fd.get('phone'),
      area,
      address: fd.get('addr'),
      note: fd.get('note') || '',
      items: C,
      subtotal: sub,
      delivery_fee: fee,
      total: sub + fee,
      status: 'جديد'
    };
    try {
      await DB.createOrder(orderObj);
      const lines = C.map(x => `• ${x.n} (${x.label}) × ${x.qty} = ${x.total} ج.م`).join('\n');
      const waMsg = encodeURIComponent(`طلب جديد من ${S.name}\nالاسم: ${orderObj.customer_name}\nالموبايل: ${orderObj.phone}\nالعنوان: ${area} - ${orderObj.address}\n${orderObj.note ? 'ملاحظات: ' + orderObj.note + '\n' : ''}\nالأصناف:\n${lines}\n\nالإجمالي شامل التوصيل: ${orderObj.total} ج.م`);
      C = [];
      saveCart();
      $('#md').innerHTML = `
        <div class="text-center py-6 space-y-4">
          <div class="text-5xl">✅</div>
          <h3 class="f-amiri text-2xl font-bold text-[#1B4332]">تم استلام طلبك بنجاح!</h3>
          <p class="text-stone-600">سنتواصل معك قريباً لتأكيد التوصيل.</p>
          <a href="https://wa.me/${esc(S.wa)}?text=${waMsg}" target="_blank" class="btn inline-flex justify-center">📲 إرسال نسخة على واتساب المحل</a>
          <div><button data-a="close-modal" class="text-sm underline text-stone-500 mt-2">العودة للمتجر</button></div>
        </div>
      `;
    } catch (err) {
      console.error('Order Error:', err);
      toast('خطأ: ' + (err.message || 'حدث خطأ أثناء إرسال الطلب'));
    }
  };
}

/* ---------- لوحة التاجر ---------- */
async function renderAdmin() {
  admLogged = await DB.isAdmin();
  if (!admLogged) {
    $('#view').innerHTML = `
      <div class="max-w-md mx-auto my-10 bg-white bd rounded-xl p-6 shadow-sm">
        <h2 class="f-amiri text-2xl font-bold text-[#1B4332] mb-4 text-center">🔐 دخول لوحة التاجر</h2>
        <form id="adm-login" class="space-y-3">
          <div>
            <label class="block text-sm font-bold mb-1">البريد الإلكتروني</label>
            <input name="email" type="email" required class="inp" placeholder="admin@example.com">
          </div>
          <div>
            <label class="block text-sm font-bold mb-1">كلمة المرور</label>
            <input name="pass" type="password" required class="inp" placeholder="••••••••">
          </div>
          <button type="submit" class="btn w-full justify-center py-2.5">تسجيل الدخول</button>
        </form>
        <div class="text-center mt-4"><a href="#" class="text-sm underline text-stone-500">← العودة للمتجر</a></div>
      </div>
    `;
    $('#adm-login').onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const ok = await DB.login(fd.get('email'), fd.get('pass'));
      if (ok) { renderAdmin(); } else { toast('بيانات الدخول غير صحيحة'); }
    };
    return;
  }

  await DB.loadOrders();
  $('#view').innerHTML = `
    <div class="my-6">
      <div class="flex flex-wrap items-center justify-between gap-3 bg-white bd rounded-xl p-4 mb-4">
        <div class="flex gap-2">
          <button data-atab="orders" class="px-4 py-2 rounded-lg font-bold ${admTab==='orders'?'em':'bg-stone-100'}">📦 الطلبات (${pn(O.length)})</button>
          <button data-atab="products" class="px-4 py-2 rounded-lg font-bold ${admTab==='products'?'em':'bg-stone-100'}">🌿 الأصناف (${pn(P.length)})</button>
          <button data-atab="settings" class="px-4 py-2 rounded-lg font-bold ${admTab==='settings'?'em':'bg-stone-100'}">⚙️ الإعدادات</button>
        </div>
        <div class="flex gap-3 items-center">
          <a href="#" class="text-sm underline text-[#1B4332] font-bold">عرض المتجر</a>
          <button data-a="logout" class="text-sm text-red-600 font-bold">خروج</button>
        </div>
      </div>
      <div id="adm-body"></div>
    </div>
  `;

  if (admTab === 'orders') {
    $('#adm-body').innerHTML = !O.length
      ? `<div class="bg-white bd rounded-xl p-10 text-center text-stone-500">لا توجد طلبات مسجلة حتى الآن.</div>`
      : `<div class="space-y-3">${O.map(o => `
          <div class="bg-white bd rounded-xl p-4">
            <div class="flex flex-wrap justify-between gap-2 border-b pb-2 mb-2">
              <div><b>طلب #${o.no}</b> — ${esc(o.customer_name || o.name || '')} (<a href="tel:${esc(o.phone || o.tel || '')}" class="underline">${esc(o.phone || o.tel || '')}</a>)</div>
              <div class="font-bold text-[#1B4332]">${pn(o.total)} ج.م (${esc(o.status || 'جديد')})</div>
            </div>
            <div class="text-sm text-stone-600 mb-2">📍 ${esc(o.area || '')} — ${esc(o.address || o.addr || '')} ${o.note ? `| 📝 ${esc(o.note)}` : ''}</div>
            <div class="text-sm bg-stone-50 p-2 rounded space-y-1">
              ${(o.items || []).map(i => `<div>• ${esc(i.n)} (${esc(i.label)}) × ${pn(i.qty)} = <b>${pn(i.total)} ج.م</b></div>`).join('')}
            </div>
          </div>
        `).join('')}</div>`;
  } else if (admTab === 'products') {
    $('#adm-body').innerHTML = `
      <div class="bg-white bd rounded-xl p-4 mb-4">
        <h3 class="font-bold text-lg text-[#1B4332] mb-3">➕ إضافة صنف جديد</h3>
        <form id="add-prod" class="grid grid-cols-1 sm:grid-cols-6 gap-2">
          <select name="d" class="inp">${Object.entries(DN).filter(([k])=>k!=='deals').map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
          <input name="n" required class="inp sm:col-span-2" placeholder="اسم الصنف">
          <input name="price" required type="number" class="inp" placeholder="السعر">
          <input name="u" required class="inp" value="كجم" placeholder="الوحدة">
          <button type="submit" class="btn justify-center">إضافة</button>
        </form>
      </div>
      <div class="space-y-2">
        ${P.map(p => `
          <div class="bg-white bd rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <b>${esc(p.n)}</b> <span class="text-xs text-stone-500">(${esc(DN[p.d] || p.d)})</span>
              <div class="text-sm">السعر: <b>${pn(p.price)} ج.م</b> / ${esc(p.u)} ${p.deal && p.sale ? `• عرض: <b class="text-red-600">${pn(p.sale)} ج.م</b>` : ''}</div>
            </div>
            <div class="flex gap-2">
              <button data-oos="${p.id}" class="px-3 py-1 rounded text-xs font-bold ${p.oos ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}">${p.oos ? 'غير متوفر' : 'متوفر'}</button>
              <button data-delp="${p.id}" class="px-3 py-1 rounded text-xs font-bold bg-stone-100 text-red-600">حذف</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    $('#add-prod').onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const nextId = P.reduce((m, x) => Math.max(m, +x.id || 0), 0) + 1;
      const item = { id: nextId, d: fd.get('d'), n: fd.get('n'), price: +fd.get('price'), e: '🌿', u: fd.get('u'), sale: 0, deal: false, oos: false };
      if (await DB.saveProducts([...P, item])) { toast('تمت إضافة الصنف'); renderAdmin(); }
    };
  } else if (admTab === 'settings') {
    $('#adm-body').innerHTML = `
      <form id="set-form" class="bg-white bd rounded-xl p-4 space-y-3 max-w-xl">
        <div><label class="block text-sm font-bold mb-1">اسم المتجر</label><input name="name" class="inp" value="${esc(S.name)}"></div>
        <div><label class="block text-sm font-bold mb-1">الوصف المختصر</label><input name="slogan" class="inp" value="${esc(S.slogan)}"></div>
        <div><label class="block text-sm font-bold mb-1">رقم الواتساب (بصيغة 2010...)</label><input name="wa" class="inp" value="${esc(S.wa)}"></div>
        <div><label class="block text-sm font-bold mb-1">مواعيد العمل</label><input name="hours" class="inp" value="${esc(S.hours)}"></div>
        <button type="submit" class="btn">حفظ الإعدادات</button>
      </form>
    `;
    $('#set-form').onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const cfg = { ...S, name: fd.get('name'), slogan: fd.get('slogan'), wa: fd.get('wa'), hours: fd.get('hours') };
      if (await DB.saveSettings(cfg)) { toast('تم حفظ الإعدادات'); renderHeader(); }
    };
  }
}

/* ---------- التفاعل والأحداث ---------- */
function route() {
  renderHeader();
  renderCartUI();
  if (location.hash === '#admin') renderAdmin();
  else renderStore();
}

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a],[data-tab],[data-w],[data-q],[data-add],[data-cq],[data-cdel],[data-atab],[data-oos],[data-delp]');
  if (!el) return;

  if (el.dataset.tab) { tab = el.dataset.tab; renderHeader(); renderStore(); }
  if (el.dataset.w) { const [id, g] = el.dataset.w.split(':'); selW[id] = +g; renderStore(); }
  if (el.dataset.q) { const [id, d] = el.dataset.q.split(':'); selQ[id] = Math.max(1, (selQ[id] || 1) + +d); renderStore(); }
  if (el.dataset.add) { addToCart(el.dataset.add); }
  if (el.dataset.cq) {
    const [idx, d] = el.dataset.cq.split(':').map(Number);
    C[idx].qty += d;
    if (C[idx].qty <= 0) C.splice(idx, 1);
    else C[idx].total = C[idx].unit * C[idx].qty;
    saveCart();
  }
  if (el.dataset.cdel) { C.splice(+el.dataset.cdel, 1); saveCart(); }
  if (el.dataset.atab) { admTab = el.dataset.atab; renderAdmin(); }
  if (el.dataset.oos) {
    const list = clone(P);
    const item = list.find(x => x.id == el.dataset.oos);
    if (item) { item.oos = !item.oos; if (await DB.saveProducts(list)) renderAdmin(); }
  }
  if (el.dataset.delp) {
    if (await DB.deleteProduct(el.dataset.delp)) { toast('تم حذف الصنف'); renderAdmin(); }
  }

  const a = el.dataset.a;
  if (a === 'cart') $('#drawer').classList.remove('hide');
  if (a === 'close-cart') $('#drawer').classList.add('hide');
  if (a === 'checkout') openCheckout();
  if (a === 'close-modal') $('#modal').classList.add('hide');
  if (a === 'logout') { await DB.logout(); renderAdmin(); }
});

$('#q').addEventListener('input', e => {
  q = e.target.value;
  if (location.hash === '#admin') location.hash = '';
  renderStore();
});

window.addEventListener('hashchange', route);

/* ---------- تشغيل التطبيق ---------- */
(async function init() {
  route();
  await Promise.race([DB.loadAll(), new Promise(r => setTimeout(r, 6000))]);
  route();
})();
