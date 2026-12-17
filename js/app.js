// حساب درجة أولوية كل حي
function score(n, rain) {
  let s = 0;
  s += rain * 0.8;              // كمية المطر
  s += n.wadi * 6;              // القرب من الوادي
  s += (2350 - n.height) / 10;  // الأحياء المنخفضة أخطر
  s += n.people / 1000;         // كثافة السكان
  return Math.round(s);
}

function calculate() {
  const rain = parseFloat(document.getElementById('rain').value) || 0;
  const ranked = neighborhoods
    .map(n => ({ ...n, score: score(n, rain) }))
    .sort((a, b) => b.score - a.score);

  document.getElementById('result').innerHTML = ranked.map((n, i) => {
    const color = n.score >= 90 ? '#e05252' : n.score >= 65 ? '#f0b429' : '#27ae60';
    const teams = n.score >= 90 ? 3 : n.score >= 65 ? 2 : 1;
    return `
    <div class="item">
      <div class="row"><b>${i + 1}. ${n.name}</b><span>الدرجة: ${n.score}</span></div>
      <div class="bar"><i style="width:${Math.min(100, n.score)}%;background:${color}"></i></div>
      <p style="margin:6px 0;color:#555">فرق مقترحة: ${teams} — مضخات: ${teams} — السكان: ${n.people.toLocaleString('ar-SA')}</p>
    </div>`;
  }).join('');
}

calculate();
