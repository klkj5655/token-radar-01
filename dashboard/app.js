// Token Radar dashboard: renders window.RADAR (written by main.ts).
// No network, no fetch: every value on this page comes from the snapshot.
(function () {
  var D = window.RADAR;
  if (!D) { document.getElementById('board').innerHTML = '<p class="empty">No radar data. Run main.ts to generate data.js.</p>'; return; }
  var rows = D.rows || [];
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) {
    if (n == null || !isFinite(n)) return 'unknown';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + Math.round(n);
  };
  var age = function (d) { return d == null ? 'unknown' : d + 'd'; };
  var chg = function (c) {
    if (c == null) return 'unknown';
    var cls = c >= 0 ? 'up' : 'down';
    return '<span class="' + cls + '">' + (c >= 0 ? '+' : '') + c.toFixed(1) + '%</span>';
  };

  $('model-line').textContent =
    'Model ' + D.model_version + ': implied = TVL x ' + D.model.base_multiple +
    ' x growth (7d change clamped ' + D.model.growth_floor + '%..' + D.model.growth_cap + '%, weight ' + D.model.growth_weight + ')' +
    ' x maturity (age over ' + D.model.maturity_days + 'd) x reach (chains). Snapshot ' + D.as_of + ', floor ' + money(D.floor_usd) + '.';

  var cats = [], chains = [];
  rows.forEach(function (r) {
    if (r.category && cats.indexOf(r.category) < 0) cats.push(r.category);
    (r.chains || []).forEach(function (c) { if (chains.indexOf(c) < 0) chains.push(c); });
  });
  cats.sort(); chains.sort();
  cats.forEach(function (c) { $('cat').innerHTML += '<option>' + esc(c) + '</option>'; });
  chains.forEach(function (c) { $('chain').innerHTML += '<option>' + esc(c) + '</option>'; });

  function filtered() {
    var q = $('q').value.trim().toLowerCase();
    var cat = $('cat').value, chain = $('chain').value, sort = $('sort').value;
    var list = rows.filter(function (r) {
      return (!cat || r.category === cat) &&
        (!chain || (r.chains || []).indexOf(chain) >= 0) &&
        (!q || r.name.toLowerCase().indexOf(q) >= 0 || (r.category || '').toLowerCase().indexOf(q) >= 0 || r.slug.indexOf(q) >= 0);
    });
    var by = {
      rank: function (a, b) { return a.rank - b.rank; },
      tvl: function (a, b) { return b.tvl_usd - a.tvl_usd; },
      change: function (a, b) { return (b.change_7d == null ? -1e9 : b.change_7d) - (a.change_7d == null ? -1e9 : a.change_7d); },
      age: function (a, b) { return (b.age_days == null ? -1 : b.age_days) - (a.age_days == null ? -1 : a.age_days); },
      implied: function (a, b) { return b.implied_value_usd - a.implied_value_usd; }
    }[sort];
    return list.sort(by);
  }

  function renderBoard() {
    var list = filtered();
    $('stats').innerHTML =
      '<div class="stat"><b>' + list.length + '</b><span>protocols shown</span></div>' +
      '<div class="stat"><b>' + D.board_size + '</b><span>on the board (' + D.watchlist_size + ' watchlist + ' + D.early_size + ' early)</span></div>' +
      '<div class="stat"><b>' + money(D.floor_usd) + '</b><span>watchlist TVL floor</span></div>' +
      '<div class="stat"><b>' + D.as_of + '</b><span>snapshot date</span></div>';
    if (!list.length) { $('board').innerHTML = '<p class="empty">No protocols match these filters. Widen the search or clear a filter.</p>'; return; }
    var html = '<table><thead><tr><th>#</th><th>Protocol</th><th>Category</th><th>Chains</th><th class="num">TVL</th><th class="num">7d</th><th class="num">Implied value</th></tr></thead><tbody>';
    list.forEach(function (r) {
      html += '<tr data-slug="' + esc(r.slug) + '"><td>' + r.rank + '</td><td><b>' + esc(r.name) + '</b><br><span style="color:#6b7280;font-size:12px">' + esc(r.slug) + '</span></td>' +
        '<td>' + esc(r.category || 'unknown') + '</td><td>' + esc((r.chains || []).join(', ') || 'unknown') + '</td>' +
        '<td class="num">' + money(r.tvl_usd) + '</td><td class="num">' + chg(r.change_7d) + '</td>' +
        '<td class="num"><b>' + money(r.implied_value_usd) + '</b></td></tr>';
    });
    $('board').innerHTML = html + '</tbody></table>';
    document.querySelectorAll('#board tr[data-slug]').forEach(function (tr) {
      tr.addEventListener('click', function () { showDetail(tr.getAttribute('data-slug')); });
    });
  }

  function farmStepsFor(r) {
    // The farm plan is the board's own plan (board.json), so the detail
    // view and the board always agree. Fall back to a compact plan only
    // if a row somehow carries none.
    if (r.farm_steps && r.farm_steps.length) return r.farm_steps;
    var cap = r.tvl_usd >= 1e9 ? 150 : r.tvl_usd >= 1e8 ? 100 : 50;
    var hold = r.age_days == null ? 30 : r.age_days < 180 ? 60 : r.age_days < 365 ? 45 : 30;
    var chain = (r.chains && r.chains[0]) || 'its main chain';
    return [
      'Open a fresh wallet that holds only the funds you plan to farm, and write its recovery phrase on paper and store it offline. Cost: under $3 of gas for the first transaction. Time: 5 minutes.',
      'Deposit $' + cap + ' of USDC into ' + r.name + ' on ' + chain + ' and leave the deposit in place. Cost: $' + cap + ' of capital and about $4 of gas. Time: 15 minutes to set up.',
      'Do one qualifying action every week — a deposit, a borrow, a swap or a vote inside the protocol. Cost: about $2 of gas a week. Time: 10 minutes a week.',
      'Keep the position open for at least ' + hold + ' days so it is counted in more than one snapshot. Cost: the $' + cap + ' stays in the position. Time: ' + hold + ' days.',
      'Before withdrawing, open the protocol\u2019s own rewards or points page and claim only through the link that page itself publishes. Cost: no fee to check, and never pay anyone to claim. Time: 10 minutes.',
      'Log the wallet, the dates and every transaction in a farm log, so you can repeat the position or unwind it later. Cost: nothing but the log. Time: 5 minutes.'
    ];
  }

  function showDetail(slug) {
    var r = null;
    rows.forEach(function (x) { if (x.slug === slug) r = x; });
    if (!r) return;
    var sig = (r.signals || []).map(function (s) {
      return '<div class="sig ' + s.state + '"><b>' + esc(s.label) + '</b><span>' + esc(s.value) + '</span></div>';
    }).join('');
    $('detail').hidden = false;
    $('detail').innerHTML =
      '<div class="detail"><h2>#' + r.rank + ' ' + esc(r.name) + ' <span class="badge">pre-token</span></h2>' +
      '<p class="sub">' + esc(r.category || 'unknown') + ' · ' + esc((r.chains || []).join(', ') || 'unknown') + ' · TVL ' + money(r.tvl_usd) + ' · 7d ' + (r.change_7d == null ? 'unknown' : (r.change_7d >= 0 ? '+' : '') + r.change_7d.toFixed(1) + '%') + ' · tracked ' + age(r.age_days) + ' · implied value <b>' + money(r.implied_value_usd) + '</b></p>' +
      '<h2 class="sec">60-second signal panel</h2><div class="signals">' + sig + '</div>' +
      '<div class="verdict"><b>Verdict:</b> ' + esc(r.verdict || '') + '</div>' +
      '<p class="formula">Model: implied = TVL x ' + D.model.base_multiple + ' x growth multiplier ' + r.growth_multiplier + ' x maturity multiplier ' + r.maturity_multiplier + ' x reach multiplier ' + r.reach_multiplier + '. ' +
      'Growth uses the 7-day TVL change clamped to ' + D.model.growth_floor + '%..' + D.model.growth_cap + '%; maturity grows with days tracked; reach grows with chains used.</p>' +
      '<h2 class="sec">Farm plan</h2><ol class="steps">' + farmStepsFor(r).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<p><button type="button" id="close-detail">Close detail</button></p></div>';
    $('close-detail').addEventListener('click', function () { $('detail').hidden = true; $('detail').innerHTML = ''; });
    $('detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderLive() {
    var live = D.live || [];
    var html = '<h2 class="sec">Live tokens — already trading, shown at market value</h2><p style="color:#6b7280;font-size:13px">These protocols already have a token. They are not ranked on the board; their market cap is the market\u2019s own value, not this model\u2019s.</p><div class="live-grid">';
    live.forEach(function (p) {
      html += '<div class="live-card"><b>' + esc(p.name) + '</b><p>' + esc(p.category || 'unknown') + ' · ' + esc((p.chains || []).join(', ')) + '<br>Market cap ' + money(p.mcap_usd) + ' · TVL ' + money(p.tvl_usd) + ' · 7d ' + (p.change_7d == null ? 'unknown' : (p.change_7d >= 0 ? '+' : '') + p.change_7d.toFixed(1) + '%') + '</p></div>';
    });
    $('live').innerHTML = html + '</div>';
  }

  $('live-btn').addEventListener('click', function () {
    var live = $('live');
    live.hidden = !live.hidden;
    $('live-btn').classList.toggle('on', !live.hidden);
    if (!live.hidden) live.scrollIntoView({ behavior: 'smooth' });
  });
  ['q', 'cat', 'chain', 'sort'].forEach(function (id) { $(id).addEventListener('input', renderBoard); });
  renderLive();
  renderBoard();
})();
