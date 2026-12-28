import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  sources, records, history, membership, stature, researchAreas, membershipStats,
  mission, traditions, governance, officers, presidents, secretariesGeneral, deputySecretariesGeneral, council,
  secretariat, wechat
} from './content.mjs';

const output = join(dirname(fileURLToPath(import.meta.url)), 'dist');
const copy = {
  zh: { name: '亚洲血管生物学学会', home: '首页', society: '学会介绍', next: '澳门 2027', archive: '历届会议', sponsorship: '赞助招商', contact: '参会咨询', resources: '资料与图片', menu: '导航菜单', skip: '跳到正文', recap: '会议回顾', detail: '阅读会后报道', close: '关闭预览' },
  en: { name: 'Asian Society for Vascular Biology', home: 'Home', society: 'Society', next: 'Macao 2027', archive: 'Past meetings', sponsorship: 'Sponsorship', contact: 'Meeting enquiries', resources: 'Sources & credits', menu: 'Navigation menu', skip: 'Skip to content', recap: 'Meeting archive', detail: 'Read the meeting report', close: 'Close preview' }
};
const icons = {
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M4 10h16m-12 4h2m4 0h2"/>',
  pin: '<path d="M19.5 10c0 5.4-7.5 11-7.5 11S4.5 15.4 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  lectern: '<path d="M3 4h18v11H3zM7 21l5-6 5 6M12 4V2m-5 9 3-3 2.8 2 3.7-3"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
  book: '<path d="M3 4.5c3.2-.7 6.2-.3 9 1.6 2.8-1.9 5.8-2.3 9-1.6v14c-3.6-.7-6.4-.2-9 1.6-2.6-1.8-5.4-2.3-9-1.6ZM12 6v14"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m21 16-5-5-9 8.5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  arrowRight: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  external: '<path d="M14 4h6v6m0-6L10 14M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'
};
const icon = (key) => `<svg class="icon" aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const label = (text) => `<p class="eyebrow"><span></span>${text}</p>`;
const cite = (href, name) => `<a class="text-link" href="${escapeAttribute(href)}">${name}</a>`;
const titleTheme = ['血管健康与疾病发生：机制与转化前沿探索', 'Vascular Health and Disease Pathogenesis: Exploring Mechanistic and Translational Frontiers'];
const route = (id) => `${id}.html`;
const publicBase = 'https://pkulhc.github.io/asvb-portal/';
const homeFile = { zh: 'zh.html', en: 'index.html' };
const escapeAttribute = (text) => String(text).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

function publicPage(lang, page) {
  if (page === 'index') return publicBase + (lang === 'en' ? '' : homeFile.zh);
  return publicBase + (lang === 'en' ? 'en/' : '') + route(page);
}
const meetingGraphic = (v) => `assets/macao-2027-${v.lang}.jpg`;

function context(lang, page, englishAtRoot = false) {
  const english = lang === 'en';
  const root = english && !englishAtRoot ? '../' : '';
  const homeHref = root + homeFile[lang];
  const alternateLang = english ? 'zh' : 'en';
  return {
    lang, page, english, c: copy[lang], root, homeHref,
    href: (path) => (englishAtRoot ? 'en/' : '') + path,
    t: (zh, en) => english ? en : zh,
    value: pair => pair[english ? 1 : 0],
    archive: page === 'index' ? '#archive' : homeHref + '#archive',
    alternate: root + (page === 'index' ? homeFile[alternateLang] : (english ? '' : 'en/') + route(page))
  };
}

function header(v) {
  const { c, page, root, english, href } = v;
  const tabs = [
    [c.home, v.homeHref, page === 'index'],
    [c.society, href('society.html'), page === 'society'],
    [c.next, href('macao-2027.html'), page === 'macao-2027'],
    [c.archive, v.archive, records.some(r => r.id === page)],
    [c.sponsorship, href('sponsorship.html'), page === 'sponsorship']
  ];
  return `<a class="skip" href="#main">${c.skip}</a>
    <header class="masthead" id="top"><div class="wrap header-inner">
      <a class="brand" href="${v.homeHref}" aria-label="${c.name} · ${c.home}">
        <img width="55" height="55" src="${root}assets/society-logo.png" alt="">
        <span class="brand-lockup"><b>ASVB</b><span>${c.name}</span></span>
      </a>
      <div class="header-tools">
        <nav class="site-nav" id="site-nav" aria-label="${v.t('网站导航','Site navigation')}">
          ${tabs.map(([name,target,active])=>`<a href="${target}"${active?' class="is-current" aria-current="'+(target===v.archive?'location':'page')+'"':''}>${name}</a>`).join('')}
        </nav>
        <a class="lang-toggle" data-language href="${v.alternate}" lang="${english?'zh-CN':'en'}" hreflang="${english?'zh-CN':'en'}" aria-label="${english?'切换到中文':'Switch to English'}">${icon('globe')}<span>${english?'中文':'EN'}</span></a>
        <a class="contact-top" href="${href('macao-2027.html#contact')}">${c.contact}</a>
        <button class="menu-toggle" type="button" aria-label="${c.menu}" aria-controls="site-nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
      </div>
    </div></header>`;
}

function footer(v) {
  const { c, t, root, href } = v;
  return `<footer class="footer"><div class="wrap">
    <div class="footer-main">
      <div class="footer-brand">
        <a href="${v.homeHref}" class="footer-lockup">
          <img width="42" height="42" src="${root}assets/society-logo.png" alt="">
          <span><strong class="footer-mark">ASVB</strong><small>${c.name}</small></span>
        </a>
        <p class="footer-tagline">${t('2004 年创会于中国香港 · 推动亚洲血管生物学与血管医学研究','Founded in Hong Kong in 2004 · Advancing vascular biology and medicine in Asia')}</p>
      </div>
      <nav aria-label="${t('页脚导航','Footer navigation')}">
        <a href="${href('society.html')}">${c.society}</a>
        <a href="${href('society.html#membership')}">${t('会员与入会','Membership')}</a>
        <a href="${href('macao-2027.html')}">${c.next}</a>
        <a href="${v.archive}">${c.archive}</a>
        <a href="${href('sponsorship.html')}">${c.sponsorship}</a>
        <a href="${root}downloads/${announcementFile}" download>${t('第一轮通知','First announcement')}</a>
        <a href="${root}downloads/ASVB-membership-application.docx" download>${t('会员登记表','Membership form')}</a>
      </nav>
      <div class="footer-contact">
        <span>${v.page === 'sponsorship' ? t('学会与会务咨询','General meeting enquiries') : t('学会与大会秘书处','Secretariat')}</span>
        <a href="mailto:${secretariat}">${secretariat}</a>
        <span>${t('微信','WeChat')} · ${wechat}</span>
      </div>
    </div>
    <div class="footer-line"><span>© 2026 Asian Society for Vascular Biology</span><a href="${href('sources.html')}">${c.resources}</a></div>
  </div></footer>`;
}

function cityCredit(v) {
  return `<div class="city-credit"><span>${icon('pin')}${v.t('中国澳门 · 南湾湖','Nam Van Lake · Macao, China')}</span><small>Diego Delso<i>/</i><a href="${sources.cityLicense}">CC BY-SA 3.0</a></small></div>`;
}

function lightboxAttrs(v, src, alt, caption) {
  return `data-lightbox data-src="${escapeAttribute(src)}" data-alt="${escapeAttribute(alt)}" data-caption="${escapeAttribute(caption)}" data-close="${escapeAttribute(v.c.close)}"`;
}

function plate(v) {
  const src = `${v.root}assets/vascular-plate.webp`;
  const alt = v.t('格雷解剖学中展示主动脉弓及其主要分支的彩色图版','Historical anatomical illustration of the aortic arch and its major branches');
  const caption = v.t('Gray’s Anatomy (1918) · 第 505 图：主动脉弓及其分支','Gray’s Anatomy (1918) · Plate 505: The aortic arch and its branches');
  return `<figure class="plate">
    <button type="button" class="plate-trigger" ${lightboxAttrs(v, src, alt, caption)} aria-label="${v.t('放大查看图版','Enlarge anatomical plate')}">
      <img width="1419" height="2140" loading="lazy" src="${src}" alt="${alt}">
      <span class="zoom-badge" aria-hidden="true">${icon('expand')}</span>
    </button>
    <figcaption><span>Gray’s Anatomy, 1918</span><b>${v.t('主动脉弓及其分支','The aortic arch and its branches')}</b><small>${v.t('第 505 图','Plate 505')}</small></figcaption>
  </figure>`;
}

function archiveCard(v, r) {
  const summaryStats = r.numbers.map(([num, term]) => `${num} ${v.value(term)}`).join(' · ');
  return `<a href="${v.href(route(r.id))}" class="record-card">
    <div class="record-image ${r.id}"><img loading="lazy" width="1640" height="${r.year==='2026'?'716':'1093'}" src="${v.root}assets/${r.image}" alt="${v.value(r.alt)}"></div>
    <div class="record-heading"><div><span class="record-edition">${v.value(r.edition)}</span><h3>${v.value(r.city)} <em>${r.year}</em></h3></div><span class="record-link">${v.t('会议回顾','Read recap')}</span></div>
    <p class="record-meta">${v.value(r.date)} · ${v.value(r.venue)}</p>
    <p class="record-theme"><small>${v.value(r.themeLabel)}</small>${v.value(r.theme)}</p>
    <p class="record-figures">${summaryStats}</p>
  </a>`;
}

const announcementFile = 'ASVB2027-first-announcement.pdf';
const attendanceForm = 'https://v.wjx.cn/vm/wUt0tPS.aspx';
const meetingFiles = (v) => [
  [announcementFile, v.t('第一轮通知','First announcement'), v.t('中英文 · PDF','Bilingual · PDF')],
  ['ASVB2027-attendance.docx', v.t('参会意向回执','Attendance intention form'), 'DOCX'],
  ['ASVB2027-abstract.docx', v.t('摘要模板','Abstract template'), 'DOCX'],
  ['ASVB2027-Macao.ics', v.t('加入日历','Add to calendar'), 'ICS']
];

const meetingFacts = (v) => [
  ['calendar', v.t('拟定会期','Planned dates'), v.t('<span class="nowrap">2027 年</span> <span class="nowrap">8 月 23–24 日</span>','<span class="nowrap">23–24 August 2027</span>')],
  ['pin', v.t('拟定会场','Proposed venue'), v.t('<span class="nowrap">中国澳门</span> · <span class="nowrap">澳门科技大学</span>','Macau University of Science and Technology')],
  ['lectern', v.t('交流形式','Format'), v.t('大会报告 · 青年学者论坛 · 壁报交流','Lectures · Young Scholar Forum · Posters')]
];

const sponsorPhone = '13009235132';
const sponsorName = v => v.t('丁莲','Ms. Lian Ding');

function sponsorshipPackages(v) {
  const { t } = v;
  const talk = t('10 分钟专题报告机会（可选）','10-minute thematic presentation (optional)');
  const booth = t('标准展位 1 个（2 天）','One standard booth for 2 days');
  const inserts = t('企业宣传资料入袋','Inclusion of promotional materials in delegate bags');
  const video = t('会议前及茶歇期间企业宣传视频播放','Promotional video playback before the conference and during breaks');
  return [
    {
      title: t('独家赞助','Exclusive Sponsorship'), amount: t('人民币 5 万元','RMB 50,000'), places: t('限 1 家','1 sponsor'),
      benefits: [
        t('大会晚宴独家冠名权','Exclusive naming rights for the Conference Banquet'),
        talk, booth,
        t('所有宣传材料（背景板等）首要位置 Logo 展示','Premier logo placement on all promotional materials, including the conference backdrop'),
        inserts, video,
        t('定制参会证挂绳（印有企业 Logo）',"Custom conference badge lanyards with the sponsor's logo")
      ]
    },
    {
      title: t('大会赞助','Meeting Sponsorship'), amount: t('人民币 3 万元','RMB 30,000'), places: t('限 3 家','3 sponsors'),
      benefits: [
        talk, booth,
        t('所有宣传材料显著位置 Logo 展示','Prominent logo placement on all promotional materials'),
        inserts, video
      ]
    },
    {
      title: t('展位赞助','Booth Sponsorship'), amount: t('人民币 2 万元','RMB 20,000'), places: t('限 15 家','15 sponsors'),
      benefits: [booth, t('所有宣传材料 Logo 展示','Logo listing on all promotional materials')]
    }
  ];
}

function sponsorSummary(v) {
  return sponsorshipPackages(v).map(o => `${o.title} <span class="nowrap">${o.amount}</span>`).join(v.t('　·　',' · '));
}

function enquiry(v, kind) {
  const zh = { sponsor: ['会议赞助咨询','我们希望支持的活动或合作设想是……'], booth: ['展位合作咨询','我们拟展示的产品、技术或服务是……'] }[kind];
  const en = { sponsor: ['Sponsorship enquiry','We are interested in supporting…'], booth: ['Exhibition enquiry','We would like to exhibit…'] }[kind];
  const subject = v.t(`澳门 ASVB 2027 · ${zh[0]}`,`ASVB Macao 2027 | ${en[0]}`);
  const body = v.t(
    `丁莲老师，您好！\r\n\r\n我是[单位名称]的[姓名]。${zh[1]}\r\n\r\n欢迎通过[邮箱或电话]与我联系。`,
    `Dear Ms. Ding,\r\n\r\nMy name is [name] and I represent [organization]. ${en[1]}\r\n\r\nYou can reach me at [email or phone].`
  );
  return `mailto:${secretariat}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function copyChip(v, value, caption) {
  return `<button type="button" class="copy-chip" data-copy="${escapeAttribute(value)}" data-copied="${escapeAttribute(v.t('已复制','Copied'))}" hidden>${icon('copy')}<span>${caption}</span></button>`;
}

function home(v) {
  const { t, root, c, href, value } = v;
  const chronicleEditions = history.slice(1).map(([year, place]) => {
    const cityLabel = value(place).split('·')[1]?.trim() || value(place);
    const shortLabel = cityLabel.replace(/[（(].*?[）)]/g, '').trim();
    const target = year === '2025' ? href('shenzhen-2025.html')
      : year === '2026' ? href('singapore-2026.html')
      : year === '2027' ? href('macao-2027.html')
      : href(`society.html#history-${year}`);
    const isFeatured = year === '2025' || year === '2026' || year === '2027';
    return `<a href="${target}" class="chronicle-item${isFeatured?' is-featured':''}${year==='2027'?' is-upcoming':''}"><em>${year}</em><span>${shortLabel}</span></a>`;
  }).join('');

  return `<main id="main">
    <section class="hero home-hero" aria-labelledby="hero-title">
      <div class="home-hero-media"><img class="hero-image" width="1817" height="866" fetchpriority="high" src="${root}assets/macao-blue-hour-hero.webp" alt="${t('澳门塔和新葡京建筑映照在蓝调时分的水面上','Macao Tower and Grand Lisboa reflected in the waterfront at blue hour')}"><div class="hero-shade"></div>
        <p class="city-credit"><span>${icon('pin')}<a href="${href('sources.html#home-panorama')}">${t('中国澳门 · 滨水夜景示意','Macao, China · Waterfront panorama')}</a></span></p></div>
      <div class="wrap hero-inner">
        <div class="hero-copy">${label(t('第十二届学术会议 · 第一轮通知','12th Scientific Meeting · First announcement'))}
          <h1 id="hero-title">${t('澳门','Macao')} <em>2027</em></h1>
          <p class="hero-meeting">${t('第十二届亚洲血管生物学学会会议','The 12th Scientific Meeting of the Asian Society for Vascular Biology')}</p>
          <p class="hero-theme">${value(titleTheme)}</p>
          <dl class="hero-facts">${meetingFacts(v).slice(0,2).map(([sym,term,def])=>`<div>${icon(sym)}<dt>${term}</dt><dd>${def}</dd></div>`).join('')}</dl>
          <div class="hero-actions"><a class="btn btn-gold" href="${href('macao-2027.html#announcement')}">${t('查看会议通知','Read the announcement')}</a><a class="btn btn-glass" href="${root}downloads/${announcementFile}" download>${icon('download')}${t('下载第一轮通知','Download announcement')}</a></div>
        </div>
      </div>
    </section>

    <section class="stature-band" aria-label="${t('学会概览数据','Society overview')}">
      <dl class="wrap stature-grid">
        ${stature.map(([num, caption])=>`<div><dt>${value(caption)}</dt><dd>${num}</dd></div>`).join('')}
      </dl>
    </section>

    <section class="resource-band" aria-labelledby="resource-title"><div class="wrap">
      <h2 id="resource-title">${t('澳门参会资料','Meeting documents')}</h2>
      <div class="resource-links">${meetingFiles(v).map(([file,name])=>`<a href="${root}downloads/${file}" download>${icon(file.endsWith('.ics')?'calendar':'download')}${name}</a>`).join('')}<a href="${href('macao-2027.html#share')}">${icon('share')}${t('会议宣传图','Meeting graphic')}</a></div>
    </div></section>

    <nav class="home-paths wrap" aria-label="${t('快速入口','Explore')}">
      <a href="${href('macao-2027.html')}"><small>01 · ${t('第十二届会议','12th meeting')}</small><b>${t('澳门 2027 会议信息','Macao 2027 meeting')} ${icon('arrowRight')}</b><span>${t('日程、回执、摘要、住宿交通与联系','Programme, forms, abstracts, travel and contacts')}</span></a>
      <a href="${href('society.html')}"><small>02 · ${t('学会','The Society')}</small><b>${t('学会沿革与理事会','Society & governance')} ${icon('arrowRight')}</b><span>${t('宗旨、2004–2027 会议沿革与理事会名录','Mission, 2004–2027 timeline and Council roster')}</span></a>
      <a href="${href('society.html#membership')}"><small>03 · ${t('会员','Membership')}</small><b>${t('学会会员与入会申请','Membership & apply')} ${icon('arrowRight')}</b><span>${t('198 名在册会员分布与中英文登记表下载','198 registered members and bilingual application form')}</span></a>
      <a href="${href('sponsorship.html')}"><small>04 · ${t('合作','Partners')}</small><b>${t('赞助招商与展位合作','Sponsorship')} ${icon('arrowRight')}</b><span>${t('查看三档赞助方案、名额与权益','Compare packages, fees and benefits')}</span></a>
    </nav>

    <section id="society" class="society-section"><div class="wrap society-grid">
      <div class="society-copy">${label(t('学会介绍','The Society'))}<h2>${t('亚洲血管生物学学会','Asian Society for<br>Vascular Biology')}</h2>
        <p class="body-copy">${t('2004 年于香港创会，2005 年在上海举行首届学术会议。二十余年来，学会汇聚亚太地区从事血管研究的基础科学家、临床研究者与青年学者，围绕内皮调控、血管重构与临床转化开展深入合作。','Founded in Hong Kong in 2004 and holding its inaugural meeting in Shanghai in 2005, ASVB brings together basic scientists, clinicians and early-career investigators across the Asia-Pacific to study vascular function and disease.')}</p>
        <p class="body-copy">${value(membership)}</p>
        <div class="inline-links">
          ${cite(href('society.html'),t('了解学会、理事会与沿革','About the Society, history & council'))}
          ${cite(href('society.html#membership'),t('会员体系与入会申请','Membership & application'))}
        </div>
      </div>${plate(v)}
    </div></section>

    <section class="scope-section" aria-labelledby="scope-title"><div class="wrap">
      <div class="section-heading split-heading">
        <div>${label(t('学术领域','Scientific scope'))}<h2 id="scope-title">${t('研究方向与学术主题','Research domains')}</h2></div>
        <p class="section-lead">${t('学会通过大会主题报告、青年学者论坛与壁报交流，促进不同疾病领域的机制互鉴与跨学科科研合作。','Through plenary lectures, the Young Scholar Forum and poster sessions, ASVB bridges mechanistic vascular biology with clinical translation.')}</p>
      </div>
      <div class="scope-grid">
        ${researchAreas.map(([zh,en,bodyZh,bodyEn], idx)=>`<article class="scope-card">
          <span class="scope-index">0${idx+1}</span>
          <h3>${t(zh,en)}</h3>
          <p>${t(bodyZh,bodyEn)}</p>
        </article>`).join('')}
      </div>
    </div></section>

    <section id="archive" class="archive-section"><div class="wrap">
      <div class="section-heading split-heading">
        <div>${label(t('会议回顾','Meeting archive'))}<h2>${c.archive}</h2></div>
        <div class="heading-action">${cite(href('society.html#history'),t('查看 2004–2027 学会年表','Full timeline (2004–2027)'))}</div>
      </div>
      <div class="record-grid">${records.map(r=>archiveCard(v,r)).join('')}</div>
      <div class="chronicle-box">
        <div class="chronicle-head">
          <h3>${t('2005–2027 会议简史','2005–2027 meeting chronicle')}</h3>
          <span>${t('跨越二十二载、遍及亚太八个以上国家与地区的十二届学术盛会','Twelve scientific meetings spanning over two decades across the Asia-Pacific')}</span>
        </div>
        <div class="chronicle-strip">${chronicleEditions}</div>
      </div>
    </div></section>

    <section class="partner-band" aria-labelledby="partner-title"><div class="wrap">
      <div><h2 id="partner-title">${t('会议赞助与展位合作','Sponsorship and exhibition')}</h2><p>${t('澳门 2027 提供三档赞助方案，均含两天标准展位。','All three Macao 2027 packages include a standard booth for both days.')}<br>${sponsorSummary(v)}</p></div>
      <a class="btn btn-gold" href="${href('sponsorship.html')}">${t('查看赞助方案','View sponsorship packages')}</a>
    </div></section>
  </main>`;
}

function breadcrumb(v, name, parent) {
  const separator='<span aria-hidden="true">/</span>';
  return `<nav class="crumb" aria-label="${v.t('当前位置','Breadcrumb')}"><a href="${v.homeHref}">${v.c.home}</a>${separator}${parent?`<a href="${parent.href}">${parent.name}</a>${separator}`:''}<span aria-current="page">${name}</span></nav>`;
}

function society(v) {
  const { t, value, english, root } = v;
  const nav = [
    ['mission', t('学会宗旨','Mission')],
    ['membership', t('学会会员与入会','Membership')],
    ['history', t('学会历史','History')],
    ['leadership', t('历届主席与秘书长','Leadership')],
    ['council', t('理事会','Council')]
  ];
  const leadershipList = (rows) => `<ol class="office-history">${rows.map(([period,name,note,source])=>`<li>
    <span class="office-years">${value(period)}</span>
    <strong>${source?`<a href="${escapeAttribute(sources[source])}">${value(name)} <span class="ext-mark" aria-hidden="true">${icon('external')}</span></a>`:value(name)}</strong><p>${value(note)}</p>
  </li>`).join('')}</ol>`;
  const councilName = name => {
    if (!Array.isArray(name)) return name;
    const [zh, en] = name;
    return v.english ? en : `<span lang="zh-CN" class="nowrap">${zh}</span> ${en}`;
  };
  const names = (list) => `<ul class="council-names" lang="en">${list.map(name=>`<li>${councilName(name)}</li>`).join('')}</ul>`;

  return `<main id="main">
    <section class="paper-intro"><div class="wrap">${breadcrumb(v,v.c.society)}
      <div class="society-grid"><div>${label(t('学会介绍','The Society'))}<h1>${v.c.name}</h1>
        <p class="lead">${t('亚洲血管生物学学会（ASVB）于 2004 年在香港成立，是由 Paul M. Vanhoutte 教授倡议创立的非营利学术组织。','The Asian Society for Vascular Biology (ASVB) is a non-profit scientific society founded in Hong Kong in 2004 at the initiative of Professor Paul M. Vanhoutte.')}</p>
        <p class="body-copy">${value(membership)}</p></div>${plate(v)}</div></div>
    </section>

    <nav class="society-nav" aria-label="${t('学会介绍目录','On this page')}"><div class="wrap">${nav.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')}</div></nav>

    <section id="mission" class="wrap editorial-section">
      <div class="split-intro">
        <div><h2>${t('学会宗旨','Our mission')}</h2><p>${cite('sources.html#society-sources',t('章程与资料','Bylaws and sources'))}</p></div>
        <div class="mission-grid">${mission.map(([zh,en,bodyZh,bodyEn], idx)=>`<div><span class="mission-num">0${idx+1}</span><h3>${t(zh,en)}</h3><p>${t(bodyZh,bodyEn)}</p></div>`).join('')}</div>
      </div>
      <div class="traditions-block">
        <h3>${t('纪念讲座与青年论坛','Memorial lectures & early-career forum')}</h3>
        <div class="traditions-grid">
          ${traditions.map(([zh,en,bodyZh,bodyEn])=>`<article><h4>${t(zh,en)}</h4><p>${t(bodyZh,bodyEn)}</p></article>`).join('')}
        </div>
      </div>
    </section>

    <section id="membership" class="membership-section"><div class="wrap split-intro">
      <div>
        ${label(t('会员体系','Membership'))}
        <h2>${t('学会会员与入会申请','Membership & application')}</h2>
        <p>${value(membershipStats.date)}</p>
        <div class="membership-total"><b>${membershipStats.total}</b><span>${t('在册会员总计','Total registered members')}</span></div>
      </div>
      <div>
        <dl class="membership-stats">
          ${membershipStats.categories.map(([count,title,note])=>`<div><dt>${value(title)}</dt><dd>${count}</dd><small>${value(note)}</small></div>`).join('')}
        </dl>
        <p class="body-copy">${value(membershipStats.howToApply)}</p>
        <div class="action-pair">
          ${download(v,'ASVB-membership-application.docx',t('下载会员登记表（中英文）','Download membership application form (bilingual)'))}
          <a class="btn btn-ink" href="mailto:${secretariat}?subject=${encodeURIComponent(t('ASVB 会员申请表提交','ASVB Membership Application'))}">${icon('mail')}${t('发送申请表至秘书处','Email application form')}</a>
        </div>
      </div>
    </div></section>

    <section id="history" class="history-section"><div class="wrap split-intro"><div>
      <h2>${t('学会历史','Our history')}</h2><p>${t('从 2004 年香港创会到历届亚太学术会议。','From the Society’s founding in Hong Kong in 2004 to its scientific meetings across Asia.')}</p>
      <p>${cite('sources.html#founding-records',t('创会与首届会议资料','Founding and inaugural meeting sources'))}</p>
      <div class="traditions-block">
        <h3>${t('血管实验技术交流','Vascular myography workshop')}</h3>
        <p class="body-copy">${t('2014 年 5 月 16–17 日，ASVB 在复旦大学上海医学院联合举办“Myography in Greater China”工作坊，邀请 7 位讲者，围绕血管张力测定开展技术交流。','On 16–17 May 2014, ASVB co-organized the Myography in Greater China workshop at Fudan University Shanghai Medical College. The workshop featured seven invited speakers who shared experimental methods for measuring vascular responses.')}</p>
      </div>
    </div>
      <ol class="timeline">${history.map(([year,place,summary,target])=>{
        const isExt = target && target.startsWith('http');
        return `<li id="history-${year}"><em>${year}</em><div><h3>${target?`<a href="${escapeAttribute(target)}">${value(place)}${isExt?` <span class="ext-mark" aria-hidden="true">${icon('external')}</span>`:''}</a>`:value(place)}</h3><p>${value(summary)}</p></div></li>`;
      }).join('')}</ol>
    </div></section>

    <section id="leadership" class="wrap editorial-section society-roster">
      <h2>${t('历届主席与秘书长','Presidents and Secretaries-General')}</h2>
      <div class="leadership-grid">
        <div><h3>${t('主席','Presidents')}</h3>${leadershipList(presidents)}</div>
        <div><h3>${t('秘书长','Secretaries-General')}</h3>${leadershipList(secretariesGeneral)}
          <h3>${t('副秘书长','Deputy Secretary-General')}</h3>${leadershipList(deputySecretariesGeneral)}
        </div>
      </div>
    </section>

    <section id="council" class="society-council"><div class="wrap editorial-section society-roster">
      <h2>${t('理事会','Council')} <small>2025–2027</small></h2>
      <p class="council-date">${t('名单依据 2026 年 6 月 12 日新加坡会员大会记录，会议纪要待下届会员大会确认。','The roster reflects the records of the 12 June 2026 General Assembly in Singapore. The minutes are subject to confirmation at the next General Assembly.')}</p>

      <h3>${t('学会领导','Officers')}</h3>
      <dl class="society-officers">${officers.map(([role,name,affiliation], idx)=>`<div class="${idx<2?'is-lead':'is-officer'}"><dt>${value(role)}</dt><dd><strong>${value(name)}</strong>${english||name[0]===name[1]?'':`<span lang="en">${name[1]}</span>`}<small>${value(affiliation)}</small></dd></div>`).join('')}</dl>

      <div class="advisory-block">
        <h3>${t('顾问委员会','Advisory Committee')} <span class="count-pill">${council.advisory.length}</span></h3>
        <ul class="advisory-list" lang="en">${council.advisory.map(name=>`<li>${councilName(name)}</li>`).join('')}</ul>
      </div>

      <div class="leadership-grid council-lists">
        <div><h3>${t('理事','Council members')} <span class="count-pill">${council.members.length}</span></h3>${names(council.members)}</div>
        <div><h3>${t('增选理事','Co-opted members')} <span class="count-pill">${council.coOpted.length}</span></h3>${names(council.coOpted)}</div>
      </div>

      <div class="governance-block">
        <h3>${t('理事会章程与学术联系','Council governance & academic ties')}</h3>
        <div class="governance-grid">
          ${governance.map(([zh,en,bodyZh,bodyEn])=>`<article><h4>${t(zh,en)}</h4><p>${t(bodyZh,bodyEn)}</p></article>`).join('')}
        </div>
      </div>

      <div class="council-archive"><h3>${t('往届理事会记录','Past council records')}</h3>
        ${council.archives.map(archive=>`<details class="disclosure"><summary>${value(archive.title)}</summary>
          ${archive.nominationNote?`<p class="council-date">${value(archive.nominationNote)}</p>`:''}
          <div class="leadership-grid council-lists">
            <div><h4>${archive.nominationNote?t('理事提名','Council nominees'):t('理事','Council members')}</h4>${names(archive.members)}</div>
            <div><h4>${archive.nominationNote?t('增选理事提名','Co-opted member nominees'):t('增选理事','Co-opted members')}</h4>${names(archive.coOpted)}</div>
          </div>
        </details>`).join('')}
        <p class="council-date">${t('本页收录已有档案可核实的名单，早期理事名录有待补充。','The records presented here are the rosters that could be verified. Earlier council lists remain to be documented.')} ${cite('sources.html#society-sources',t('查阅资料出处','See the sources'))}</p>
      </div>
    </div></section>
  </main>`;
}

function download(v, file, name, format='DOCX') {
  return `<a class="download-row" href="${v.root}downloads/${file}" download>${icon('download')}<span>${name}</span><small>${format}</small></a>`;
}

function meeting(v) {
  const { t, c, root, value } = v;
  const timetable=[
    ['22',t('周日','Sunday'),t('会前活动','Pre-meeting activities'),[[t('下午','Afternoon'),t('学会理事会（受邀人员）','ASVB Council Meeting (by invitation)')],[t('晚上','Evening'),t('嘉宾晚宴（受邀人员）','Invited-guest dinner (by invitation)')]]],
    ['23',t('周一','Monday'),t('学术会议 · 全天','Scientific sessions · full day'),[[t('全天','Full day'),t('大会报告、青年学者论坛及壁报交流','Scientific sessions, Young Scholar Forum and poster presentations')],[t('晚上','Evening'),t('大会晚宴（全体参会者）','Conference dinner for all participants')]]],
    ['24',t('周二','Tuesday'),t('学术会议 · 上午','Scientific sessions · morning'),[[t('上午','Morning'),t('学术报告及闭幕','Scientific sessions and closing')]]]
  ];
  const keyDates=[
    [t('第一轮通知发布','First announcement'), t('现已发布 · 开放参会意向登记','Published · attendance intention open')],
    [t('早鸟注册截止','Early-bird registration'), t('2027 年 5 月 1 日（暂定）','1 May 2027 (tentative)')],
    [t('摘要征稿截止','Abstract submission'), t('待确认，确认后公布','To be confirmed')],
    [t('会前理事会与嘉宾晚宴','Pre-meeting Council & dinner'), t('2027 年 8 月 22 日（下午 / 晚上，拟）','22 August 2027 (afternoon / evening, planned)')],
    [t('第十二届学术会议','12th Scientific Meeting'), t('2027 年 8 月 23–24 日（拟）','23–24 August 2027 (planned)')]
  ];
  const nav=[['materials',t('资料下载','Documents')],['announcement',t('会议通知','Announcement')],['programme',t('初步日程','Programme')],['participate',t('回执与注册','Registration')],['abstracts',t('摘要征集','Abstracts')],['travel',t('住宿交通','Travel')],['organisation',t('组织机构','Organization')],['contact',t('秘书处','Secretariat')],['sponsors',t('赞助与展位','Sponsorship')],['share',t('宣传图','Graphics')]];
  const graphics=[['zh','中文宣传图','Chinese graphic','二维码指向中文会议页','QR code opens the Chinese page'],['en','英文宣传图','English graphic','二维码指向英文会议页','QR code opens the English page']];
  const ordered = v.english ? [graphics[1],graphics[0]] : graphics;
  return `<main id="main">
    <section class="meeting-banner"><img src="${root}assets/macao-waterfront.webp" class="hero-image" width="1920" height="899" alt="" fetchpriority="high"><div class="hero-shade"></div><div class="wrap">
      ${breadcrumb(v,c.next)}${label(t('第十二届学术会议','12th Scientific Meeting'))}<h1>${t('澳门','Macao')} <em>2027</em></h1>
      <p class="feature-title">${t('第十二届亚洲血管生物学学会会议','The 12th Scientific Meeting of the Asian Society for Vascular Biology')}</p><p class="banner-theme">${value(titleTheme)}</p>
      <dl class="hero-facts banner-facts">${meetingFacts(v).map(([sym,term,def])=>`<div>${icon(sym)}<dt>${term}</dt><dd>${def}</dd></div>`).join('')}</dl>
      ${cityCredit(v)}</div></section>
    <nav class="section-nav" aria-label="${t('会议页面目录','On this page')}"><div class="wrap">${nav.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}</div></nav>
    <section id="materials" class="materials-band" aria-labelledby="materials-title"><div class="wrap">
      <div class="materials-head"><h2 id="materials-title">${t('参会资料下载','Meeting documents')}</h2><p>${t('中英文第一轮通知由三位大会主席签署，附参会意向回执与摘要模板。','The bilingual announcement, signed by all three conference chairs, includes the attendance form and abstract template.')}</p></div>
      <div class="materials-grid">${meetingFiles(v).map(([file,name,format])=>`<a href="${root}downloads/${file}" download>${icon(file.endsWith('.ics')?'calendar':'download')}<b>${name}</b><small>${format}</small></a>`).join('')}
        ${ordered.map(([lang,zh,en])=>`<a href="${root}assets/macao-2027-${lang}.jpg" download>${icon('image')}<b>${t(zh,en)}</b><small>JPG · 1200×630</small></a>`).join('')}</div>
    </div></section>
    <div class="wrap meeting-layout"><aside class="facts-panel" aria-labelledby="glance-title">${label(t('第一轮通知','First announcement'))}<h2 id="glance-title">${t('会议概览','At a glance')}</h2>
      <dl>
        <dt>${t('学术会期','Scientific sessions')}</dt><dd>${t('2027 年 8 月 23 日全天、24 日上午','23 August 2027, full day; 24 August, morning')}</dd>
        <dt>${t('会前安排','Pre-meeting activities')}</dt><dd>${t('8 月 22 日下午召开学会理事会，当晚设嘉宾晚宴，均限受邀人员参加。','22 August: ASVB Council Meeting in the afternoon and a guest dinner in the evening, both by invitation.')}</dd>
        <dt>${t('拟定会场','Proposed venue')}</dt><dd>${t('中国澳门 · 澳门科技大学（具体会场待确认）','Macau University of Science and Technology, Macao, China (rooms to be confirmed)')}</dd>
        <dt>${t('交流形式','Presentation formats')}</dt><dd>${t('大会报告、青年学者论坛、壁报交流','Scientific lectures, Young Scholar Forum and posters')}</dd>
        <dt>${t('早鸟截止（暂定）','Early bird (tentative)')}</dt><dd>${t('2027 年 5 月 1 日','1 May 2027')}</dd>
      </dl>
      <div class="facts-contact"><span>${t('大会秘书处','Meeting secretariat')}</span><a href="mailto:${secretariat}?subject=${encodeURIComponent(t('澳门 ASVB 2027 · 参会咨询','ASVB Macao 2027 | Enquiry'))}">${icon('mail')}${secretariat}</a></div>
      <a class="facts-link" href="sponsorship.html">${t('会议赞助与展位合作 →','Sponsorship and exhibition →')}</a></aside>
      <div class="meeting-article"><section id="announcement"><h2>${t('第一轮会议通知','First announcement')}</h2>
        <p>${t('第十二届亚洲血管生物学学会会议拟于 2027 年 8 月 23 日至 24 日在澳门科技大学（中国澳门）举办。会议面向血管生物学与血管医学领域的基础和临床研究者，安排大会报告、青年学者论坛及壁报交流。','The 12th Scientific Meeting of the Asian Society for Vascular Biology (ASVB) is planned for 23–24 August 2027 at Macau University of Science and Technology in Macao, China. The program includes invited lectures, a Young Scholar Forum, and poster sessions covering current work in vascular biology and vascular medicine.')}</p>
        <p>${t('诚邀各位专家学者、青年研究人员及研究生拨冗参会，分享最新研究进展。请在线登记参会意向，或将回执发送至秘书处。计划投稿者可先按模板准备摘要。','We invite colleagues across basic and clinical research, along with early-career investigators and postgraduate students, to attend and share their recent work. Please let us know if you plan to attend by completing the online form or emailing the attendance form to the Secretariat. If you intend to submit an abstract, you may begin preparing it using the template below.')}</p>
        <ol class="steps-inline"><li><b>1</b><span><a href="${root}downloads/${announcementFile}" download>${t('下载第一轮通知（PDF）','Download announcement (PDF)')}</a></span></li><li><b>2</b><span><a href="#participate">${t('登记参会意向','Indicate your interest')}</a></span></li><li><b>3</b><span><a href="#abstracts">${t('拟投稿者可按模板准备摘要','Preparing an abstract? See the template')}</a></span></li></ol>
        <div class="key-dates">
          <h3>${t('重要时间节点','Key dates')}</h3>
          <dl>${keyDates.map(([term,def])=>`<div><dt>${term}</dt><dd>${def}</dd></div>`).join('')}</dl>
        </div>
      </section>
        <section id="programme"><h2>${t('初步日程','Preliminary programme')}</h2>
          <ol class="schedule">${timetable.map(([day,weekday,title,rows])=>`<li><div class="schedule-date"><b>${day}</b><span>${t('8 月','AUG')}</span></div><div class="schedule-copy"><small>${weekday}</small><h3>${title}</h3><dl>${rows.map(([when,what])=>`<dt>${when}</dt><dd>${what}</dd>`).join('')}</dl></div></li>`).join('')}</ol>
          <p class="note">${t('具体报告时段、分会场、晚宴安排及会场信息待确认，确认后公布。','Session times, parallel sessions, dinner arrangements and rooms are to be confirmed and will be published once confirmed.')}</p></section>
        <section id="participate"><h2>${t('参会意向与会议注册','Attendance intention and registration')}</h2>
          <p>${t('本轮仅收集参会意向，暂不缴费。请扫码或点击按钮在线填写，也可下载回执发送至','No payment is required at this stage. Scan the QR code or use the button to respond online, or email the completed attendance form to')} <a href="mailto:${secretariat}">${secretariat}</a>${t('。任选一种方式即可，已提交者无需重复登记。如需正式邀请函，请在表单中勾选或邮件联系秘书处。','. Please respond only once. If you need an official invitation letter, request it on the form or email the Secretariat.')}</p>
          <div class="action-pair"><a href="${attendanceForm}" target="_blank" rel="noopener noreferrer"><img src="${root}assets/ASVB2027-attendance-qr.png" width="111" height="111" loading="lazy" alt="${t('扫码填写参会意向表','Scan to open the attendance form')}"></a>
            <a class="btn btn-ink" href="${attendanceForm}" target="_blank" rel="noopener noreferrer">${t('在线登记参会意向','Complete the online form')}${icon('arrowRight')}</a></div>
          <div class="action-pair">${download(v,'ASVB2027-attendance.docx',t('下载参会意向回执','Download the attendance intention form'))}<a class="btn btn-ink" href="mailto:${secretariat}?subject=${encodeURIComponent(t('澳门 ASVB 2027 · 参会意向回执','ASVB Macao 2027 | Attendance intention form'))}">${icon('mail')}${t('发送回执','Email the form')}</a></div>
          <div class="fee-table"><table><caption>${t('暂定注册费（人民币）','Tentative registration fees (CNY)')}</caption><thead><tr><th scope="col">${t('参会类别','Category')}</th><th scope="col">${t('早鸟注册','Early bird')}</th><th scope="col">${t('常规注册','Regular')}</th></tr></thead><tbody><tr><th scope="row">${t('普通参会者','Regular participants')}</th><td>¥2,500</td><td>¥3,000</td></tr><tr><th scope="row">${t('学生','Students')}</th><td>¥1,500</td><td>¥2,000</td></tr></tbody></table>
            <p class="note">${t('早鸟截止日期暂定为 2027 年 5 月 1 日。注册费原则上适用于所有参会者；具体减免、早鸟截止日适用规则、餐饮及晚宴所含项目、退款办法均待确认，以正式注册通知为准。','The early-bird deadline is tentatively 1 May 2027. All participants are generally required to pay the registration fee. Fee waivers, deadline rules, meal and dinner inclusions, and refunds remain to be confirmed in the formal registration announcement.')}</p></div>
        </section>
        <section id="abstracts"><h2>${t('摘要征集','Call for abstracts')}</h2><p>${t('会议征集血管生物学、血管疾病机制及相关转化研究的摘要，交流形式包括口头报告和壁报。欢迎青年研究人员和研究生投稿并参加青年学者论坛。','We welcome abstracts on vascular biology, mechanisms of vascular disease and related translational research for oral or poster presentation. Early-career researchers and postgraduate students are encouraged to submit abstracts and participate in the Young Scholar Forum.')}</p>
          <ul class="topic-tags" aria-label="${t('主要征稿方向','Representative topics')}">
            ${researchAreas.map(([zh,en])=>`<li>${t(zh,en)}</li>`).join('')}
          </ul>
          <p>${t('请按摘要模板列明题目、作者、单位、摘要正文、关键词及通讯作者信息，建议使用英文撰写。请在参会回执中注明意向交流形式，或发邮件告知秘书处。具体录用及报告安排由组委会另行通知。','Please use the abstract template and include the title, authors, affiliations, abstract text, keywords and corresponding author details. An English abstract is recommended. Indicate your preferred presentation format on the attendance form or by email to the Secretariat. Acceptance and presentation arrangements will be communicated by the Organizing Committee.')}</p>
          ${download(v,'ASVB2027-abstract.docx',t('下载摘要模板','Download the abstract template'))}
          <p class="note">${t('征稿截止日期和正式提交方式待确认，确认后公布。现阶段可联系大会秘书长咨询或提交参会意向。','The abstract deadline and formal submission instructions remain to be confirmed. Please contact the Conference Secretary-General for enquiries or to express your interest in attending.')}</p></section>
        <section id="travel"><h2>${t('住宿、交通及参会准备','Accommodation and travel')}</h2>
          <ul class="check-list"><li><b>${t('住宿','Accommodation')}</b><span>${t('原则上由参会者自理。推荐酒店及会议优惠价待确认，后续提供。','Participants are generally responsible for their own accommodation. Recommended hotels and conference rates will be provided once confirmed.')}</span></li>
          <li><b>${t('交通与会场','Routes and rooms')}</b><span>${t('交通路线及澳门科技大学内的具体会场待确认，后续提供。','Routes and the specific rooms at Macau University of Science and Technology will be provided once confirmed.')}</span></li>
          <li><b>${t('出行准备','Before you travel')}</b><span>${t('请提前向所在单位核实参会审批和差旅报销要求，并核实本人适用的赴澳门证件和签注要求。','Please check institutional travel approval and reimbursement requirements, as well as the travel documents and entry permissions applicable to Macao.')}</span></li></ul></section>
        <section id="organisation"><h2>${t('组织单位与大会组织','Organization')}</h2><dl class="org-list">
          <dt>${t('拟主办单位','Proposed organizer')}</dt><dd>${c.name}</dd><dt>${t('拟承办单位','Proposed host')}</dt><dd>${t('澳门科技大学','Macau University of Science and Technology')}</dd><dt>${t('拟协办单位','Proposed co-organizers')}</dt><dd>${t('南方科技大学<br>广东省药理学会神经药理专委会','Southern University of Science and Technology<br>Neuropharmacology Committee of the Guangdong Pharmacological Society')}</dd></dl>
          <h3 class="committee-title">${t('大会组织','Conference leadership')}<small>${t('（拟定，待确认）','(proposed, subject to confirmation)')}</small></h3>
          <dl class="committee">
            <div><dt>${t('大会主席','Conference Chairs')}</dt><dd>${t('卞劲松 · 黄聿 · 朱依諄','Jinsong Bian · Yu Huang · Yi Zhun Zhu')}</dd></div>
            <div><dt>${t('组委会主席','Organizing Committee Chair')}</dt><dd>${t('朱依諄','Yi Zhun Zhu')}</dd></div>
            <div><dt>${t('学术委员会主席','Academic Committee Chair')}</dt><dd>${t('汪南平','Nanping Wang')}</dd></div>
            <div><dt>${t('大会秘书长','Conference Secretary-General')}</dt><dd>${t('鲁昊骋','Haocheng Lu')}</dd></div>
          </dl>
        </section>
        <section id="contact" class="contact-panel">${label(t('会务联系','Contact'))}<h2>${t('大会秘书处','Meeting secretariat')}</h2><p>${t('大会秘书长／会务联系人：鲁昊骋。参会意向、邀请函及学术交流事宜，请通过以下方式联系。','Conference Secretary-General / Conference Contact: Haocheng Lu. For attendance, invitation letters and programme enquiries, please use the contacts below.')}</p>
          <div class="contact-rows">
            <div class="contact-entry"><a class="mail-link" href="mailto:${secretariat}?subject=${encodeURIComponent(t('澳门 ASVB 2027 · 参会咨询','ASVB Macao 2027 | Enquiry'))}">${icon('mail')}${secretariat}</a>${copyChip(v,secretariat,t('复制邮箱','Copy email'))}</div>
            <div class="contact-entry"><span class="wechat-line">${icon('chat')}${t('微信','WeChat')} · ${wechat}</span>${copyChip(v,wechat,t('复制微信号','Copy WeChat'))}</div>
          </div>
          <p class="copy-feedback" role="status"></p>
        </section>
        <section id="sponsors" class="sponsor-teaser"><h2>${t('会议赞助与展位合作','Sponsorship and exhibition')}</h2><p>${t('三档赞助方案均含两天标准展位。','All three packages include a standard booth for both days.')}<br>${sponsorSummary(v)}</p>
          <p>${t('招商联系人','Sponsorship contact')} · ${sponsorName(v)} · ${t('微信／手机','WeChat / phone')} <a href="tel:+86${sponsorPhone}">${sponsorPhone}</a> · <a href="mailto:${secretariat}">${secretariat}</a></p>
          <div class="enquiry-actions"><a class="btn btn-ink" href="sponsorship.html#opportunities">${t('查看名额与权益','Compare packages and benefits')}</a>
            <a class="btn btn-outline" href="sponsorship.html#enquiries">${icon('chat')}${t('赞助与展位咨询','Sponsorship enquiries')}</a></div></section>
        <section id="share" class="share-section"><h2>${t('会议宣传图','Share the meeting')}</h2>
          <p>${t('下载图片即可转发。中文宣传图的二维码指向中文会议页，英文宣传图指向英文会议页。','Download a graphic to share with colleagues. The QR code on each graphic opens this page in the corresponding language.')}</p>
          <div class="share-grid">${ordered.map(([lang,zh,en,qz,qe])=>{
            const src = `${root}assets/macao-2027-${lang}.jpg`;
            const alt = lang==='zh'?t('澳门 2027 第十二届 ASVB 学术会议中文宣传图，含拟定会期、会场及二维码','Chinese graphic for Macao 2027 with dates, venue and QR code'):t('澳门 2027 第十二届 ASVB 学术会议英文宣传图，含拟定会期、会场及二维码','English graphic for Macao 2027 with dates, venue and QR code');
            return `<figure><button type="button" class="photo-zoom" ${lightboxAttrs(v, src, alt, t(zh,en))} aria-label="${t('查看大图','Enlarge graphic')}"><img loading="lazy" width="1200" height="630" src="${src}" alt="${alt}"><span class="zoom-badge" aria-hidden="true">${icon('expand')}</span></button><figcaption><a class="download-row" href="${src}" download>${icon('download')}<span>${t('下载'+zh,'Download the '+en)}</span><small>JPG</small></a><small>${t(qz,qe)}</small></figcaption></figure>`;
          }).join('')}</div>
          <div class="share-actions"><button class="copy-link" type="button" hidden>${icon('share')}${t('复制会议网址','Copy meeting link')}</button></div>
          <p class="share-status" role="status"></p>
        </section>
      </div></div>
  </main>`;
}

function sponsorContactDetails(v) {
  const { t } = v;
  return `<dl class="sponsor-contact-details">
    <dt>${t('联系人','Contact')}</dt><dd><strong>${sponsorName(v)}</strong></dd>
    <dt>${t('微信／手机','WeChat / phone')}</dt><dd><a href="tel:+86${sponsorPhone}">${sponsorPhone}</a>${copyChip(v,sponsorPhone,t('复制号码','Copy number'))}</dd>
    <dt>${t('邮箱','Email')}</dt><dd><span>${secretariat}</span>${copyChip(v,secretariat,t('复制邮箱','Copy email'))}</dd>
  </dl>
  <p class="copy-feedback" role="status"></p>`;
}

function sponsorship(v) {
  const { t, c, root } = v;
  const previous = records.find(r=>r.id==='singapore-2026');
  const options = sponsorshipPackages(v);
  const reasons = [
    [t('精准对接','Meet specialists'), t('与血管生物学领域的专家、研究人员及临床医生直接交流。','Connect directly with experts, researchers and clinicians in vascular biology.')],
    [t('提升影响力','Build visibility'), t('向学术界和产业界展示企业品牌、技术与产品。','Showcase your brand, technologies and products to academic and industry audiences.')],
    [t('驱动创新','Explore collaboration'), t('与科学家探讨研究趋势和临床转化需求，推动研发合作。','Discuss research trends and translational needs with scientists and explore joint R&D projects.')],
    [t('招贤纳士','Recruit talent'), t('向高校优秀人才介绍企业和招聘机会。','Introduce your organization and career opportunities to students and researchers from leading universities.')]
  ];
  const audienceMetrics = [
    ['8+', t('亚太成员国家与地区', 'Asia-Pacific member regions')],
    ['≈200', t('新加坡会议现场参会者', 'Participants at Singapore 2026')],
    ['45', t('新加坡会议现场展示壁报', 'Posters presented in Singapore')]
  ];
  return `<main id="main">
    <section class="paper-intro sponsor-intro"><div class="wrap">${breadcrumb(v,c.sponsorship,{href:'macao-2027.html',name:c.next})}
      <div class="sponsor-hero"><div>${label(t('澳门 2027 · 第十二届 ASVB 学术会议','Macao 2027 · 12th ASVB Scientific Meeting'))}
        <h1>${t('赞助招商','Sponsorship and exhibition')}</h1>
        <p class="lead">${t('第十二届亚洲血管生物学学会会议将汇聚亚太地区血管生物学与血管医学领域的专家学者。诚邀贵公司赞助本届会议，向科研人员及临床医生展示品牌、技术与产品。','The 12th ASVB Scientific Meeting will bring together experts in vascular biology and vascular medicine from across the Asia-Pacific region. We invite you to sponsor the meeting and showcase your brand, technologies and products to researchers and clinicians.')}</p>
        <ul class="sponsor-facts"><li>${icon('calendar')}${t('拟定会期 · 2027 年 8 月 23–24 日','Proposed dates · 23–24 August 2027')}</li><li>${icon('pin')}${t('拟定会场 · 中国澳门 · 澳门科技大学','Proposed venue · Macau University of Science and Technology, Macao')}</li><li>${icon('lectern')}${t('大会报告 · 青年学者论坛 · 壁报交流','Lectures · Young Scholar Forum · Posters')}</li></ul>
        <div class="enquiry-actions"><a class="btn btn-ink" href="#opportunities">${t('查看赞助方案','View packages')}</a><a class="btn btn-outline" href="#enquiries">${icon('chat')}${t('赞助咨询','Contact us')}</a></div></div>
        <figure class="sponsor-photo"><img width="1640" height="716" src="${root}assets/${previous.image}" alt="${v.value(previous.alt)}"><figcaption><a href="${route(previous.id)}">${t('第十一届 ASVB 学术会议合影 · 新加坡，2026','Delegates at the 11th ASVB Scientific Meeting · Singapore, 2026')}</a></figcaption></figure>
      </div></div></section>
    <div class="wrap sponsor-layout"><div class="sponsor-main">
      <section class="sponsor-options" aria-labelledby="opportunities"><h2 id="opportunities">${t('赞助方案','Sponsorship packages')}</h2>
        ${options.map(o=>`<article><div><h3>${o.title}</h3><p class="sponsor-price"><strong>${o.amount}</strong><span>${o.places}</span></p></div>
        <div><ul class="sponsor-benefits">${o.benefits.map(item=>`<li>${item}</li>`).join('')}</ul>
          <details class="sponsor-enquiry">
            <summary class="btn btn-outline btn-small">${icon('chat')}${t('咨询'+o.title,'Enquire about this package')}</summary>
            <div>${sponsorContactDetails(v)}</div>
          </details>
        </div></article>`).join('')}
        <p class="notice">${t('以上名额及权益由组委会根据实际情况最终确认。组委会保留对赞助类别的最终解释权。','The Organizing Committee will confirm the number of sponsors and benefits for each tier and reserves the right to interpret the sponsorship categories.')}</p></section>
      <section class="sponsor-reasons" aria-labelledby="why-sponsor"><h2 id="why-sponsor">${t('为什么赞助我们？','Why sponsor us?')}</h2>
        <dl>${reasons.map(([title,description])=>`<div><dt>${title}</dt><dd>${description}</dd></div>`).join('')}</dl></section>
      <section class="sponsor-audience" aria-labelledby="audience"><h2 id="audience">${t('参会人群','Who attends')}</h2>
        <dl class="audience-metrics">${audienceMetrics.map(([n,term])=>`<div><dt>${term}</dt><dd>${n}</dd></div>`).join('')}</dl>
        <div class="audience-grid"><div><p>${t('会议面向从事血管生物学与血管医学研究的基础科学家、临床研究者、青年研究人员和研究生，学会会员来自中国大陆、香港、澳门、台湾，以及日本、韩国、新加坡和马来西亚。','The meeting is for basic scientists, clinical researchers, early-career investigators and postgraduate students in vascular biology and medicine. Members of the Society come from mainland China, Hong Kong, Macao and Taiwan, as well as Japan, South Korea, Singapore and Malaysia.')}</p>
          <p>${t('上一届新加坡会议约 200 名参会者在两个会场交流，现场展示壁报 45 份。','At the previous meeting in Singapore, around 200 participants gathered across two venues and 45 posters were presented.')} ${cite(route(previous.id),t('新加坡 2026 回顾','Singapore 2026 recap'))}</p></div>
          <figure><img loading="lazy" width="1280" height="873" src="${root}assets/singapore-meeting-desk.webp" alt="${t('第十一届会议 MD11 报告厅外的会议指引与资料台','Meeting signage and information desk outside the MD11 Auditorium at the 11th meeting')}"><figcaption>${t('第十一届会议会场外资料台 · 新加坡，2026','Information desk at the 11th meeting · Singapore, 2026')}</figcaption></figure></div></section>
    </div>
      <aside id="enquiries" class="sponsor-contact" tabindex="-1" aria-labelledby="enquiries-title"><h2 id="enquiries-title">${t('赞助与展位咨询','Sponsorship and exhibition enquiries')}</h2>
        ${sponsorContactDetails(v)}
        <p class="note">${t('请通过邮件、微信或电话联系丁莲，告知贵单位名称、意向方案和联系方式。','Please contact Ms. Ding by email, WeChat or phone with your organization, preferred package and contact details.')}</p>
        <details class="disclosure">
          <summary>${t('用邮件应用写信','Compose in a mail app')}</summary>
          <div class="contact-actions">${cite(enquiry(v,'sponsor'),t('会议赞助邮件','Sponsorship email'))}${cite(enquiry(v,'booth'),t('展位合作邮件','Exhibition email'))}</div>
        </details>
        ${download(v,announcementFile,t('下载第一轮通知','Download the first announcement'),'PDF')}
        <a class="facts-link" href="macao-2027.html">${t('查看澳门 2027 会议信息 →','Macao 2027 meeting details →')}</a>
      </aside></div>
  </main>`;
}

function recordPage(v, r) {
  const { t, value, root } = v;
  const other = records.find(other=>other.id!==r.id);
  const leadSrc = `${root}assets/${r.image}`;
  const leadAlt = value(r.alt);
  const leadCaption = `${value(r.edition)} · ${value(r.city)} ${r.year}`;
  return `<main id="main"><section class="archive-intro"><div class="wrap">${breadcrumb(v,v.c.recap)}
    <div class="archive-intro-grid"><div>${label(t('会议回顾','Meeting archive'))}<p class="record-edition">${value(r.edition)}</p><h1>${value(r.city)} <em>${r.year}</em></h1><p class="archive-date">${value(r.date)}</p><p>${value(r.venue)}</p>
      <div class="archive-theme"><span>${value(r.themeLabel)}</span><p>${value(r.theme)}</p>${v.english?'':`<p class="original-theme" lang="en">${r.theme[1]}</p>`}</div></div>
    <figure class="archive-lead-image ${r.id}">
      <button type="button" class="photo-zoom" ${lightboxAttrs(v, leadSrc, leadAlt, leadCaption)} aria-label="${t('查看大图','Enlarge photograph')}">
        <img width="1640" height="${r.year==='2026'?716:1093}" src="${leadSrc}" alt="${leadAlt}">
        <span class="zoom-badge" aria-hidden="true">${icon('expand')}</span>
      </button>
    </figure></div>
    </div></section><div class="stats-band"><dl class="wrap stats-grid">${r.numbers.map(([n,term])=>`<div><dt>${value(term)}</dt><dd>${n}</dd></div>`).join('')}</dl></div>
    <section class="wrap editorial-section"><div class="split-intro">
      <div class="report-aside">
        ${label(t('会后报道','Meeting report'))}<h2>${t('会议回顾','Meeting report')}</h2>
        ${r.facts?`<dl class="record-facts">${r.facts.map(([k,val])=>`<div><dt>${value(k)}</dt><dd>${value(val)}</dd></div>`).join('')}</dl>`:''}
      </div>
      <div class="report-copy"><p class="lead">${value(r.intro)}</p><p>${value(r.host)}</p>
        ${r.forumTheme?`<p class="forum-theme">${t(`同期联合论坛以“${r.forumTheme}”为主题。`,`The joint forum announced its own theme, <span lang="zh-CN">“${r.forumTheme}”</span> (exploring disease mechanisms and protecting vascular health).`)}</p>`:''}
        ${r.sections.map(([heading,body])=>`<h3>${value(heading)}</h3><p>${value(body)}</p>`).join('')}
        <div class="source-links">${cite(sources[r.source],value(r.sourceTitle))}${cite('sources.html#meeting-themes',t('会议主题出处','Sources for meeting themes'))}</div>
        ${r.id==='singapore-2026'?download(v,'ASVB2026-programme.pdf',t('下载会前日程','Download the pre-meeting programme'),'PDF'):''}
      </div></div></section>
    ${r.gallery?`<section class="gallery-section" aria-labelledby="gallery-title"><div class="wrap"><h2 id="gallery-title">${t('会议现场','At the meeting')}</h2><div class="gallery">${r.gallery.map(([file,w,h,cap,alt])=>{
      const gSrc = `${root}assets/${file}`;
      return `<figure><button type="button" class="photo-zoom" ${lightboxAttrs(v, gSrc, value(alt), value(cap))} aria-label="${t('查看大图','Enlarge photograph')}"><img loading="lazy" width="${w}" height="${h}" src="${gSrc}" alt="${value(alt)}"><span class="zoom-badge" aria-hidden="true">${icon('expand')}</span></button><figcaption>${value(cap)}</figcaption></figure>`;
    }).join('')}</div></div></section>`:''}
    <div class="archive-cross"><div class="wrap"><a href="${v.archive}">${t('返回历届会议','All past meetings')}</a><a href="${route(other.id)}">${value(other.edition)} · ${value(other.city)} ${other.year}</a></div></div>
  </main>`;
}

function credits(v) {
  const { t } = v;
  return `<main id="main" class="credits-page"><div class="wrap">${breadcrumb(v,v.c.resources)}${label(t('出处与署名','Sources & credits'))}<h1>${v.c.resources}</h1>
    <div class="credits-grid"><section><h2>${t('会议信息','Meeting sources')}</h2>
      <p>${t('澳门会议内容依据《第十二届亚洲血管生物学学会会议第一轮通知》中英文三位主席签名版。会期、场地及费用按第一轮通知的拟定状态列示。学会宗旨依据 2026 年修订的 ASVB 章程。','The Macao pages follow the bilingual first announcement signed by the three chairs of the 12th Scientific Meeting. Dates, venue and fees are presented as proposed. The description of the Society follows its bylaws revised in 2026.')}</p>
      <ul class="source-list"><li>${cite(sources.firstMeeting,t('首届会议通知 · Acta Pharmacologica Sinica','Inaugural meeting announcement · Acta Pharmacologica Sinica'))}</li><li>${cite(sources.shanghai,t('第八届会议通知 · 上海交通大学医学院','Eighth meeting notice · Shanghai Jiao Tong University School of Medicine'))}</li><li>${t('第十届会后报道 · 广东省药理学会','10th meeting report · Guangdong Pharmacological Society')}</li><li>${cite(sources.interview,t('深圳会议讲者 Maik Gollasch 访谈 · Vessel Plus','Interview with Shenzhen meeting speaker Maik Gollasch · Vessel Plus'))}</li></ul>
      <h3 id="society-sources">${t('学会宗旨、历史与理事会','Mission, history and council')}</h3>
      <p>${t('学会宗旨依据 ASVB 章程第 II 条。创会地点及年份见第九届会议通知。第五至第八届会议概况、2014 年工作坊和 2018 年理事会提名依据 2018 年 11 月 3 日上海会员大会报告与议程。会员统计（截至 2026 年 6 月 11 日）、顾问委员会及近届理事名单依据 2025 年深圳和 2026 年新加坡会员大会记录。理事会规模、任期与专门委员会设置依据 2026 年 6 月 12 日通过的《理事会章程》。会员申请采用学会现行中英文《会员登记表》。','The mission follows Article II of the ASVB bylaws. The ninth meeting announcement records the founding year and place. The report and agenda of the 3 November 2018 Shanghai General Assembly document the fifth through eighth meetings, the 2014 workshop and the 2018 Council nominations. Membership figures as of 11 June 2026 and recent Advisory Committee and Council rosters draw on General Assembly records from Shenzhen (2025) and Singapore (2026). Council size, terms and standing committees follow the Council Bylaws adopted on 12 June 2026. Applicants use the Society’s current bilingual Membership Application Form.')}</p>
      <ul class="source-list">
        <li>${cite(sources.huangProfile,t('黄聿教授 · 香港城市大学学者主页','Yu Huang · CityUHK Scholars profile'))}</li>
        <li>${cite(sources.wangProfile,t('汪南平教授 · 华东师范大学教师主页','Nanping Wang · East China Normal University faculty profile'))}</li>
        <li>${cite(sources.bianProfile,t('卞劲松教授 · 南方科技大学医学院教师主页','Jinsong Bian · SUSTech School of Medicine faculty profile'))}</li>
      </ul>
      <h3 id="founding-records">${t('创会与首届会议','Founding and inaugural meeting')}</h3>
      <p>${t('ASVB 第九届会议英文通知记载学会于 2004 年在香港创立。2005 年会议通知记载首届会议于 10 月 8 日在上海开始，并列出 ASVB、第二军医大学及该校药理学教研室主任苏定冯教授。','The English announcement for the ninth ASVB meeting dates the Society’s founding in Hong Kong to 2004. The 2005 announcement gives 8 October as the opening date in Shanghai and names ASVB, the Second Military Medical University and its head of pharmacology, Professor Ding-Feng Su.')}</p>
      <ul class="source-list">
        <li>${cite(sources.vanhoutteTribute,t('Paul M. Vanhoutte 教授纪念文 · Circulation Journal','Tribute to Paul M. Vanhoutte · Circulation Journal'))}</li>
      </ul>
      <h3 id="meeting-themes">${t('历届会议主题出处','Sources for meeting themes')}</h3>
      <p>${t('深圳第十届 ASVB 学术会议的英文主题见卞劲松主席 2026 年 6 月 12 日工作报告第 2 节。本站附中文译文。同期联合论坛的中文主题见南方科技大学医学院发布的第三轮通知。','The English theme for the 10th ASVB meeting in Shenzhen appears in section 2 of President Jinsong Bian’s report of 12 June 2026. This site provides a Chinese translation. The SUSTech School of Medicine’s third announcement gives the Chinese theme of the joint forum.')}</p>
      <p>${t('新加坡第十一届会议的英文主题见印刷版会议手册第 2 页主席欢迎辞，中文采用南方科技大学会后报道的原文。','The President’s welcome on page 2 of the printed Singapore programme gives the English theme. The Chinese wording follows the SUSTech meeting report.')} ${cite(sources.singapore,t('第十一届 ASVB 会后报道 · 南方科技大学新闻网','11th ASVB meeting report (Chinese) · SUSTech News'))}</p></section>
      <section><h2>${t('影像与图版','Photography and illustration')}</h2><h3 id="home-panorama">${t('首页澳门夜景','Macao homepage panorama')}</h3><p>${t('首页横幅为 AI 生成的澳门滨水夜景示意图，参考 Diego Delso 的南湾湖夜景照片，融入澳门塔与新葡京。','The homepage banner is an AI-generated interpretation of Macao’s waterfront, featuring Macao Tower and Grand Lisboa and inspired by Diego Delso’s photograph of Nam Van Lake.')} <a href="${sources.city}">${t('参考照片','Reference photograph')}</a></p>
      <h3>${t('澳门南湾湖','Nam Van Lake, Macao')}</h3><p>${t('Diego Delso 摄于 2013 年。澳门会议页与宣传图采用裁切、缩放后的照片，改编图像沿用 CC BY-SA 3.0 许可。','Photograph by Diego Delso, 2013. The Macao meeting page and meeting graphics feature cropped and resized versions of the photograph. The adaptations are available under CC BY-SA 3.0.')} <a href="${sources.city}">${t('原作','Original')}</a> · <a href="${sources.cityLicense}">${t('许可','Licence')}</a></p>
      <h3>${t('主动脉弓及其分支','The aortic arch and its branches')}</h3><p>H. V. Carter, <i>Gray’s Anatomy</i>, 1918, fig. 505. ${t('公有领域。','Public domain.')} <a href="${sources.plateLicense}">${t('原图及公版说明 · 维基共享资源','Original plate and rights information · Wikimedia Commons')}</a></p>
      <h3>${t('会议合影与会标','Meeting photographs and emblem')}</h3><p>${t('新加坡大会合影及会场照片（主会场报告、青年学者论坛、会场外资料台）、深圳 ASVB 专场合影与学会会标来自 ASVB 会务资料。两届会后报道亦收录了对应现场影像。','The Singapore group photograph and on-site photographs (main session, Young Scholar Forum and meeting desk), the Shenzhen photograph and the Society emblem are from the ASVB meeting archives. The respective post-meeting reports also document these gatherings.')}</p>
      <h3>${t('网页字体','Typefaces')}</h3><p>Instrument Serif · Noto Serif SC. <a href="${v.root}assets/LICENSE-InstrumentSerif.txt">Instrument Serif OFL</a> · <a href="${v.root}assets/LICENSE-NotoSerifSC.txt">Noto Serif SC OFL</a></p></section></div></div></main>`;
}

const pages = {
  index: [home, ['学会与学术会议','Society and scientific meetings']],
  society: [society, ['学会介绍与会议沿革','About the Society']],
  'macao-2027': [meeting, ['第十二届会议 · 澳门 2027','12th Scientific Meeting · Macao 2027']],
  sponsorship: [sponsorship, ['赞助招商 · 澳门 2027','Sponsorship and exhibition · Macao 2027']],
  ...Object.fromEntries(records.map(r=>[r.id, [v=>recordPage(v,r), [r.edition[0]+' · '+r.city[0]+' '+r.year,r.edition[1]+' · '+r.city[1]+' '+r.year]]])),
  sources: [credits, ['资料与图片','Sources and credits']]
};

function pageMetadata(v, title) {
  const { page, t, value } = v;
  const record = records.find(r=>r.id===page);
  const isMacao = page==='index' || page==='macao-2027' || page==='sponsorship';
  const description = record ? `${value(record.edition)} · ${value(record.city)} ${record.year} · ${value(record.theme)}` : {
    index: t('亚洲血管生物学学会、澳门 2027 学术会议通知，以及深圳和新加坡会议回顾。','The Asian Society for Vascular Biology, the Macao 2027 meeting announcement, and reports from Shenzhen and Singapore.'),
    'macao-2027': t('第十二届 ASVB 学术会议拟于 2027 年 8 月 23–24 日在澳门科技大学举行。查看第一轮通知、拟定日程、参会回执及摘要模板。','The 12th ASVB meeting is planned for 23–24 August 2027 at Macau University of Science and Technology. Find the first announcement, programme, attendance form and abstract template.'),
    sponsorship: t('澳门 2027 第十二届 ASVB 学术会议独家赞助、大会赞助与展位赞助的金额、名额、权益和联系方式。','Compare fees, availability and benefits for Exclusive, Meeting and Booth Sponsorship at ASVB Macao 2027 and contact the organizers.'),
    society: t('亚洲血管生物学学会的宗旨、会员体系、创会与会议历史、历届主席与秘书长，以及本届和往届理事会名单。','The mission, membership, history, leadership and council rosters of the Asian Society for Vascular Biology.'),
    sources: t('ASVB 学术会议的文献出处、原始通知、摄影与图版署名。','Original announcements, sources for ASVB meeting themes, and photography and illustration credits.')
  }[page];
  const path = isMacao ? meetingGraphic(v) : (record ? `assets/${record.image}` : 'assets/society-logo.png');
  const alt = isMacao ? t('澳门 2027 · 第十二届 ASVB 学术会议','Macao 2027 · 12th ASVB Scientific Meeting')
    : record ? value(record.alt) : v.c.name;
  return `<meta name="description" content="${escapeAttribute(description)}">
<link rel="canonical" href="${publicPage(v.lang,page)}">
<link rel="alternate" hreflang="zh-CN" href="${publicPage('zh',page)}"><link rel="alternate" hreflang="en" href="${publicPage('en',page)}"><link rel="alternate" hreflang="x-default" href="${publicPage('en',page)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Asian Society for Vascular Biology"><meta property="og:locale" content="${v.english?'en_GB':'zh_CN'}">
<meta property="og:title" content="${escapeAttribute(title)}"><meta property="og:description" content="${escapeAttribute(description)}"><meta property="og:url" content="${publicPage(v.lang,page)}">
<meta property="og:image" content="${publicBase+path}"><meta property="og:image:alt" content="${escapeAttribute(alt)}">${isMacao?'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">':''}
<meta name="twitter:card" content="${isMacao||record?'summary_large_image':'summary'}">`;
}

function writePage(v, filepath) {
  const [render, pageTitle] = pages[v.page];
  const title = `${v.value(pageTitle)} | ASVB`;
  const currentLang = v.english ? 'en' : 'zh-CN';
  const html = `<!doctype html>
<html lang="${currentLang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeAttribute(title)}</title>${pageMetadata(v,title)}<meta name="theme-color" content="#102a42">
<link rel="icon" type="image/png" href="${v.root}assets/society-logo.png">
<link rel="stylesheet" href="${v.root}site.css${v.page === 'sponsorship' ? '?v=sponsorship-20261221' : ''}"><script src="${v.root}site.js" defer></script>
</head><body class="page-${v.page}">${header(v)}${render(v)}${footer(v)}</body></html>`;
  const clean = html.split('\n').map(line => line.trimEnd()).join('\n');
  writeFileSync(filepath, clean+'\n');
}

for (const lang of ['zh','en']) {
  const dir = lang === 'en' ? join(output,'en') : output;
  mkdirSync(dir,{recursive:true});
  for (const page of Object.keys(pages)) {
    const filename = page === 'index' ? homeFile[lang] : route(page);
    writePage(context(lang,page),join(dir,filename));
  }
}
writePage(context('en','index',true),join(output,homeFile.en));

const calendar=[
  'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ASVB//Scientific Meetings//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',
  'BEGIN:VEVENT','UID:asvb-12-scientific-20270823@asvb.com.cn','DTSTAMP:20261120T000000Z','DTSTART;VALUE=DATE:20270823','DTEND;VALUE=DATE:20270825','STATUS:TENTATIVE','TRANSP:TRANSPARENT',
  'SUMMARY:12th ASVB Scientific Meeting (proposed)','LOCATION:Macau University of Science and Technology\\, Macao\\, China',
  'DESCRIPTION:Scientific sessions on 23 August and the morning of 24 August.','  Proposed venue and dates. See the first announcement.','END:VEVENT','END:VCALENDAR',''
];
mkdirSync(join(output,'downloads'),{recursive:true});
writeFileSync(join(output,'downloads','ASVB2027-Macao.ics'),calendar.join('\r\n'));
