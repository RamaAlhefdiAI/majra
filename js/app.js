const rainInput = document.querySelector('#rain');
const availableInput = document.querySelector('#available');
const resultBox = document.querySelector('#result');

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getScoreParts(place, rain) {
  return {
    rain: rain * 0.8,
    wadi: place.wadi * 6,
    height: (2350 - place.height) / 10,
    people: place.people / 1000
  };
}

function getScore(place, rain) {
  const parts = getScoreParts(place, rain);
  return Math.round(parts.rain + parts.wadi + parts.height + parts.people);
}

function getTeams(score) {
  if (score >= 90) return 3;
  if (score >= 65) return 2;
  return 1;
}

function getColor(score) {
  if (score >= 90) return 'bar-red';
  if (score >= 65) return 'bar-yellow';
  return 'bar-green';
}

function makeItem(place, index, rain, assigned) {
  const score = getScore(place, rain);
  const parts = getScoreParts(place, rain);
  const teams = getTeams(score);

  const item = document.createElement('div');
  item.classList.add('item');

  const row = document.createElement('div');
  row.classList.add('row');
  const name = document.createElement('b');
  name.textContent = (index + 1) + '. ' + place.name;
  const scoreText = document.createElement('span');
  scoreText.textContent = 'الدرجة: ' + score;
  row.append(name, scoreText);

  const bar = document.createElement('div');
  bar.classList.add('bar');
  const fill = document.createElement('i');
  fill.classList.add(getColor(score));
  fill.style.width = Math.min(100, score) + '%';
  bar.appendChild(fill);

  const teamsText = document.createElement('p');
  const coverage = assigned >= teams ? 'مغطى بالفرق المتاحة ✅'
    : assigned > 0 ? 'مغطى جزئياً: ' + assigned + ' من ' + teams + ' فرق'
    : 'لسا ما وصلته فرق من المتاح';
  teamsText.textContent = 'فرق مقترحة: ' + teams + ' — مضخات: ' + teams +
    ' — السكان: ' + place.people.toLocaleString('ar-SA') + ' — ' + coverage;

  const why = document.createElement('p');
  why.classList.add('score-note');
  why.textContent = 'ليش هذي الدرجة؟ مطر ' + Math.round(parts.rain) +
    ' + وادي ' + Math.round(parts.wadi) +
    ' + انخفاض ' + Math.round(parts.height) +
    ' + سكان ' + Math.round(parts.people);

  item.append(row, bar, teamsText, why);
  return item;
}

function calculate(writeBack = true) {
  const rain = clamp(parseFloat(rainInput.value) || 0, 0, 120);
  const available = Math.max(0, parseInt(availableInput.value) || 0);
  if (writeBack) {
    rainInput.value = rain;
    availableInput.value = available;
  }

  const ranked = [...neighborhoods].sort((a, b) => getScore(b, rain) - getScore(a, rain));
  const needed = ranked.reduce((sum, place) => sum + getTeams(getScore(place, rain)), 0);
  const shortage = needed - available;

  const summary = document.createElement('p');
  summary.classList.add('tip');
  summary.textContent = shortage > 0
    ? 'نحتاج ' + needed + ' فريق، والمتاح ' + available + '، يعني عندنا عجز ' + shortage + ' فرق.'
    : 'نحتاج ' + needed + ' فريق، والمتاح ' + available + '، يعني الفرق تكفي.';

  const top = ranked[0];
  const topLine = document.createElement('p');
  topLine.classList.add('tip');
  topLine.textContent = 'أعلى أولوية الحين: ' + top.name +
    ' (درجة ' + getScore(top, rain) + '، سكانها ' +
    top.people.toLocaleString('ar-SA') + ').';

  resultBox.replaceChildren(summary, topLine);
  // وزّع الفرق المتاحة على الأعلى أولوية أولاً
  let left = available;
  ranked.forEach((place, index) => {
    const assigned = Math.min(left, getTeams(getScore(place, rain)));
    left -= assigned;
    resultBox.appendChild(makeItem(place, index, rain, assigned));
  });
}

rainInput.addEventListener('input', () => calculate(false));
availableInput.addEventListener('input', () => calculate(false));
rainInput.addEventListener('change', () => calculate());
availableInput.addEventListener('change', () => calculate());

calculate();
