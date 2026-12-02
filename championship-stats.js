(() => {
  const championship = document.body.dataset.championship;
  const resultsKey = `leagueHQ_results_${championship}`;
  const pointsKey = 'leagueHQ_custom_points';
  const defaultDrivers = ['Alex','BlindArchitect','Bolt','Chancho','Django','jaymazin','Kermit','Maian','Socks','Spicoli'];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
  const getRaces = () => { const races = read(resultsKey, []); return Array.isArray(races) ? races : []; };
  const getPoints = () => { const p = read(pointsKey, null); return Array.isArray(p) && p.length === 10 ? p : [25,18,15,12,10,8,6,4,2,1]; };
  const getDrivers = races => {
    const fromRoster = Array.isArray(window.LEAGUE_DRIVERS) ? window.LEAGUE_DRIVERS : (Array.isArray(window.RACE_DRIVERS) ? window.RACE_DRIVERS : []);
    const found = [...fromRoster, ...races.flatMap(r => Array.isArray(r.finishingOrder) ? r.finishingOrder : [])].filter(Boolean);
    return [...new Set(found.length ? found : defaultDrivers)];
  };
  const placeOf = (race, driver) => (Array.isArray(race.finishingOrder) ? race.finishingOrder.indexOf(driver) : -1);
  const statusOf = (race, driver) => race.statuses?.[driver] || 'Finished';

  function calculate(races, drivers) {
    const points = getPoints();
    return drivers.map(driver => {
      const s = {driver, points:0, wins:0, podiums:0, starts:0, finishes:0, dnfs:0, dns:0, dsqs:0, best:null, places:[], roundPoints:[]};
      races.forEach(race => {
        const pos = placeOf(race, driver);
        if (pos < 0) { s.roundPoints.push(null); return; }
        const status = statusOf(race, driver);
        s.starts++;
        if (s.best === null || pos + 1 < s.best) s.best = pos + 1;
        s.places.push(pos + 1);
        let earned = 0;
        if (status === 'Finished') {
          s.finishes++;
          earned = points[pos] || 0;
          if (pos === 0) s.wins++;
          if (pos < 3) s.podiums++;
        } else if (status === 'DNF') s.dnfs++;
        else if (status === 'DNS') s.dns++;
        else if (status === 'DSQ') s.dsqs++;
        s.points += earned;
        s.roundPoints.push(earned);
      });
      s.avg = s.places.length ? s.places.reduce((a,b)=>a+b,0)/s.places.length : null;
      return s;
    }).sort((a,b)=>b.points-a.points || b.wins-a.wins || b.podiums-a.podiums || a.driver.localeCompare(b.driver));
  }

  function mount() {
    const app = document.getElementById('race-results-app');
    if (!app || document.getElementById('rr-stats')) return;
    const section = document.createElement('section');
    section.className = 'rr-section stats-dashboard';
    section.id = 'rr-stats';
    section.innerHTML = `<div class="stats-heading"><div><div class="stats-eyebrow">CHAMPIONSHIP DATA</div><h2>STATISTICS</h2><p class="rr-description">Season overview, round-by-round results and driver head-to-head comparisons.</p></div></div><div class="stats-tabs" role="tablist" aria-label="Statistics views"><button type="button" data-stats-tab="overview" class="active" aria-pressed="true">OVERVIEW</button><button type="button" data-stats-tab="grid" aria-pressed="false">SEASON GRID</button><button type="button" data-stats-tab="battles" aria-pressed="false">DRIVER BATTLES</button></div><div id="stats-content"></div>`;
    app.appendChild(section);
    section.addEventListener('click', event => {
      const tab = event.target.closest('[data-stats-tab]');
      if (tab) {
        section.querySelectorAll('[data-stats-tab]').forEach(b => { const active = b === tab; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
        render(tab.dataset.statsTab);
      }
      if (event.target.closest('#battle-go')) {
        const a = document.getElementById('battle-a')?.value;
        const b = document.getElementById('battle-b')?.value;
        renderBattle(a, b);
      }
    });
    render('overview');
  }

  function render(view) {
    const content = document.getElementById('stats-content');
    if (!content) return;
    const races = getRaces();
    const drivers = getDrivers(races);
    const stats = calculate(races, drivers);
    if (view === 'grid') { renderGrid(content, races, stats); return; }
    if (view === 'battles') { content.innerHTML = battlePicker(drivers); return; }
    renderOverview(content, races, stats);
  }

  function renderOverview(content, races, stats) {
    const raced = stats.filter(s => s.starts > 0);
    const wins = [...stats].sort((a,b)=>b.wins-a.wins || b.points-a.points)[0];
    const podiums = [...stats].sort((a,b)=>b.podiums-a.podiums || b.points-a.points)[0];
    const consistent = [...stats].filter(s=>s.avg!==null).sort((a,b)=>a.avg-b.avg)[0];
    const pointsLeader = stats[0];
    const finishes = stats.reduce((n,s)=>n+s.finishes,0);
    const dnfs = stats.reduce((n,s)=>n+s.dnfs,0);
    const cards = [['ROUNDS RECORDED',races.length],['RACE WINS',stats.reduce((n,s)=>n+s.wins,0)],['PODIUM FINISHES',stats.reduce((n,s)=>n+s.podiums,0)],['CLASSIFIED FINISHES',finishes],['RETIREMENTS',dnfs],['DRIVERS RACED',raced.length]];
    const award = (label, s, value) => `<article class="stats-award"><small>${label}</small><strong>${s && s.starts ? esc(s.driver) : '—'}</strong><span>${s && s.starts ? value : 'Awaiting race results'}</span></article>`;
    const rows = stats.map((s,i)=>`<tr><td>${i+1}</td><td><strong>${esc(s.driver)}</strong></td><td>${s.points}</td><td>${s.wins}</td><td>${s.podiums}</td><td>${s.avg===null?'—':'P'+s.avg.toFixed(1)}</td></tr>`).join('');
    content.innerHTML = `<section class="stats-block"><h3>LEAGUE IN NUMBERS</h3><div class="stats-numbers">${cards.map(([label,value])=>`<article><small>${label}</small><strong>${value}</strong></article>`).join('')}</div></section><section class="stats-block"><h3>AWARDS</h3><div class="stats-awards">${award('MOST WINS',wins,`${wins?.wins||0} wins`)}${award('MOST PODIUMS',podiums,`${podiums?.podiums||0} podiums`)}${award('MOST CONSISTENT',consistent,consistent?.avg===null?'':`average finish P${consistent?.avg?.toFixed(1)}`)}${award('POINTS LEADER',pointsLeader,`${pointsLeader?.points||0} points`)}</div></section><section class="stats-block"><h3>DRIVER STANDINGS</h3>${races.length ? `<div class="rr-table-wrap"><table class="rr-table"><thead><tr><th>POS</th><th>DRIVER</th><th>PTS</th><th>WINS</th><th>PODIUMS</th><th>AVG FINISH</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="stats-empty"><strong>No race results recorded yet</strong><p>Once you save a race in Results, the standings, awards and statistics will appear here automatically.</p></div>`}</section><section class="stats-block"><h3>RECORDS</h3><div class="stats-records"><div><small>MOST WINS</small><strong>${wins?.starts ? `${wins.wins}` : '—'}</strong><span>${wins?.starts ? esc(wins.driver) : 'No recorded results'}</span></div><div><small>MOST PODIUMS</small><strong>${podiums?.starts ? `${podiums.podiums}` : '—'}</strong><span>${podiums?.starts ? esc(podiums.driver) : 'No recorded results'}</span></div><div><small>BEST AVERAGE FINISH</small><strong>${consistent?.avg!==null && consistent?.avg!==undefined ? `P${consistent.avg.toFixed(1)}` : '—'}</strong><span>${consistent?.starts ? esc(consistent.driver) : 'No recorded results'}</span></div></div><p class="stats-note">Pole positions, fastest laps and time-gap records are not shown because the current race-entry form does not collect qualifying or lap-time data.</p></section>`;
  }

  function renderGrid(content, races, stats) {
    if (!races.length) {
      content.innerHTML = `<section class="stats-block"><h3>SEASON GRID</h3><div class="stats-empty"><strong>No rounds recorded yet</strong><p>Save a race from the Results section and each driver's finishing position will appear here.</p></div></section>`;
      return;
    }
    const headings = races.map((r,i)=>`<th title="${esc(r.name||`Round ${i+1}`)}">R${i+1}</th>`).join('');
    const rows = stats.map(s=>`<tr><th>${esc(s.driver)}</th>${races.map(r=>{const p=placeOf(r,s.driver);const status=statusOf(r,s.driver);return `<td>${p<0?'—':status==='Finished'?`P${p+1}`:esc(status)}</td>`;}).join('')}<td><strong>${s.points}</strong></td></tr>`).join('');
    content.innerHTML = `<section class="stats-block"><h3>SEASON GRID</h3><p class="rr-description">Finishing positions for every recorded round. Non-finishes are shown by status.</p><div class="rr-table-wrap"><table class="rr-table stats-grid"><thead><tr><th>DRIVER</th>${headings}<th>PTS</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }

  function battlePicker(drivers) {
    const options = drivers.map(d=>`<option value="${esc(d)}">${esc(d)}</option>`).join('');
    return `<section class="stats-block"><h3>DRIVER BATTLES</h3><p class="rr-description">Compare two drivers across every recorded round.</p><div class="battle-picker"><label>DRIVER 1<select id="battle-a">${options}</select></label><label>DRIVER 2<select id="battle-b">${drivers.map((d,i)=>`<option value="${esc(d)}" ${i===1?'selected':''}>${esc(d)}</option>`).join('')}</select></label><button type="button" class="rr-button" id="battle-go">COMPARE DRIVERS</button></div><div id="battle-result"><div class="stats-empty"><strong>Choose two drivers</strong><p>Their head-to-head record will appear here.</p></div></div></section>`;
  }

  function renderBattle(a,b) {
    const races = getRaces(), drivers = getDrivers(races), stats = calculate(races,drivers);
    if (!a || !b || a===b) { document.getElementById('battle-result').innerHTML = `<div class="stats-empty">Choose two different drivers to compare.</div>`; return; }
    let aAhead=0,bAhead=0,ties=0, rows=[];
    races.forEach((race,i)=>{
      const pa=placeOf(race,a), pb=placeOf(race,b);
      if(pa<0||pb<0)return;
      const as=statusOf(race,a), bs=statusOf(race,b);
      let winner='Tie';
      const aClass=as==='Finished', bClass=bs==='Finished';
      if(aClass&&!bClass || aClass&&bClass&&pa<pb){aAhead++;winner=a;}
      else if(bClass&&!aClass || aClass&&bClass&&pb<pa){bAhead++;winner=b;}
      else ties++;
      rows.push(`<tr><td>${esc(race.name||`Round ${i+1}`)}</td><td>${as==='Finished'?`P${pa+1}`:esc(as)}</td><td>${bs==='Finished'?`P${pb+1}`:esc(bs)}</td><td>${esc(winner)}</td></tr>`);
    });
    const sa=stats.find(s=>s.driver===a), sb=stats.find(s=>s.driver===b);
    const el=document.getElementById('battle-result'); if(!el)return;
    el.innerHTML=`<div class="battle-score"><article><small>${esc(a)}</small><strong>${aAhead}</strong><span>rounds ahead</span><b>${sa?.points||0} pts</b></article><article><small>${esc(b)}</small><strong>${bAhead}</strong><span>rounds ahead</span><b>${sb?.points||0} pts</b></article><article><small>EVEN</small><strong>${ties}</strong><span>rounds tied</span></article></div>${rows.length?`<div class="rr-table-wrap"><table class="rr-table"><thead><tr><th>ROUND</th><th>${esc(a)}</th><th>${esc(b)}</th><th>HEAD-TO-HEAD</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<div class="stats-empty"><strong>No shared rounds yet</strong><p>Both drivers need a recorded result in the same round for a head-to-head comparison.</p></div>`}`;
  }

  document.addEventListener('DOMContentLoaded', mount);
  document.addEventListener('championshipResultsUpdated', () => { const active=document.querySelector('[data-stats-tab].active')?.dataset.statsTab||'overview'; render(active); });
  window.addEventListener('storage', () => { const active=document.querySelector('[data-stats-tab].active')?.dataset.statsTab||'overview'; render(active); });
})();
