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
