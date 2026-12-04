// 轻量渐进增强：对已渲染的静态列表做文本 / 属性筛选
const controls = [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-filter]')];

function apply(selector: string) {
  const group = controls.filter((c) => c.dataset.filter === selector);
  let visible = 0;
  document.querySelectorAll<HTMLElement>(selector).forEach((row) => {
    const ok = group.every((c) => {
      const value = c.value.trim().toLowerCase();
      if (!value) return true;
      const key = c.dataset.key;
      if (key === 'min-traffic') return Number(row.dataset.traffic ?? 0) >= Number(value);
      if (key === 'max-price') return row.dataset.price !== '' && Number(row.dataset.price) <= Number(value);
      if (key === 'kind') return row.dataset.kind === value;
      return (row.dataset.text ?? row.textContent ?? '').toLowerCase().includes(value);
    });
    row.hidden = !ok;
    if (ok) visible++;
  });
  const status = document.querySelector('[data-filter-count]');
  if (status) status.textContent = visible ? `显示 ${visible} 项` : '没有符合条件的项目，请放宽条件。';
}

controls.forEach((c) => c.addEventListener('input', () => apply(c.dataset.filter!)));
