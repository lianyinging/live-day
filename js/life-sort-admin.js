/**
 * 生活碎片隐藏排序：连续点击标题 3 次打开
 * 保存时优先写入 Vite API（同步 JSON + life-fragments-data.js）
 */
(function () {
  var SAVE_ENDPOINTS = [
    '/__api/life-photos',
    'http://127.0.0.1:5173/__api/life-photos',
    'http://localhost:5173/__api/life-photos'
  ];

  function ensureStyles() {
    if (document.getElementById('life-sort-admin-style')) return;
    var style = document.createElement('style');
    style.id = 'life-sort-admin-style';
    style.textContent = [
      '.life-sort-overlay{position:fixed;inset:0;z-index:20000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:1rem}',
      '.life-sort-modal{width:min(560px,100%);max-height:min(82vh,720px);background:#fff;border:3px solid #000;border-radius:16px;box-shadow:8px 8px 0 0 #000;display:flex;flex-direction:column;overflow:hidden}',
      '.life-sort-head{padding:1rem 1.1rem;border-bottom:2px solid #000;display:flex;align-items:center;justify-content:space-between;gap:1rem}',
      '.life-sort-head h3{margin:0;font-size:1.25rem}',
      '.life-sort-head p{margin:.2rem 0 0;color:#666;font-size:.9rem}',
      '.life-sort-list{overflow:auto;padding:.75rem;display:flex;flex-direction:column;gap:.55rem}',
      '.life-sort-item{display:grid;grid-template-columns:auto 1fr auto;gap:.65rem;align-items:center;padding:.65rem .75rem;border:2px solid #000;border-radius:12px;background:#fafafa}',
      '.life-sort-item .idx{font-weight:800;min-width:1.5rem}',
      '.life-sort-item .meta{min-width:0}',
      '.life-sort-item .meta strong{display:block;font-size:1rem;line-height:1.3}',
      '.life-sort-item .meta span{display:block;color:#666;font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.life-sort-actions{display:flex;flex-direction:column;gap:.3rem}',
      '.life-sort-actions button,.life-sort-foot button,.life-sort-close{border:2px solid #000;border-radius:8px;background:#fff;font-weight:700;cursor:pointer;box-shadow:2px 2px 0 0 #000}',
      '.life-sort-actions button{width:34px;height:28px;padding:0}',
      '.life-sort-actions button:disabled{opacity:.35;cursor:not-allowed;box-shadow:none}',
      '.life-sort-foot{padding:.85rem 1rem;border-top:2px solid #000;display:flex;flex-wrap:wrap;gap:.55rem;align-items:center;justify-content:flex-end}',
      '.life-sort-foot .status{margin-right:auto;color:#555;font-size:.9rem}',
      '.life-sort-foot button{padding:.45rem .9rem}',
      '.life-sort-foot .primary{background:#000;color:#fff}',
      '.life-sort-close{width:36px;height:36px}'
    ].join('');
    document.head.appendChild(style);
  }

  function downloadText(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function postSave(payload) {
    var lastError = null;
    for (var i = 0; i < SAVE_ENDPOINTS.length; i++) {
      try {
        var res = await fetch(SAVE_ENDPOINTS[i], {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var data = await res.json().catch(function () { return {}; });
        if (res.ok && data.ok) return data;
        lastError = (data && data.error) || ('HTTP ' + res.status);
      } catch (err) {
        lastError = String(err && err.message ? err.message : err);
      }
    }
    throw new Error(lastError || '保存失败');
  }

  function openLifeSortAdmin(options) {
    ensureStyles();
    var getItems = options.getItems;
    var applyOrder = options.applyOrder;
    var buildJsonPayload = options.buildJsonPayload;

    var draft = getItems().map(function (item, index) {
      return Object.assign({}, item, { __key: item.id != null ? String(item.id) : (item.title + '-' + index) });
    });

    var overlay = document.createElement('div');
    overlay.className = 'life-sort-overlay';
    overlay.innerHTML =
      '<div class="life-sort-modal" role="dialog" aria-modal="true" aria-labelledby="life-sort-title">' +
      '<div class="life-sort-head">' +
      '<div><h3 id="life-sort-title">生活碎片排序</h3><p>拖动按钮调整顺序，保存后写入 JSON 配置</p></div>' +
      '<button type="button" class="life-sort-close" aria-label="关闭">×</button>' +
      '</div>' +
      '<div class="life-sort-list"></div>' +
      '<div class="life-sort-foot">' +
      '<div class="status"></div>' +
      '<button type="button" class="cancel">取消</button>' +
      '<button type="button" class="primary save">保存并写入配置</button>' +
      '</div>' +
      '</div>';

    var listEl = overlay.querySelector('.life-sort-list');
    var statusEl = overlay.querySelector('.status');
    var closeBtn = overlay.querySelector('.life-sort-close');
    var cancelBtn = overlay.querySelector('.cancel');
    var saveBtn = overlay.querySelector('.save');

    function renderList() {
      listEl.innerHTML = '';
      draft.forEach(function (item, index) {
        var row = document.createElement('div');
        row.className = 'life-sort-item';
        row.innerHTML =
          '<div class="idx">' + (index + 1) + '</div>' +
          '<div class="meta"><strong></strong><span></span></div>' +
          '<div class="life-sort-actions">' +
          '<button type="button" data-act="up" title="上移">↑</button>' +
          '<button type="button" data-act="down" title="下移">↓</button>' +
          '</div>';
        row.querySelector('strong').textContent = item.title || '未命名';
        row.querySelector('span').textContent = (item.date || '') + ' · ' + (item.tag || '');
        var up = row.querySelector('[data-act="up"]');
        var down = row.querySelector('[data-act="down"]');
        up.disabled = index === 0;
        down.disabled = index === draft.length - 1;
        up.addEventListener('click', function () {
          if (index <= 0) return;
          var tmp = draft[index - 1];
          draft[index - 1] = draft[index];
          draft[index] = tmp;
          renderList();
        });
        down.addEventListener('click', function () {
          if (index >= draft.length - 1) return;
          var tmp = draft[index + 1];
          draft[index + 1] = draft[index];
          draft[index] = tmp;
          renderList();
        });
        listEl.appendChild(row);
      });
    }

    function close() {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      document.body.style.overflow = '';
    }

    function onKey(e) {
      if (e.key === 'Escape') close();
    }

    async function save() {
      saveBtn.disabled = true;
      statusEl.textContent = '正在写入配置…';
      var ordered = draft.map(function (item) {
        var copy = Object.assign({}, item);
        delete copy.__key;
        return copy;
      });
      try {
        applyOrder(ordered);
        var payload = buildJsonPayload(ordered);
        var result = await postSave(payload);
        statusEl.textContent = '已写入：' + (result.wrote || []).join('、');
        setTimeout(close, 700);
      } catch (err) {
        try {
          var payload2 = buildJsonPayload(ordered);
          downloadText('earth-online-photos.json', JSON.stringify(payload2, null, 2) + '\n');
          statusEl.textContent = '接口不可用，已下载 JSON：' + (err && err.message ? err.message : '');
        } catch (e2) {
          statusEl.textContent = '保存失败：' + (err && err.message ? err.message : err);
        }
        saveBtn.disabled = false;
      }
    }

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    closeBtn.addEventListener('click', close);
    cancelBtn.addEventListener('click', close);
    saveBtn.addEventListener('click', save);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
    renderList();
  }

  function bindTripleClick(titleEl, openFn) {
    if (!titleEl || titleEl.dataset.lifeSortBound === '1') return;
    titleEl.dataset.lifeSortBound = '1';
    titleEl.style.cursor = 'default';
    titleEl.title = titleEl.title || '';
    var clicks = 0;
    var timer = null;
    titleEl.addEventListener('click', function () {
      clicks += 1;
      clearTimeout(timer);
      timer = setTimeout(function () { clicks = 0; }, 850);
      if (clicks >= 3) {
        clicks = 0;
        clearTimeout(timer);
        openFn();
      }
    });
  }

  window.LifeSortAdmin = {
    open: openLifeSortAdmin,
    bindTripleClick: bindTripleClick
  };
})();
