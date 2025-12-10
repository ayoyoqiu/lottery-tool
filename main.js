// 默认名单
const defaultNames = [
  '北海马仕华','成都何雅莉','成都鲜娟','成都张燕','成都王群','佛山陈洁纯','福州谢莹','广州张芳','广州李颖','杭州孔晓贺','杭州杨毛艳','杭州龚新然','杭州梁美英','合肥丁月','合肥王柏森','合肥李晓周','淮安孙雪玉','济南钟金萍','济南石烁','昆明毛文琳','兰州张诗卓','柳州黄柳盼','绵阳赖文文','南京李玉洁','南京杨铁君','南宁王敏','南通李晶','宁波王佳','宁波潘仁义','青岛李文雯','厦门林诗彤','绍兴曲丽娟','沈阳韦诗怡','苏州张丽婷','太原张洁丽','太原王腾','天津刘璐','无锡余亮亮','武汉李慧','西安马凌雅','徐州徐子迪','徐州 冯珍','盐城杨磊','盐城徐良宏','宜昌易继莲','银川朱芮青','长沙张茜','郑州陈清清','郑州杨帅','珠海杨娟','江门黄楚君','北京孙蕊','北京李婉婷','北京张旭'
];

const STORAGE_KEY = '抽奖名单存储v1';
const RESULT_KEY = '抽奖结果存储v1';

let names = [];
let resultList = [];
let timer = null;
let running = false;

// 奖品轮次与图片
const prizeRounds = [
  {
    name: '奖品1 纯棉贝壳文化衫',
    count: 5,
    img: 'https://www.img520.com/fh57ic.jpg'
  },
  {
    name: '奖品2 法兰绒毛毯',
    count: 5,
    img: 'https://www.img520.com/WXocfm.png'
  },
  {
    name: '奖品3 闹海健身包',
    count: 5,
    img: 'https://www.img520.com/qMwsiE.png'
  }
];
let currentRound = 0;

// 记录每轮已中奖名单
let roundWinners = [[], [], []];

const nameDisplay = document.getElementById('nameDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const editBtn = document.getElementById('editBtn');
const resultListDiv = document.getElementById('resultList');
const editModal = document.getElementById('editModal');
const nameTextarea = document.getElementById('nameTextarea');
const saveNamesBtn = document.getElementById('saveNamesBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const exportBtn = document.getElementById('exportBtn');

function loadNames() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    names = saved.split('\n').map(s => s.trim()).filter(Boolean);
  } else {
    names = [...defaultNames];
  }
}

function saveNames() {
  localStorage.setItem(STORAGE_KEY, names.join('\n'));
}

function loadResults() {
  const saved = localStorage.getItem(RESULT_KEY);
  if (saved) {
    roundWinners = JSON.parse(saved);
  } else {
    roundWinners = [[], [], []];
  }
}

function saveResults() {
  localStorage.setItem(RESULT_KEY, JSON.stringify(roundWinners));
}

function updateResultList() {
  if (roundWinners[currentRound].length) {
    resultListDiv.innerHTML = roundWinners[currentRound].map((name, idx) => {
      if (idx === roundWinners[currentRound].length - 1) {
        return `<div class="result-item red">${name}</div>`;
      } else {
        return `<div class="result-item">${name}</div>`;
      }
    }).join('');
  } else {
    resultListDiv.innerHTML = '';
  }
}

function getAvailableNames() {
  // 当前轮次已中奖名单
  const allWinners = roundWinners.flat();
  return names.filter(n => !allWinners.includes(n));
}

function startRoll() {
  if (running) return;
  // 当前轮次已抽满不可再抽
  if (roundWinners[currentRound].length >= prizeRounds[currentRound].count) {
    alert('本轮奖品已抽满！');
    return;
  }
  const available = getAvailableNames();
  if (available.length === 0) {
    nameDisplay.textContent = '名单已抽完';
    return;
  }
  running = true;
  nameDisplay.classList.remove('paused');
  nameDisplay.style.color = '#fff';
  timer = setInterval(() => {
    const pool = getAvailableNames();
    if (pool.length === 0) {
      clearInterval(timer);
      nameDisplay.textContent = '名单已抽完';
      running = false;
      return;
    }
    const idx = Math.floor(Math.random() * pool.length);
    nameDisplay.textContent = pool[idx];
  }, 5);
}

function pauseRoll() {
  if (!running) return;
  clearInterval(timer);
  running = false;
  nameDisplay.classList.add('paused');
  nameDisplay.style.color = '#FF3030';
  const currentName = nameDisplay.textContent;
  const available = getAvailableNames();
  // 当前轮次未抽满且未重复才可加入
  if (available.includes(currentName) && roundWinners[currentRound].length < prizeRounds[currentRound].count) {
    roundWinners[currentRound].push(currentName);
    saveResults();
    updateResultList();
    renderPrizeRoundsBar();
  }
}

function openEditModal() {
  nameTextarea.value = names.join('\n');
  editModal.classList.add('show');
}

function closeEditModal() {
  editModal.classList.remove('show');
}

function saveEditedNames() {
  const newNames = nameTextarea.value.split('\n').map(s => s.trim()).filter(Boolean);
  if (newNames.length === 0) {
    alert('名单不能为空！');
    return;
  }
  names = newNames;
  saveNames();
  // 清空已抽结果
  roundWinners = [[], [], []];
  saveResults();
  updateResultList();
  closeEditModal();
  nameDisplay.textContent = '--';
  nameDisplay.classList.remove('paused');
}

function updatePrizeImage() {
  const area = document.getElementById('prizeImageArea');
  const prize = prizeRounds[currentRound];
  area.innerHTML = `
    <img src="${prize.img}" alt="${prize.name}" title="${prize.name}" />
    <div class="prize-desc">
      <div class="prize-level">${prize.name.split(' ')[0]}</div>
      <div class="prize-name">${prize.name.split(' ').slice(1).join(' ')}</div>
      <div class="prize-count">${prize.count}个</div>
    </div>
  `;
}

function nextRound() {
  if (currentRound < prizeRounds.length - 1) {
    currentRound++;
    resultList = [];
    saveResults();
    updateResultList();
    updatePrizeImage();
    nameDisplay.textContent = '--';
    nameDisplay.classList.remove('paused');
    nameDisplay.style.color = '#fff';
  }
}

function renderPrizeRoundsBar() {
  const bar = document.getElementById('prizeRoundsBar');
  bar.innerHTML = prizeRounds.map((prize, idx) =>
    `<button class="prize-round-btn${idx === currentRound ? ' active' : ''}" data-idx="${idx}" ${roundWinners[idx].length >= prize.count ? 'disabled' : ''}>
      <img class='prize-btn-img' src='${prize.img}' alt='${prize.name}' />
      <span class='prize-btn-title'>${prize.name.split(' ')[0]}</span>
      <span class='prize-btn-count'>${roundWinners[idx].length}/${prize.count}</span>
    </button>`
  ).join('');
  // 绑定点击事件
  bar.querySelectorAll('.prize-round-btn').forEach(btn => {
    btn.onclick = function() {
      const idx = parseInt(this.getAttribute('data-idx'));
      if (idx !== currentRound) {
        currentRound = idx;
        updateResultList();
        updatePrizeImage();
        renderPrizeRoundsBar();
        nameDisplay.textContent = '--';
        nameDisplay.classList.remove('paused');
        nameDisplay.style.color = '#fff';
      }
    };
  });
}

function exportWinners() {
  let csv = '\uFEFF奖项,姓名\n';
  prizeRounds.forEach((prize, idx) => {
    roundWinners[idx].forEach(name => {
      csv += `${prize.name},${name}\n`;
    });
  });
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '中奖名单.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 修改init函数，初始化奖品图片和轮次按钮
function init() {
  loadNames();
  loadResults();
  updateResultList();
  nameDisplay.textContent = '--';
  nameDisplay.classList.remove('paused');
  updatePrizeImage();
  renderPrizeRoundsBar();
}

startBtn.onclick = startRoll;
pauseBtn.onclick = pauseRoll;
editBtn.onclick = openEditModal;
closeModalBtn.onclick = closeEditModal;
saveNamesBtn.onclick = saveEditedNames;
exportBtn.onclick = exportWinners;

// 点击弹窗外关闭弹窗
editModal.onclick = function(e) {
  if (e.target === editModal) closeEditModal();
};

window.onload = init;

// 移除N键切换 