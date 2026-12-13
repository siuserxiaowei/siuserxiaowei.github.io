(() => {
  const key = 'gefei-2026-winter:v1';
  const fields = [...document.querySelectorAll('[name]:is(input,textarea)')];
  const steps = [...document.querySelectorAll('.steps input')];
  const progress = document.getElementById('progress');
  const manual = document.getElementById('manual');
  const status = document.getElementById('status');
  const save = document.getElementById('save');
  const isStep = field => field.type === 'checkbox';
  const warn = () => {
    const message = '当前浏览器无法保存记录。请在离开前复制结果。';
    save.textContent = message;
    document.querySelector('#practice .notice').textContent = message;
  };

  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    for (const field of fields) {
      const value = saved[field.name];
      if (isStep(field)) field.checked = value === true;
      else if (typeof value === 'string') field.value = value;
    }
  } catch {
    warn();
  }

  function update() {
    progress.textContent = steps.filter(step => step.checked).length + ' / ' + steps.length;
    status.textContent = '';
    manual.hidden = true;
    const data = {};
    for (const field of fields) data[field.name] = isStep(field) ? field.checked : field.value;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      warn();
    }
  }
  for (const field of fields) field.addEventListener('input', update);
  progress.textContent = steps.filter(step => step.checked).length + ' / ' + steps.length;

  function entries(container) {
    return [...container.querySelectorAll('label')].map(label => {
      const field = label.querySelector('input,textarea');
      return label.firstChild.textContent.trim() + '：' + (field.value.trim() || '____');
    }).join('\n');
  }

  function result(all) {
    const parts = [];
    if (all) {
      parts.push('图片压缩练习　' + progress.textContent,
        steps.map(step => (step.checked ? '☑ ' : '☐ ') + step.nextElementSibling.textContent
          + '　' + step.parentElement.querySelector('span').textContent).join('\n'),
        '原图大小和验收条件：' + (document.querySelector('[name=source]').value.trim() || '____'));
      for (const tool of document.querySelectorAll('fieldset')) {
        parts.push(tool.querySelector('legend').textContent + '\n' + entries(tool));
      }
    }
    parts.push('我的实验卡\n' + entries(document.querySelector('.experiment')));
    return parts.join('\n\n');
  }

  async function copy(all) {
    const text = result(all);
    const box = manual.querySelector('textarea');
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = all ? '已复制清单、对比表和实验卡。' : '已复制实验卡。';
    } catch {
      status.textContent = '浏览器未能自动复制。';
      box.value = text;
      manual.hidden = false;
      box.focus();
      box.select();
    }
  }
  document.getElementById('all').addEventListener('click', () => copy(true));
  document.getElementById('only').addEventListener('click', () => copy(false));
})();


(function () {
  'use strict';

  var root = document.getElementById('mix-widget');
  if (!root) {
    return;
  }

  root.hidden = false;
  var range = document.getElementById('mix-range');
  var totalEl = document.getElementById('mix-total');
  var eqTutEl = document.getElementById('mix-eq-tut');
  var eqToolEl = document.getElementById('mix-eq-tool');
  var tutPctEl = document.getElementById('mix-tut-pct');
  var toolPctEl = document.getElementById('mix-tool-pct');
  var barEl = document.getElementById('mix-bar');
  var segTutEl = document.getElementById('mix-seg-tut');
  var rangeValEl = document.getElementById('mix-range-val');
  var tutFormulaEl = document.getElementById('mix-tut-formula');
  var tutContribEl = document.getElementById('mix-tut-contrib');
  var toolFormulaEl = document.getElementById('mix-tool-formula');
  var toolContribEl = document.getElementById('mix-tool-contrib');
  var liveEl = document.getElementById('mix-live');
  var presets = root.querySelectorAll('[data-mix-preset]');

  function formatTenths(tenths) {
    return tenths % 10 === 0 ? String(tenths / 10) : (tenths / 10).toFixed(1);
  }

  function render(rawValue, announce) {
    var tut = Math.max(0, Math.min(100, Math.round(Number(rawValue))));
    if (isNaN(tut)) {
      tut = 75;
    }
    var tool = 100 - tut;
    var tutContribText = formatTenths(tut) + '%';
    var toolContribText = formatTenths(tool * 6) + '%';
    var totalText = formatTenths(tut + tool * 6) + '%';

    range.value = String(tut);
    range.setAttribute(
      'aria-valuetext',
      '教程页占 ' + tut + '%，工具页占 ' + tool + '%，合计合格下载完成率 ' + totalText
    );

    totalEl.textContent = totalText;
    eqTutEl.textContent = tutContribText;
    eqToolEl.textContent = toolContribText;
    tutPctEl.textContent = tut + '%';
    toolPctEl.textContent = tool + '%';
    rangeValEl.textContent = tut + '%';

    segTutEl.style.width = tut + '%';
    if (tut > 0 && tut < 100) {
      barEl.classList.add('mix-bar-split');
    } else {
      barEl.classList.remove('mix-bar-split');
    }
    barEl.setAttribute(
      'aria-label',
      '来访占比条形图：教程页 ' + tut + '%，工具页 ' + tool + '%'
    );

    tutFormulaEl.textContent = tut + '% × 10%';
    tutContribEl.textContent = '计入 ' + tutContribText;
    toolFormulaEl.textContent = tool + '% × 60%';
    toolContribEl.textContent = '计入 ' + toolContribText;

    for (var i = 0; i < presets.length; i++) {
      var btn = presets[i];
      var target = Number(btn.getAttribute('data-mix-preset'));
      btn.setAttribute('aria-pressed', target === tut ? 'true' : 'false');
    }

    if (announce && liveEl) {
      liveEl.textContent =
        '已切换为教程页占 ' + tut + '%，工具页占 ' + tool + '%，合计合格下载完成率 ' + totalText;
    }
  }

  range.addEventListener('input', function () {
    render(range.value, false);
  });

  range.addEventListener('change', function () {
    render(range.value, false);
  });

  for (var i = 0; i < presets.length; i++) {
    presets[i].addEventListener('click', function () {
      var target = this.getAttribute('data-mix-preset');
      render(target, true);
    });
  }

  render(range.value, false);
})();

(() => {
  const byId = id => document.getElementById(id);
  const reveal = () => {
    const target = byId(location.hash.slice(1));
    if (!target || !target.matches('.topic')) return;
    target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  };
  window.addEventListener('hashchange', reveal);
  reveal();

  const navLinks = [...document.querySelectorAll('.contents a[href^="#q"]')];
  const entries = navLinks.map(link => byId(link.hash.slice(1)));
  const bar = byId('read-progress');
  let pending = false;
  function track() {
    let current = null;
    const line = Math.min(innerHeight / 3, 200);
    for (const section of entries) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) current = section;
    }
    navLinks.forEach((link, i) => {
      if (entries[i] === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const end = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / Math.max(end, 1))) + ')';
    pending = false;
  }
  function schedule() {
    if (!pending) requestAnimationFrame(track);
    pending = true;
  }
  document.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('toggle', schedule, true);
  track();

  const read = (name, prompt) => document.querySelector('[name="' + name + '"]').value.trim() || '〔' + prompt + '〕';
  const outline = byId('demo-outline');
  const demoInfo = byId('demo-info');
  function compose() {
    const data = [
      '我的产品演示',
      '1. 谁会用它？\n' + read('who', '使用者') + '，想要完成' + read('task', '任务') + '。',
      '2. 先给你看一次没做成的过程。\n' + read('stop', '在哪一步卡住，发生了什么'),
      '3. 同一个任务，我只改了这一处。\n' + read('change', '演示改动，让观众看到操作和结果'),
      '4. 怎么知道有用？\n改前　' + read('before', '原表现') + '\n改后　' + read('after', '还没测就写待验证'),
      '5. 现在换你试一次。\n请换一份无敏感信息的样本，不听提示独立操作。' +
        '\n验收条件　' + read('source', '写下输入条件和怎样算合格') +
        '\n回看时间　' + read('when', '什么时候再看') +
        '\n撤回或换方向的信号　' + read('exit', '如何判断不值得继续')
    ];
    outline.value = data.join('\n\n');
    demoInfo.textContent = '';
  }
  document.querySelectorAll('.experiment [name],[name="source"]').forEach(field => field.addEventListener('input', compose));
  compose();
  byId('demo-generated').hidden = false;
  byId('copy-demo').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outline.value);
      demoInfo.textContent = '演示提纲已复制。';
    } catch {
      demoInfo.textContent = '请长按或全选上方文字，手动复制。';
      outline.focus();
      outline.select();
    }
  });

  const wechat = byId('wechat');
  byId('copy-wechat').hidden = false;
  byId('copy-wechat').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(wechat.textContent);
      byId('wx-status').textContent = '微信号已复制';
    } catch {
      byId('wx-status').textContent = '请长按微信号手动复制';
      const range = document.createRange();
      range.selectNodeContents(wechat);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  });
})();
