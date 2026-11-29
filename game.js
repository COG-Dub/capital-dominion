const $=id=>document.getElementById(id), money=n=>'$'+Number(n).toLocaleString('en-US',{maximumFractionDigits:2}), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const goods={Wheat:4,Timber:12,Iron:8,Steel:24,Concrete:15,Food:9};const recipes={Farm:{out:'Wheat',qty:100,cost:120,price:8000,time:20},Sawmill:{out:'Timber',qty:60,cost:240,price:10000,time:30},Mine:{out:'Iron',qty:100,cost:300,price:12000,time:30},Mill:{out:'Steel',qty:40,cost:180,price:15000,time:40,input:'Iron',need:80},Bakery:{out:'Food',qty:80,cost:100,price:6000,time:25,input:'Wheat',need:60}};
const homeCountry = 'aldoria';
function fresh(){return {countryId:homeCountry,name:'',cash:25000,day:1,treasury:2500000,tax:15,wage:100,rent:600,job:'',xp:0,company:'',buildings:[],inv:{},market:Object.fromEntries(Object.keys(goods).map(g=>[g,{price:goods[g],stock:1000}])),properties:[],land:0,news:['The provisional government opens the national exchange.'],last:Date.now(),nextDay:Date.now()+60000,orders:[],gov:true,apartments:100,shares:0,sharePrice:100,foreign:0}}let s;
try {
  const saved = JSON.parse(localStorage.getItem('aldoria-v1'));
  s = saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...fresh(), ...saved } : fresh();
} catch { s = fresh(); }let tab='Overview';function save() {
  try {
    localStorage.setItem('aldoria-v1', JSON.stringify(s));
  } catch {
    notify('Local storage is unavailable. Progress is only saved in this session.', true);
  }
}
function note(t){
  const warning = /^(Insufficient|Enter|Not enough|Missing|Register a company first|Buy land first|Building busy)/.test(t);
  notify(t, warning);
  save();
  render();
}
function spend(n, description){if(!Number.isFinite(n)||n<0||s.cash<n){note('Insufficient funds.');return false}changeCash(-n, description);return true}
function log(t){s.news.unshift('Day '+s.day+': '+t);s.news=s.news.slice(0,40)}
function qty(id) {
  const value = Math.floor(Number($(id)?.value));
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}
function panel(t,b){return `<section class="panel"><h3>${t}</h3>${b}</section>`}
function line(a,b){return `<div class="line"><span>${a}</span><strong>${b}</strong></div>`}
function btn(t,a){return `<button onclick="${a}">${t}</button>`}
function tick(){let now=Date.now(),changed=false;while(now>=s.nextDay){s.day++;s.nextDay+=60000;let pay=s.job?s.wage:0;changeCash(pay, 'Employment wages');s.xp+=s.job?5:0;if(s.day%30===0){let rent=s.rent;changeCash(-rent, 'Apartment rent');s.treasury+=rent;for(let p of s.properties)if(p.rented){changeCash(p.rent-Math.round(p.rent*.15), 'Rental income after tax')}}if(s.day%7===0&&s.shares){changeCash(s.shares*2, 'Fund dividends')}for(let g in s.market){let m=s.market[g];m.stock=Math.max(0,m.stock- Math.floor(Math.random()*15));m.stock+=10;m.price=Math.max(1,Math.round((m.price+(goods[g]-m.price)*.05+(Math.random()-.5)*.5)*100)/100)}changed=true;if(s.day%1000===0&&now-s.nextDay>60000000){s.nextDay=now+60000;break}}for(let o of s.orders.filter(o=>o.end<=now)){if(o.type==='production'){s.inv[o.out]=(s.inv[o.out]||0)+o.qty;log(o.qty+' '+o.out+' produced.');notify(o.qty+' '+o.out+' produced.')}else{s.properties.push({name:'New house',value:22000,rent:900,rented:false});log('House construction completed.');notify('House construction completed.')}changed=true}s.orders=s.orders.filter(o=>o.end>now);if(changed){save();render()}updateTimers(now);}

function start(){let n=$('name').value.trim();if(!n)return note('Enter a character name.');s.name=n;note('Citizenship granted. Your apartment is ready.')}
function trade(g,buy){let n=qty('q'+g),m=s.market[g];if(!n)return note('Enter a positive quantity.');let total=Math.round(n*m.price*100)/100;if(buy){if(n>m.stock)return note('Not enough exchange inventory.');if(!spend(total, 'Bought '+n+' '+g))return;m.stock-=n;s.inv[g]=(s.inv[g]||0)+n}else{if(n>(s.inv[g]||0))return note('Not enough inventory.');s.inv[g]-=n;m.stock+=n;changeCash(total*(1-s.tax/100), 'Sold '+n+' '+g);s.treasury+=total*s.tax/100}m.price=Math.max(1,Math.round(m.price*(1+(buy?1:-1)*Math.min(.15,n/10000))*100)/100);note((buy?'Bought ':'Sold ')+n+' '+g)}
function register(){let n=$('company').value.trim();if(!n)return note('Enter a company name.');if(spend(500, 'Company registration')){s.company=n;note('Company registered.')}}
function build(k){if(!s.company)return note('Register a company first.');if(spend(recipes[k].price, k+' acquisition')){s.buildings.push(k);note(k+' acquired.')}}
function produce(i){let r=recipes[s.buildings[i]];if(s.orders.some(o=>o.i===i&&o.type==='production'))return note('Building busy.');if(r.input&&(s.inv[r.input]||0)<r.need)return note('Missing '+r.input);if(!spend(r.cost, 'Production operating cost'))return;if(r.input)s.inv[r.input]-=r.need;s.orders.push({type:'production',i,out:r.out,qty:r.qty,end:Date.now()+r.time*1000});note('Production started.')}
function job(j){s.job=j;note(j?'Employment accepted.':'Employment ended.')}
function land(){if(spend(5000, 'Land purchase')){s.land++;s.treasury+=5000;note('Parcel acquired.')}}
function house(){if(!s.land)return note('Buy land first.');if(spend(14000, 'Construction contract')){s.land--;s.orders.push({type:'house',end:Date.now()+45000});note('NPC contractor hired.')}}
function apartment(){if(s.apartments&&spend(12000, 'Apartment purchase')){s.apartments--;s.treasury+=12000;s.properties.push({name:'Former state apartment',value:12000,rent:600,rented:false});note('Apartment purchased.')}}
function property(i,action){let p=s.properties[i];if(action==='rent'){p.rented=!p.rented;note(p.rented?'NPC tenant moved in.':'Lease ended.')}else{changeCash(p.value, 'Property sale');s.properties.splice(i,1);note('Property sold to simulated buyer.')}}
function invest(buy){let n=qty('shares');if(!n)return note('Enter quantity.');if(buy){if(!spend(n*s.sharePrice, 'Fund share purchase'))return;s.shares+=n}else{if(n>s.shares)return note('Not enough shares.');s.shares-=n;changeCash(n*s.sharePrice, 'Fund share sale')}note('Investment updated.')}
function policy(){if(!s.gov)return; s.tax=Math.min(50,qty('tax'));s.wage=Math.min(500,qty('wage'));log('Executive decree: tax '+s.tax+'%, daily public wage '+money(s.wage));note('Decree published.')}
function triggerDrought(){if(!s.gov)return;s.market.Wheat.stock=Math.floor(s.market.Wheat.stock/2);s.market.Wheat.price*=1.3;log('Drought reduces wheat supply.');note('World event applied.')}
function transition(){if(confirm('Relinquish executive authority in this save?')){s.gov=false;log('Founding administration relinquishes authority.');note('Constitutional transition recorded.')}}
function go(t){const menu = document.querySelector('#mobile-nav details'); if (menu) menu.open = false; tab=t;render();window.scrollTo(0,0);$('page-title').focus({preventScroll:true});}
function reset(){if(confirm('Delete this local demo save?')){s=fresh();clearNotifications();tab='Overview';save();render()}}

// Older saves acquire a cash history only as new transactions occur.
function changeCash(amount, description) {
  s.cash += amount;
  if (!amount || !s.name) return;
  s.activity ??= [];
  s.activity.unshift({ amount, description, day: s.day });
  s.activity.length = Math.min(s.activity.length, 30);
}
