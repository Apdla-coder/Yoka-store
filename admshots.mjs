import puppeteer from 'puppeteer-core';
const B = 'http://127.0.0.1:8099/Yoka-store';
const PROD = [
    { id: 'cream', name: 'كريم مرطب ليلي', category: 'skincare', price: 275, description: 'مرطب ليلي غني.', image: '', stock: 24, sort: 1, active: true, compare_at: null, badge: null, features: [{ label: 'الحجم', value: '50 مل' }] },
    { id: 'serum', name: 'سيروم فيتامين سي', category: 'skincare', price: 320, description: 'قطرة واحدة الصبح.', image: '', stock: 18, sort: 2, active: true, compare_at: 360, badge: 'الأكثر مبيعاً', features: [] },
    { id: 'blush', name: 'بلاشر بودرة', category: 'makeup', price: 240, description: 'بودرة ناعمة.', image: '', stock: 29, sort: 3, active: true },
    { id: 'lipstick', name: 'أحمر شفاه مطفي', category: 'makeup', price: 190, description: 'لون غامق من أول مرة.', image: '', stock: 33, sort: 4, active: true },
    { id: 'perfume', name: 'عطر ورد', category: 'perfume', price: 480, description: 'ورد خفيف بلمسة خشبية.', image: '', stock: 12, sort: 5, active: true },
    { id: 'balm', name: 'بلسان مرطب', category: 'skincare', price: 120, description: 'في الجيب طول اليوم.', image: '', stock: 40, sort: 6, active: false },
    { id: 'brush', name: 'فرشاة بلاشر', category: 'makeup', price: 210, description: 'شعيرات ناعمة.', image: '', stock: 21, sort: 7, active: true },
];
const ORDERS = [
    { id: 'b535fc88-2076-4799-9a6a-cd56a2200d65', created_at: '2026-12-19T12:41:00Z', customer_name: 'منة الله سامي', phone: '01001234567', address: '١٢ شارع مصطفى النحاس، مدينة نصر، الدور الرابع', city: 'القاهرة', notes: 'اتصل قبل التسليم', subtotal: 595, shipping: 0, total: 595, status: 'new' },
    { id: '0335e101-956f-4257-acf9-c62667fa39f2', created_at: '2026-12-18T18:02:00Z', customer_name: 'أحمد شريف', phone: '01112223344', address: '٧ شارع الجيش، الإسكندرية', city: 'الإسكندرية', notes: '', subtotal: 275, shipping: 45, total: 320, status: 'shipped' },
];
const ITEMS = [
    { id: 1, order_id: ORDERS[0].id, product_id: 'serum', name: 'سيروم فيتامين سي', price: 320, qty: 1, variant: '30-ml' },
    { id: 2, order_id: ORDERS[0].id, product_id: 'cream', name: 'كريم مرطب ليلي', price: 275, qty: 1, variant: '50-ml' },
    { id: 3, order_id: ORDERS[1].id, product_id: 'cream', name: 'كريم مرطب ليلي', price: 275, qty: 1, variant: '50-ml' },
];
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
const p = await b.newPage();
await p.setRequestInterception(true);
p.on('console', (m) => { if (m.type() === 'error') console.log('PAGE ERR', m.text().slice(0, 200)); });
p.on('requestfailed', (r) => console.log('FAILED', r.url().slice(0, 80), r.failure()?.errorText));
p.on('request', (r) => {
    const u = r.url();
    if (r.method() === 'OPTIONS') {
        return r.respond({ status: 204, headers: {
            'access-control-allow-origin': '*',
            'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
            'access-control-allow-headers': 'authorization,apikey,content-type,prefer,x-upsert',
            'access-control-max-age': '600',
        }, body: '' });
    }
    if (u.includes('/rest/v1/products')) return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(PROD) });
    if (u.includes('/rest/v1/orders')) return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(ORDERS) });
    if (u.includes('/rest/v1/order_items')) return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(ITEMS) });
    if (u.includes('/rest/v1/site_content')) return r.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '[]' });
    return r.continue();
});
await p.evaluateOnNewDocument(() => {
    sessionStorage.setItem('yoka:admin', JSON.stringify({ token: 'demo', refresh: 'demo', email: 'admin@yokastore.com', at: Date.now() }));
});
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto(B + '/admin/?cb=' + Math.random(), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 900));
await p.screenshot({ path: '/downloads/logo/AD2-products.png', fullPage: true });
// open the editor on the serum
await p.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b2) => b2.textContent.trim() === 'تعديل');
    btn?.click();
});
await new Promise((r) => setTimeout(r, 500));
await p.screenshot({ path: '/downloads/logo/AD3-editor.png', fullPage: true });
// orders tab + open first order
await p.evaluate(() => {
    const t = [...document.querySelectorAll('.rk-adm-tabs button')].find((b2) => b2.textContent.includes('الأوردرات'));
    t?.click();
});
await new Promise((r) => setTimeout(r, 800));
await p.evaluate(() => {
    const btn = [...document.querySelectorAll('.rk-adm-rowacts button')].find((b2) => b2.textContent.includes('تفاصيل'));
    btn?.click();
});
await new Promise((r) => setTimeout(r, 500));
await p.screenshot({ path: '/downloads/logo/AD4-orders.png', fullPage: true });
// content tab
await p.evaluate(() => {
    const t = [...document.querySelectorAll('.rk-adm-tabs button')].find((b2) => b2.textContent.includes('المحتوى'));
    t?.click();
});
await new Promise((r) => setTimeout(r, 900));
await p.screenshot({ path: '/downloads/logo/AD5-content.png', fullPage: true });
await p.evaluate(() => window.scrollTo(0, 1400));
await new Promise((r) => setTimeout(r, 400));
await p.screenshot({ path: '/downloads/logo/AD6-content2.png' });
console.log('shots done');
await b.close();
