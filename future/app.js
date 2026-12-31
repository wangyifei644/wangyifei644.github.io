const el = id => document.getElementById(id);
let incoming = [], letters = [], invalid = false;
function show(id) {
    for (const page of ['cover','write','result']) el(page).hidden = page !== id;
    document.body.classList.toggle('reading', id !== 'cover');
    window.scrollTo(0,0);
}
function modal(id) {
    for (const part of ['guide','poster','manual']) el(part).hidden = part !== id;
    el('modal').showModal();
}
el('close').onclick = () => el('modal').close();
el('help').onclick = () => modal('guide');
try {
    if(location.hash) incoming = Letters.decode(location.hash);
} catch {
    invalid = true;
    el('subtitle').textContent = '链接不完整，请让对方重新复制发来';
    el('start').textContent = '另写一封新信';
}
if (incoming.length === 1) {
    el('subtitle').textContent = (incoming[0].name || '有人') + ' 给你寄来了三个愿望';
    el('start').querySelector('span').textContent = '写下回信再拆开';
    el('seal').textContent = '写好了，一起拆信';
    el('hint').textContent = '写完就能看到对方的三个愿望。';
}
if (incoming.length === 2) {
    el('subtitle').textContent = '两封信，六个愿望，等我们一起实现';
    el('start').textContent = '拆开我们的信';
}
el('start').onclick = () => {
    if (invalid) return location.replace(location.pathname);
    if (incoming.length === 2) return read(incoming);
    show('write');
};
el('home').onclick = el('back').onclick = () => show('cover');
el('edit').onclick = () => show('write');
const fields = ['wish1','wish2','wish3'].map(el);
for(const field of [el('name'), ...fields]) {
    field.oninput = () => {
        const count = Array.from(field.value).length;
        if (field !== el('name')) field.previousElementSibling.textContent = count + ' / 48';
        el('error').textContent = '';
    };
}
document.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const letter = {name:el('name').value.trim(), wishes:fields.map(f => f.value.trim())};
    try {
        Letters.encode([...incoming,letter]);
    } catch (error) {
        el('error').textContent = error.message;
        return;
    }
    read([...incoming,letter]);
};
function read(all) {
    letters = all;
    const both = all.length === 2;
    el('heading').textContent = both ? '我们的约定' : '愿望已装好';
    el('summary').textContent = incoming.length === 2 ? '下次跨年，再一起看看实现了几个。' :
        both ? '把双人链接发回去，让对方也看到这六个愿望。' : '复制链接发给对方，等一封新年回信。';
    el('letters').textContent = '';
    all.forEach((letter,i) => {
        const article = document.createElement('article');
        const title = document.createElement('h3');
        title.textContent = letter.name || ['第一封信','第二封信'][i];
        const list = document.createElement('ol');
        for(const wish of letter.wishes) {
            const item = document.createElement('li');
            item.textContent = wish;
            list.append(item);
        }
        article.append(title,list);
        el('letters').append(article);
    });
    el('save').hidden = !both;
    el('edit').hidden = incoming.length === 2;
    el('copy').textContent = both ? '复制双人链接' : '复制愿望链接';
    el('status').textContent = '拿到链接的人都能阅读，请只发给彼此。';
    show('result');
}
el('copy').onclick = async () => {
    const url = location.href.split(/[?#]/)[0] + '#' + Letters.encode(letters);
    try {
        await navigator.clipboard.writeText(url);
        el('status').textContent = '已复制，去微信粘贴发给对方吧！';
    } catch {
        el('url').value = url;
        modal('manual');
        el('url').select();
    }
};
el('save').onclick = () => {
    el('download').href = el('keepsake').src = makeKeepsake(letters);
    modal('poster');
};
function tick() {
    const t = Math.ceil((Date.parse('2027-01-01T00:00:00+08:00') - Date.now())/1000);
    const time = [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(' : ');
    el('countdown').textContent = t > 0 ? '距离 2027 还有  ' + time : '新年快乐，往后也要一起呀 ♡';
}
tick();
setInterval(tick,1000);
window.addEventListener('hashchange', () => location.reload());
