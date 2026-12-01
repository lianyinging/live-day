/**
 * 全站主导航（与 index / about / articles / products / path-planner 共用）
 *
 * 页面中放置：
 *   <div id="site-nav" data-active="home"></div>
 *   <script src="js/site-nav.js" defer></script>
 *
 * data-active 取值：home | about | articles | products | planner
 */
(function () {
    var mount = document.getElementById('site-nav');
    if (!mount) return;

    var active = mount.getAttribute('data-active') || 'home';

    var links = [
        { key: 'home', href: '../index.html', label: '首页' },
        { key: 'about', href: '../about.html', label: '关于我' },
        { key: 'articles', href: '../articles.html', label: '地球online' },
        { key: 'products', href: '../products.html', label: '产品' },
        // { key: 'planner', href: 'path-planner.html', label: '路径规划' }
    ];

    var nav = document.createElement('nav');
    nav.className = 'nav';

    links.forEach(function (item) {
        var a = document.createElement('a');
        a.href = item.href;
        a.textContent = item.label;
        if (item.key === active) {
            a.className = 'active';
        }
        nav.appendChild(a);
    });

    var mail = document.createElement('a');
    mail.href = 'mailto:your@email.com';
    mail.className = 'mail';
    mail.setAttribute('aria-label', '邮件');
    mail.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
    nav.appendChild(mail);

    mount.replaceWith(nav);
})();
