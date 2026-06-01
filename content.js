// 1. パネルのHTML（Tipsを大量に追加）
const panelHTML = `
  <div id="gso-wrapper">
    <div id="gso-panel">
      <h3>⚙️ 改造設定</h3>
      
      <div class="gso-switch-box"><label><input type="checkbox" id="gso-ai"> 🤖 AIを【完全に】消す</label></div>
      <div class="gso-switch-box"><label><input type="checkbox" id="gso-paa"> ❓ 関連する質問を消す</label></div>
      <div class="gso-switch-box"><label><input type="checkbox" id="gso-ads"> 💰 広告を消す</label></div>

      <button class="gso-btn gso-reload-btn" id="btn-reload">🔄 設定を反映（再検索）</button>

      <div class="gso-tips-area">
        <b>💡 お助けTips (クリックで反映)</b>
        <button class="gso-btn gso-tip-btn" data-text=' -Amazon -楽天'>➖ 通販サイトを除外 (-Amazon)</button>
        <button class="gso-btn gso-tip-btn" data-text=' ""'>📌 完全一致 (""の間に文字)</button>
        <button class="gso-btn gso-tip-btn" data-text=' site:'>🏠 特定のサイト内検索 (site:)</button>
        <button class="gso-btn gso-tip-btn" data-text=' filetype:pdf'>📑 PDFファイルを探す</button>
        <button class="gso-btn gso-tip-btn" data-text=' before:2023'>📅 2023年より古い記事を探す</button>
        <button class="gso-btn gso-tip-btn" data-text=' after:2023'>🆕 2023年より新しい記事を探す</button>
      </div>
    </div>
    <div id="gso-toggle" title="設定を開く/閉じる">⚙️</div>
  </div>
`;

document.body.insertAdjacentHTML('beforeend', panelHTML);

// 2. パネルの開閉
const toggleBtn = document.getElementById('gso-toggle');
const panel = document.getElementById('gso-panel');
toggleBtn.addEventListener('click', () => { panel.classList.toggle('open'); });

// 3. 各種スイッチとボタンの取得
const aiSwitch = document.getElementById('gso-ai');
const paaSwitch = document.getElementById('gso-paa');
const adsSwitch = document.getElementById('gso-ads');
const reloadBtn = document.getElementById('btn-reload');

// 4. 安全な「関連する質問」削除機能
function forceRemovePAA() {
  if (!paaSwitch.checked) return;
  const tags = document.querySelectorAll('span, h2, div');
  tags.forEach(tag => {
    const text = tag.textContent.trim();
    if (text === '他の人はこちらも質問' || text === '関連する質問') {
      let container = tag.closest('.MjjYud, .hlcw0c');
      if (container && container !== document.body && container !== document.documentElement) {
        container.style.display = 'none';
      }
    }
  });
}

// 5. 設定を保存して反映する機能
function saveAndApplySettings() {
  const settings = { ai: aiSwitch.checked, paa: paaSwitch.checked, ads: adsSwitch.checked };
  chrome.storage.local.set(settings);
  document.body.classList.toggle('gso-hide-ads', settings.ads);
  forceRemovePAA();
}

aiSwitch.addEventListener('change', saveAndApplySettings);
paaSwitch.addEventListener('change', saveAndApplySettings);
adsSwitch.addEventListener('change', saveAndApplySettings);

// 6. ★最強のAI回避機能（更新ボタンを押した時の動き）
reloadBtn.addEventListener('click', () => {
  const currentUrl = new URL(window.location.href);
  
  if (aiSwitch.checked) {
    // URLにAI消滅のおまじない（udm=14）を強制的に追加する
    currentUrl.searchParams.set('udm', '14');
  } else {
    // チェックが外れていたらおまじないを解除する
    currentUrl.searchParams.delete('udm');
  }
  
  // おまじないを付けたURLで再読み込み
  window.location.href = currentUrl.toString();
});

// 7. 保存されていた設定を読み込む
chrome.storage.local.get(['ai', 'paa', 'ads'], (result) => {
  aiSwitch.checked = result.ai || false;
  paaSwitch.checked = result.paa || false;
  adsSwitch.checked = result.ads || false;
  saveAndApplySettings();
});

// フリーズ防止のため1秒に1回見張る
setInterval(() => { if (paaSwitch.checked) forceRemovePAA(); }, 1000);

// 8. ★Tipsをクリックした時の動き
document.querySelectorAll('.gso-tip-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const text = e.target.getAttribute('data-text');
    let searchBox = document.querySelector('textarea[name="q"]') || document.querySelector('input[name="q"]');
    if (searchBox) { 
      // 検索窓に文字をくっつける
      searchBox.value += text; 
      // すぐに文字を打てるようにカーソルを合わせる
      searchBox.focus(); 
    }
  });
});