// حساب درجة أولوية كل حي، مع تفصيل كل عامل
function scoreParts(n, rain) {
  return {
    rain: rain * 0.8,              // كمية المطر
    wadi: n.wadi * 6,              // القرب من الوادي
    height: (2350 - n.height) / 10, // الأحياء المنخفضة أخطر
    people: n.people / 1000        // كثافة السكان
  };
}

function score(n, rain) {
  const parts = scoreParts(n, rain);
  return Math.round(parts.rain + parts.wadi + parts.height + parts.people);
}

function calculate() {
  // المطر ما يطلع عن 0 إلى 120 مم، حتى لو انكتب رقم أكبر في الخانة
  let rain = parseFloat(document.getElementById('rain').value) || 0;
  rain = Math.max(0, Math.min(120, rain));
  document.getElementById('rain').value = rain;

  let available = parseInt(document.getElementById('available').value) || 0;
  available = Math.max(0, available);
  document.getElementById('available').value = available;

  const ranked = neighborhoods
    .map(n => ({ ...n, score: score(n, rain), parts: scoreParts(n, rain) }))
    .sort((a, b) => b.score - a.score)
    .map(n => ({ ...n, teams: n.score >= 90 ? 3 : n.score >= 65 ? 2 : 1 }));

  const needed = ranked.reduce((sum, n) => sum + n.teams, 0);
  const shortage = needed - available;
  const summary = shortage > 0
    ? 'نحتاج ' + needed + ' فريق، والمتاح ' + available + '، يعني عندنا عجز ' + shortage + ' فرق.'
    : 'نحتاج ' + needed + ' فريق، والمتاح ' + available + '، يعني الفرق تكفي.';

  document.getElementById('result').innerHTML =
    '<p class="tip">' + summary + '</p>' +
    ranked.map((n, i) => {
      const color = n.score >= 90 ? '#e05252' : n.score >= 65 ? '#f0b429' : '#27ae60';
      return `
    <div class="item">
      <div class="row"><b>${i + 1}. ${n.name}</b><span>الدرجة: ${n.score}</span></div>
      <div class="bar"><i style="width:${Math.min(100, n.score)}%;background:${color}"></i></div>
      <p style="margin:6px 0;color:#555">فرق مقترحة: ${n.teams} — مضخات: ${n.teams} — السكان: ${n.people.toLocaleString('ar-SA')}</p>
      <p style="margin:6px 0;color:#888;font-size:13px">ليش هذي الدرجة؟ مطر ${Math.round(n.parts.rain)} + وادي ${Math.round(n.parts.wadi)} + انخفاض ${Math.round(n.parts.height)} + سكان ${Math.round(n.parts.people)}</p>
    </div>`;
    }).join('');
}

calculate();
