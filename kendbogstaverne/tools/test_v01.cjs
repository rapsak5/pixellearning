// Kend bogstaverne og tallene: test i hovedloes Chrome. Robotten spiller alle niveauer paa alle disketter igennem.
// Koer fra repoets rod med en server paa port 8765:  python3 -m http.server 8765 &
//   NODE_PATH=/opt/npm-tools/node_modules node kendbogstaverne/tools/test_v01.cjs [mappe-til-skaermbilleder]
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/kendbogstaverne/';
const SHOTS = process.argv[2];
let ok = 0, fejl = 0;
function tjek(navn, betingelse, info) { if (betingelse) { ok++; } else { fejl++; console.log('FEJL:', navn, info || ''); } }

(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[844, 390], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push(String(e)));
    p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(URL + '?test=1');
    await p.evaluate(() => localStorage.clear());
    await p.goto(URL + '?test=1');
    await p.waitForTimeout(300);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/start_${w}x${h}.png` });
    tjek('startknap findes', await p.isVisible('#startknap'));
    await p.click('#startknap', { force: true });
    await p.waitForTimeout(200);
    tjek('fire disketter', (await p.$$('.diskette')).length === 4);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/hjem_${w}x${h}.png` });

    // Ordlister og bogstaver pr. sprog
    for (const sp of ['da', 'en', 'de']) {
      const r = await p.evaluate(sp => { KB.vaelgSprog(sp); return { ord: KB.ord().length, alfa: KB.ALFABET[sp].join(''), disk: document.querySelector('.diskette img').getAttribute('src'), under: document.querySelector('.under').textContent }; }, sp);
      tjek('ord med billede ' + sp, r.ord >= 8, r.ord);
      tjek('disketter paa sproget ' + sp, sp === 'da' ? !/\/(en|de)\//.test(r.disk) : r.disk.indexOf('/' + sp + '/') > -1, r.disk);
      tjek('undertitel ' + sp, r.under.length > 5, r.under);
    }
    tjek('dansk alfabet med ÆØÅ', (await p.evaluate(() => KB.ALFABET.da.join(''))).endsWith('ÆØÅ'));
    tjek('tysk alfabet med ÄÖÜß', (await p.evaluate(() => KB.ALFABET.de.join(''))).endsWith('ÄÖÜß'));
    // Klodserne viser det rigtige tegn (ingen billeder af bogstaver, saa intet kan blive forkert tegnet)
    const tegn = await p.evaluate(() => ['Æ', 'Ø', 'Å', 'Ä', 'Ö', 'Ü', 'ß', '20'].map(c => { const d = document.createElement('div'); d.innerHTML = KB.klods(c); return d.querySelector('text').textContent; }).join(','));
    tjek('klodser med Æ Ø Å Ä Ö Ü ß', tegn === 'Æ,Ø,Å,Ä,Ö,Ü,ß,20', tegn);

    // Hvert minispil 25 gange pr. sprog og niveau: opgaven kan bygges, og der findes et rigtigt svar
    for (const sp of ['da', 'en', 'de']) {
      const res = await p.evaluate(sp => {
        KB.vaelgSprog(sp); const ud = [];
        for (const disk of KB.DISKETTER) for (let n = 1; n <= 3; n++) {
          const cfg = KB.NIVEAU[disk][n - 1];
          for (const t of cfg.typer) for (let i = 0; i < 25; i++) {
            try {
              const o = KB.MINI[t](cfg, n); if (!o) { ud.push(t + ' n' + n + ' null'); continue; }
              const el = document.createElement('div'); el.className = 'valg opg'; document.body.appendChild(el);
              KB.S.opg = o; o.byg(el);
              const rigtige = el.querySelectorAll('.rigtigsvar').length;
              const kanLoeses = rigtige === 1 || ['b_ballon', 't_tryk', 'o_byg', 'r_del'].includes(t);
              if (!kanLoeses) ud.push(t + ' n' + n + ' rigtige=' + rigtige + ' ' + o.tavle);
              if (!o.tavle || /\{|undefined|NaN/.test(o.tavle + o.sig.map(x => x.tekst).join(' '))) ud.push(t + ' tekst: ' + o.tavle);
              el.remove();
            } catch (e) { ud.push(t + ' n' + n + ' ' + e.message); }
          }
        }
        return ud;
      }, sp);
      tjek('alle minispil kan bygges og loeses (' + sp + ')', res.length === 0, res.slice(0, 5).join(' | '));
    }

    // Robotten spiller alle niveauer paa alle disketter igennem (dansk og et par paa engelsk og tysk)
    for (const [sp, disks] of [['da', ['bogstaver', 'tal', 'ord', 'regning']], ['en', ['bogstaver', 'ord']], ['de', ['bogstaver', 'regning']]]) {
      await p.evaluate(sp => { KB.vaelgSprog(sp); KB.frem.nulstil(); KB.visHjem(false); }, sp);
      for (const disk of disks) for (let n = 1; n <= 3; n++) {
        await p.evaluate(([d, n]) => { KB.visHjem(false); KB.vaelgDisk(d); KB.vaelgNiveau(n); }, [disk, n]);
        let skridt = 0, slut = false;
        while (skridt++ < 400) {
          await p.waitForTimeout(25);
          const st = await p.evaluate(() => KB.S.status);
          if (st === 'SUMMARY') { slut = true; break; }
          if (st === 'WAIT' || st === 'PROMPT') await p.evaluate(() => KB.robot());
        }
        const stj = await p.evaluate(d => KB.frem.klaret(d), disk);
        tjek(`robot klarer ${sp} ${disk} niveau ${n}`, slut && stj >= n, `slut=${slut} stjerner=${stj} skridt=${skridt}`);
        if (SHOTS && n === 1 && sp === 'da') await p.screenshot({ path: `${SHOTS}/slut_${disk}_${w}x${h}.png` });
      }
    }

    // Forkert svar: ryster, siger proev igen og vender tilbage til opgaven
    await p.evaluate(() => { KB.vaelgSprog('da'); KB.visHjem(false); KB.vaelgDisk('bogstaver'); KB.vaelgNiveau(1); });
    await p.waitForTimeout(100);
    await p.evaluate(() => { const c = KB.NIVEAU.bogstaver[0], t = c.typer; c.typer = ['b_find']; KB.nyOpgave(); c.typer = t; });
    await p.waitForTimeout(100);
    await p.click('.svar .valgknap:not(.rigtigsvar)', { force: true });
    tjek('forkert svar giver WRONG', await p.evaluate(() => KB.S.status) === 'WRONG');
    await p.waitForTimeout(200);
    tjek('tilbage til opgaven efter forkert', ['WAIT', 'PROMPT'].includes(await p.evaluate(() => KB.S.status)));
    await p.click('.svar .valgknap:not(.rigtigsvar):not(.proevet)', { force: true }); await p.waitForTimeout(250);
    tjek('vink efter to forkerte', await p.evaluate(() => !!document.querySelector('.rigtigsvar.vink')));

    // Kurven: for mange er forkert, et tryk i kurven tager en op igen
    await p.evaluate(() => { const c = KB.NIVEAU.tal[1], t = c.typer; KB.visHjem(false); KB.vaelgDisk('tal'); KB.vaelgNiveau(1); c.typer = ['t_tryk']; KB.S.niveau = 2; KB.nyOpgave(); c.typer = t; });
    await p.waitForTimeout(100);
    const n = await p.evaluate(() => Number(/\d+/.exec(KB.S.opg.tavle)[0]));
    for (let i = 0; i <= n; i++) await p.click('.bord .tingknap', { force: true });
    tjek('kurven har n+1', await p.evaluate(() => KB.S.opg.antalIKurv()) === n + 1);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/kurv_${w}x${h}.png` });
    await p.click('.ikurv .tingknap', { force: true });
    tjek('tryk i kurven tager en op', await p.evaluate(() => KB.S.opg.antalIKurv()) === n);
    await p.click('#tjek', { force: true });
    tjek('rigtigt antal i kurven er rigtigt', await p.evaluate(() => KB.S.status) === 'CORRECT');

    // Del: skaevt delt er forkert og starter forfra
    await p.evaluate(() => { const c = KB.NIVEAU.regning[1], t = c.typer; KB.visHjem(false); KB.vaelgDisk('regning'); KB.vaelgNiveau(1); KB.S.niveau = 2; c.typer = ['r_del']; KB.nyOpgave(); c.typer = t; });
    await p.waitForTimeout(100);
    const a = await p.evaluate(() => document.querySelectorAll('.bunke .ting').length);
    for (let i = 0; i < a; i++) await p.click('.tallerken >> nth=0', { force: true });
    tjek('skaevt delt giver WRONG', await p.evaluate(() => KB.S.status) === 'WRONG');
    await p.waitForTimeout(250);
    tjek('bunken er fyldt igen', await p.evaluate(() => document.querySelectorAll('.bunke .ting').length) === a);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/del_${w}x${h}.png` });

    // Indstillinger
    await p.evaluate(() => KB.visHjem(false));
    await p.click('#aabn-indst', { force: true });
    tjek('indstillinger aabner', await p.isVisible('#indst'));
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/indst_${w}x${h}.png` });
    await p.click('.vippe[data-ind="laas"]', { force: true });
    tjek('laas kan slaas fra', await p.evaluate(() => KB.ind.laas) === 0);
    await p.click('.vippe[data-ind="laas"]', { force: true });
    await p.click('#lukindst', { force: true });
    tjek('indstillinger lukker', !(await p.isVisible('#indst')));

    // Skaermbilleder af hver type
    if (SHOTS) for (const [disk, typer] of Object.entries({ bogstaver: ['b_find', 'b_ballon', 'b_start', 'b_par', 'b_mangler'], tal: ['t_hvormange', 't_terning', 't_tryk', 't_flest', 't_kort', 't_find'], ord: ['o_hoer', 'o_se', 'o_forbogstav', 'o_byg'], regning: ['r_plus', 'r_minus', 'r_del'] })) for (const t of typer) {
      await p.evaluate(([d, t]) => { KB.visHjem(false); KB.vaelgDisk(d); KB.ind.laas = 0; KB.vaelgNiveau(2); const c = KB.NIVEAU[d][1], o = c.typer; c.typer = [t]; KB.S.sidste = null; KB.nyOpgave(); c.typer = o; KB.ind.laas = 1; }, [disk, t]);
      await p.waitForTimeout(150);
      await p.screenshot({ path: `${SHOTS}/${t}_${w}x${h}.png` });
    }
    tjek(`ingen konsolfejl ${w}x${h}`, errs.length === 0, errs.slice(0, 5).join(' | '));
    await p.close();
  }
  await b.close();
  console.log(`${ok} af ${ok + fejl} tjek groenne`);
  process.exit(fejl ? 1 : 0);
})();
