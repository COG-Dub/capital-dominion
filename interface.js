const departments = {
  Overview: '🏠', Career: '💼', Company: '🏭', Exchange: '📊',
  Investments: '📈', Property: '🏘️', World: '🌍', Government: '🏛️', News: '📰', Profile: '👤'
};
const activityTiles = [
  ['Company', '🏭', 'Businesses', 'Manage companies'],
  ['Exchange', '📊', 'Exchange', 'Trade commodities'],
  ['Career', '💼', 'Career', 'Jobs and experience'],
  ['Property', '🏘️', 'Real estate', 'Buy, build and rent'],
  ['Investments', '🏦', 'Investments', 'Manage fund shares'],
  ['World', '🌍', 'World', 'International affairs'],
  ['News', '📰', 'National news', 'Latest developments'],
  ['Government', '🏛️', 'Government', 'Executive authority']
];
const commodityIcons = { Wheat: '🌾', Timber: '🪵', Iron: '⛏️', Steel: '🔩', Concrete: '🧱', Food: '🍞' };
const countries = {
  aldoria: ['Aldoria', 'Provisional government', 'Agriculture, timber, iron'],
  nordvik: ['Nordvik', 'Constitutional monarchy', 'Natural gas, timber, fish'],
  valeria: ['Valeria', 'Federal democracy', 'Gold, copper, tropical agriculture'],
  vostran: ['Vostran', 'Socialist one-party state', 'Oil, coal, steel'],
  meridia: ['Meridia', 'Parliamentary republic', 'Technology, pharmaceuticals, manufacturing'],
  khaldan: ['Khaldan', 'Absolute monarchy', 'Petroleum, rare minerals'],
  ostara: ['Ostara', 'Federal republic', 'Uranium, lithium, agriculture']
};
const alerts = [];
let unread = 0;
let noticeTimer;

function syncNotifications() {
  $('unread').hidden = !unread;
  $('unread').textContent = unread;
  $('notification-items').innerHTML = alerts.map(({ message, day, warning }) =>
    `<p class="${warning ? 'warn' : ''}">${esc(message)}<small>Day ${day}</small></p>`
  ).join('') || '<p>No notifications yet.</p>';
}

function notify(message, warning = false) {
  alerts.unshift({ message, day: s.day, warning });
  alerts.length = Math.min(alerts.length, 12);
  if (!$('notifications').open) unread++;
  syncNotifications();
  $('notice').textContent = message;
  $('notice').classList.toggle('warn', warning);
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('notice').textContent = ''; }, 4500);
}

function clearNotifications() {
  alerts.length = 0;
  unread = 0;
  $('notice').textContent = '';
  syncNotifications();
}

$('notifications').addEventListener('toggle', () => {
  if ($('notifications').open) {
    unread = 0;
    syncNotifications();
  }
});

function updateTimers(now = Date.now()) {
  $('clock').innerHTML = `<strong>Day ${s.day}</strong><small>${Math.max(0, Math.ceil((s.nextDay - now) / 1000))}s to next day</small>`;
  document.querySelectorAll('[data-end]').forEach(element => {
    element.textContent = Math.max(0, Math.ceil((Number(element.dataset.end) - now) / 1000)) + 's';
  });
  document.querySelectorAll('progress[data-finish]').forEach(progress => {
    progress.value = Math.max(0, progress.max - (Number(progress.dataset.finish) - now) / 1000);
    const status = progress.parentElement.querySelector('[data-percent]');
    if (status) status.textContent = Math.floor(progress.value / progress.max * 100) + '% complete';
  });
}

function empty(icon, message) {
  return `<p class="empty"><span aria-hidden="true">${icon}</span>${message}</p>`;
}

function overview() {
  const holdings = s.shares * s.sharePrice;
  const inventory = Object.entries(s.inv).filter(([, count]) => count > 0);
  const stockValue = inventory.reduce((sum, [good, count]) => sum + count * (s.market[good]?.price ?? 0), 0);
  const propertyValue = s.properties.reduce((sum, property) => sum + property.value, 0);
  const facilities = s.buildings.reduce((sum, building) => sum + (recipes[building]?.price ?? 0), 0);
  const netWorth = s.cash + holdings + stockValue + propertyValue + facilities + s.land * 5000;
  const monthlyRentalIncome = s.properties.filter(property => property.rented)
    .reduce((sum, property) => sum + property.rent - Math.round(property.rent * .15), 0);
  const dailyIncome = (s.job ? s.wage : 0) + monthlyRentalIncome / 30 + s.shares * 2 / 7;
  const production = s.orders.filter(order => order.type === 'production');
  const activity = (s.activity ?? []).slice(0, 6).map(({ description, amount, day }) =>
    line(`<small>Day ${day}</small> ${esc(description)}`,
      `<span class="${amount < 0 ? 'loss' : 'gain'}">${amount < 0 ? '−' : '+'}${money(Math.abs(amount))}</span>`));
  const metric = (label, value, negative) =>
    `<section class="metric"><h2>${label}</h2><div class="big ${negative ? 'loss' : ''}">${value}</div></section>`;
  return `<div class="metrics">
    ${metric('💵 Available cash', money(s.cash), s.cash < 0)}
    ${metric('📈 Net worth', money(netWorth), netWorth < 0)}
  </div>
  <section class="activities" aria-labelledby="activities-heading">
    <h2 id="activities-heading">Your activities</h2>
    <div class="activity-grid">${activityTiles.map(([target, icon, label, description]) =>
      `<button class="activity-tile" onclick="go('${target}')">
        <span class="activity-icon" aria-hidden="true">${icon}</span>
        <strong>${label}</strong><small>${description}</small>
      </button>`).join('')}</div>
  </section>
  <section class="overview-production" aria-labelledby="production-heading">
    <h2 id="production-heading">⚙️ Active production</h2>
    ${production.map(productionSummary).join('') || empty('⚙️', 'No production in progress.')}
  </section>
  <details class="estimate-help"><summary>How estimates are calculated</summary>
    <p>Net worth uses current warehouse and fund quotes, plus cash and listed asset values.
    Daily income averages wages, rental income after tax and fund dividends over their payment intervals.</p>
  </details>
  <div class="grid dashboard">
    ${panel('📋 Portfolio', line('Owned companies', s.company ? 1 : 0) + line('Owned properties', s.properties.length) +
      line('Vacant land parcels', s.land) + line('Industrial buildings', s.buildings.length) +
      line('Fund holdings', s.shares + ' shares · ' + money(holdings)))}
    ${panel('📅 Upcoming expenses', line('Government apartment rent', money(s.rent)) +
      line('Next rent payment', 'Day ' + ((Math.floor(s.day / 30) + 1) * 30)) + line('Daily income estimate', money(dailyIncome)) + line('Employment', esc(s.job || 'Unemployed')))}
    ${panel('📦 Warehouse', inventory.map(([good, count]) => line((commodityIcons[good] || '📦') + ' ' + esc(good), count)).join('') ||
      empty('📦', 'Your warehouse is empty.'))}
    ${panel('💵 Recent financial activity', activity.join('') || empty('💵', 'New transactions will appear here.'))}
    ${panel('📰 National news', s.news.slice(0, 6).map(article => `<p>${esc(article)}</p>`).join(''))}
  </div>
  <details class="save-options"><summary>Local save options</summary><p>${btn('Reset demo', 'reset()')}</p></details>`;
}

function productionSummary(order) {
  const building = s.buildings[order.i];
  const recipe = recipes[building];
  const title = recipe ? building + ' #' + (order.i + 1) : order.out;
  return `<div class="production-row">
    <span class="activity-icon" aria-hidden="true">${commodityIcons[order.out] || '⚙️'}</span>
    <div>
      <strong>${esc(title)}</strong>
      <small>Producing ${order.qty} ${esc(order.out)}</small>
      ${recipe ? `<progress aria-label="${esc(title)} progress" max="${recipe.time}" data-finish="${order.end}"></progress>` : ''}
      <small class="production-status"><span data-percent></span>${countdown(order)}</small>
    </div>
  </div>`;
}

function countdown(order) {
  return `<span data-end="${order.end}"></span>`;
}

function recipeDetails(recipe) {
  return line('Output', `${recipe.qty} ${commodityIcons[recipe.out]} ${recipe.out}`) +
    line('Operating cost', money(recipe.cost)) + line('Batch duration', recipe.time + 's') +
    line('Materials', recipe.input ? recipe.need + ' ' + recipe.input : 'None');
}

function companyView() {
  const facilities = s.buildings.map((building, index) => {
    const recipe = recipes[building];
    const order = s.orders.find(entry => entry.type === 'production' && entry.i === index);
    const onHand = s.inv[recipe.input] || 0;
    const shortfall = recipe.input ? Math.max(0, recipe.need - onHand) : 0;
    const status = order ? `<div class="line"><strong>In production</strong>${countdown(order)}</div>
      <progress aria-label="${building} ${index + 1} production progress" max="${recipe.time}" data-finish="${order.end}"></progress>` :
      `<p class="${shortfall || s.cash < recipe.cost ? 'warn' : 'muted'}">${shortfall ? 'Missing ' + shortfall + ' ' + recipe.input :
        s.cash < recipe.cost ? 'Insufficient cash for operating cost' : 'Ready to produce'}</p>${btn('Start production', `produce(${index})`)}`;
    return panel(`${commodityIcons[recipe.out]} ${building} #${index + 1}`, recipeDetails(recipe) + status);
  }).join('');
  return (s.company ? `<h2>${esc(s.company)}</h2>${facilities ? '<div class="grid">' + facilities + '</div>' :
    empty('🏭', 'Acquire a building to begin producing goods.')}` :
    panel('Register a company', '<label for="company">Company name</label><input id="company" placeholder="Company name"> ' +
      btn('Register ($500)', 'register()'))) +
    `<h2>Acquire buildings</h2><div class="grid">${Object.entries(recipes).map(([building, recipe]) =>
      panel(commodityIcons[recipe.out] + ' ' + building, recipeDetails(recipe) +
      btn('Acquire ' + money(recipe.price), `build('${building}')`))).join('')}</div>`;
}

function exchangeView() {
  return `<p class="market-caption">Simulated exchange · ${s.tax}% transaction tax on sales</p>
    <div class="grid exchange">${Object.entries(s.market).map(([good, market]) =>
      panel(commodityIcons[good] + ' ' + good, line('Unit price', money(market.price)) +
        line('Available supply', market.stock) + line('In your warehouse', s.inv[good] || 0) +
        `<label for="q${good}">Quantity</label><input id="q${good}" type="number" min="1" step="1" value="10" inputmode="numeric">
        <div id="quote${good}" class="quote"></div>
        <div class="actions">${btn('Buy', `trade('${good}',true)`)} ${btn('Sell', `trade('${good}',false)`)}</div>`
      )).join('')}</div>`;
}

function updateQuote(good) {
  const total = Math.round(qty('q' + good) * s.market[good].price * 100) / 100;
  const tax = total * s.tax / 100;
  $('quote' + good).innerHTML = line('Buy total', money(total)) +
    line('Sale tax', money(tax)) + line('Sale proceeds', money(total - tax));
}

function mount(html) {
  const active = document.activeElement;
  const inputValues = [...$('screen').querySelectorAll('input[id]')].map(input => [input.id, input.value]);
  $('screen').innerHTML = html;
  for (const [id, value] of inputValues) {
    const input = $(id);
    if (input) input.value = value;
  }
  if (active?.id && $('screen').contains($(active.id))) $(active.id).focus({ preventScroll: true });
  if (tab === 'Exchange' && s.name) {
    for (const good of Object.keys(s.market)) {
      updateQuote(good);
      $('q' + good).addEventListener('input', () => updateQuote(good));
    }
  }
  updateTimers();
}

function renderNavigation() {
  const links = Object.entries(departments).map(([name, icon]) =>
    `<button class="${tab === name ? 'active' : ''}" ${tab === name ? 'aria-current="page"' : ''} onclick="go('${name}')">
      <span aria-hidden="true">${icon}</span>${name}</button>`);
  $('nav').innerHTML = s.name ? links.join('') : '';
  const mobile = $('mobile-nav');
  mobile.hidden = !s.name;
  const shortcuts = [['Overview', '🏠', 'Home'], ['Company', '🏭', 'Company'],
    ['Exchange', '📈', 'Market'], ['Profile', '👤', 'Profile']];
  mobile.innerHTML = s.name ? shortcuts.map(([target, icon, label]) =>
    `<button ${tab === target ? 'class="active" aria-current="page"' : ''} onclick="go('${target}')">
      <span aria-hidden="true">${icon}</span>${label}</button>`).join('') : '';

}

function render() {
  if ($('nav').dataset.page !== (s.name ? tab : '')) {
    renderNavigation();
    $('nav').dataset.page = s.name ? tab : '';
  }
  $('country').textContent = 'Republic of ' + (countries[s.countryId] ?? countries[homeCountry])[0] + ' · Founding Era';
  $('app').dataset.view = s.name ? tab : 'Registration';
  $('citizen').textContent = s.name || 'Founding Era · v0.2';
  $('balance').innerHTML = s.name ? `<small>Available cash</small><strong class="${s.cash < 0 ? 'loss' : 'gain'}">${money(s.cash)}</strong>` : '';
  if (!s.name) {
    mount(`<section class="panel welcome"><span aria-hidden="true">🏛️</span>
      <h1>Become a founding citizen</h1><p>Start with ${money(s.cash)} and a government rental apartment.
      Choose to work, invest or build a company in Aldoria.</p>
      <form onsubmit="event.preventDefault();start()"><label for="name">Character name</label>
        <input id="name" maxlength="40" autocomplete="nickname" required placeholder="Your name">
        <button>Register citizenship</button></form>
      <p>Single-player prototype · One minute equals one game day.</p></section>`);
    return;
  }
  let h = `<h1 id="page-title" tabindex="-1"><span aria-hidden="true">${departments[tab]}</span> ${tab}</h1>`;
  if (tab === 'Overview') h = '<h1 class="visually-hidden" id="page-title" tabindex="-1">Overview</h1>' + overview();
  if (tab === 'News') h += panel('National news', s.news.map(article => `<p>${esc(article)}</p>`).join(''));
  if (tab === 'Profile') {
    h += panel(esc(s.name), line('Country', esc((countries[s.countryId] ?? countries[homeCountry])[0])) +
      line('Employment', esc(s.job || 'Unemployed')) + line('Career experience', s.xp) +
      line('Housing', 'Government apartment') + line('Monthly rent', money(s.rent)) +
      btn('Employment office', "go('Career')"));
  }

  if(tab==='Career')h+=panel('Employment office','<p>NPC employers pay daily. Work while running a business.</p>'+['Security officer','Factory technician','Accountant'].map(j=>line(j,btn(s.job===j?'Employed':'Apply',`job('${j}')`))).join('')+line('Daily wage',money(s.wage))+btn('Resign',"job('')"));
  if(tab==='Company') h+=companyView();

  if(tab==='Exchange') h+=exchangeView();

  if(tab==='Investments')h+=panel('National infrastructure fund',line('Share price',money(s.sharePrice))+line('Owned shares',s.shares)+line('Dividend per share / 7 days','$2')+'<p>Prototype NPC-backed fund.</p><label for="shares">Share quantity</label><input id="shares" type="number" min="1" value="1"> '+btn('Buy','invest(true)')+' '+btn('Sell','invest(false)'));
  if(tab==='Property')h+=panel('Development',line('Vacant parcels',s.land)+btn('Buy land $5,000','land()')+' '+btn('Hire builder $14,000','house()')+' '+btn('Buy state apartment $12,000','apartment()')+s.orders.filter(o=>o.type==='house').map(o=>line('House under construction',`<span data-end="${o.end}"></span>`)).join(''))+panel('Portfolio',s.properties.map((p,i)=>line(esc(p.name)+' · '+money(p.rent)+'/month',btn(p.rented?'End lease':'Rent',`property(${i},'rent')`)+' '+btn('Sell '+money(p.value),`property(${i},'sell')`))).join('')||'<p>No properties yet.</p>');
  if (tab === 'World') {
    h += panel('International directory', Object.entries(countries).map(([id, [name, government, resources]]) =>
      line(`<strong>${name}</strong><br><small>${government} · ${resources}</small>`,
        id === homeCountry ? 'Playable' : 'World directory')).join('') +
      '<p>Foreign countries are lore placeholders in this build.</p>');
  }
  if(tab==='Government')h+=panel('Office of the Founding Dictator',line('Treasury',money(s.treasury))+line('State apartments',s.apartments)+line('Administration',s.gov?'Provisional':'Transitioned')+(s.gov?`<label for="tax">Transaction tax (%)</label><input id="tax" type="number" min="0" max="50" value="${s.tax}"><label for="wage">Daily employment wage</label><input id="wage" type="number" min="0" max="500" value="${s.wage}"> <p>${btn('Publish decree','policy()')} ${btn('Trigger drought','triggerDrought()')} ${btn('Relinquish authority','transition()')}</p>`:'<p>Executive authority relinquished. Elections are not implemented yet.</p>')+'<p class="warn">Demo administrator access is local and not secure.</p>');mount(h);
}
syncNotifications();
render();
tick();
setInterval(tick, 1000);
