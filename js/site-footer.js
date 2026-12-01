/**
 * 全站页脚（与 index / about / articles / products 共用）
 *
 * 页面中放置：
 *   <div id="site-footer"></div>
 *   <script src="js/site-footer.js" defer></script>
 *
 * 子目录页面可加 data-base="../" 修正相对路径。
 */
(function () {
    var mount = document.getElementById('site-footer');
    if (!mount) return;

    var base = mount.getAttribute('data-base') || '';

    var explore = [
        { href: base + 'index.html', label: '首页' },
        { href: base + 'about.html', label: '关于我' },
        { href: base + 'articles.html', label: '地球online' },
        { href: base + 'posts/index.html', label: '文章' },
        { href: base + 'products.html', label: '产品' }
    ];

    var socialSvg = {
        instagram:
            '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
        twitter:
            '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/></svg>',
        link:
            '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
    };

    var exploreLis = explore
        .map(function (item) {
            return '<li><a href="' + item.href + '">' + item.label + '</a></li>';
        })
        .join('');

    var footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML =
        '<div class="footer-inner">' +
        '<div class="footer-cta">' +
        '<p class="big">Let\'s build something extraordinary together.</p>' +
        '<p class="small">一起做个与众不同的大人</p>' +
        '</div>' +
        '<div class="footer-col">' +
        '<h4>探索</h4>' +
        '<ul>' +
        exploreLis +
        '</ul>' +
        '</div>' +
        '<div class="footer-col">' +
        '<h4>联系</h4>' +
        '<div class="footer-social">' +
        '<a href="#" aria-label="Instagram">' +
        socialSvg.instagram +
        '</a>' +
        '<a href="#" aria-label="Twitter">' +
        socialSvg.twitter +
        '</a>' +
        '<a href="#" aria-label="链接">' +
        socialSvg.link +
        '</a>' +
        '</div>' +
        '</div>' +
        '</div>';

    mount.replaceWith(footer);
})();
