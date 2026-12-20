/* Pravidlo 4 % — samostatná výpočetní logika a UI bez externích závislostí. */
(function (root) {
    'use strict';
    const finite = value => typeof value === 'number' && Number.isFinite(value);
    function plan(capital, monthly, rate) {
        if (![capital, monthly, rate].every(finite) || capital < 0 || monthly < 0 || rate <= 0 || rate > 100) return null;
        const annual = capital * rate / 100;
        const target = monthly * 12 / (rate / 100);
        if (!finite(annual) || !finite(target)) return null;
        return { annual, monthly: annual / 12, target, gap: Math.max(0, target - capital), progress: target > 0 ? capital / target : null };
    }
    // Najednou odebereme roční částku na začátku roku. První výběr se odvozuje
    // z počátečního kapitálu, další rostou o inflaci, NIKOLI podle zůstatku.
    function simulate(capital, rate, inflation, netReturn, years, firstYearReturn = netReturn) {
        if (![capital, rate, inflation, netReturn, years, firstYearReturn].every(finite) ||
            capital < 0 || rate <= 0 || rate > 100 || inflation <= -100 ||
            netReturn < -100 || firstYearReturn < -100 || !Number.isInteger(years) || years < 1 || years > 100) return null;
        let balance = capital, withdrawal = capital * rate / 100, shortfallYear = null;
        const rows = [];
        for (let year = 1; year <= years; year++) {
            const paid = Math.min(balance, withdrawal);
            if (paid + 0.000001 < withdrawal && shortfallYear === null) shortfallYear = year;
            balance = Math.max(0, (balance - paid) * (1 + (year === 1 ? firstYearReturn : netReturn) / 100));
            const realBalance = balance / ((1 + inflation / 100) ** year);
            if (![withdrawal, balance, realBalance].every(finite)) return null;
            rows.push({ year, withdrawal, paid, balance, realBalance });
            withdrawal *= 1 + inflation / 100;
        }
        return { rows, shortfallYear, ending: balance, realEnding: rows.at(-1).realBalance };
    }
    const format = new Intl.NumberFormat('cs-CZ', { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 });
    const money = n => finite(n) ? format.format(n) : '—';
    const controls = new WeakMap();
    function mount(host, context) {
        if (!host) return;
        let ui = controls.get(host);
        if (!ui) {
            host.innerHTML = `<details class="rp-panel" open>
                <summary><span>Pravidlo 4 % · plán finanční nezávislosti</span><strong data-rp="headline">—</strong></summary>
                <div class="rp-body">
                    <p data-rp="note"></p>
                    <div class="rp-grid">
                        <label>Kapitál pro výpočet<select data-rp="source"></select></label>
                        <label>Cílová měsíční renta (Kč)<input data-rp="desired" type="number" min="0" max="1000000000" step="any" placeholder="např. 30000"></label>
                        <label>Počáteční sazba čerpání (%)<input data-rp="rate" type="number" min="0.5" max="10" step="0.1" value="4"></label>
                    </div>
                    <button class="rp-use" type="button" data-rp="use" hidden>Převzít plánovanou rentu</button>
                    <div class="rp-results" aria-live="polite">
                        <div><small>Roční výběr v 1. roce</small><strong data-rp="annual">—</strong></div>
                        <div><small>Měsíční ekvivalent v 1. roce</small><strong data-rp="monthly">—</strong></div>
                        <div><small>Potřebný kapitál</small><strong data-rp="target">—</strong></div>
                        <div><small>Chybí do cíle</small><strong data-rp="gap">—</strong></div>
                    </div>
                    <div class="rp-progress" data-rp="progressWrap" hidden><label>Pokrytí kapitálového cíle <span data-rp="progressText"></span><progress data-rp="progress" max="1" value="0"></progress></label></div>
                    <div class="rp-compare" data-rp="compare"></div>
                    <p data-rp="invalid" role="status" hidden>Oprav neplatné či chybějící údaje.</p>
                    <details class="rp-simulation"><summary>Simulace čerpání a rizika propadu</summary>
                        <div class="rp-grid">
                            <label>Inflace (% ročně)<input data-rp="inflation" type="number" min="0" max="20" step="0.1" value="2"></label>
                            <label>Nominální výnos po poplatcích (% ročně)<input data-rp="return" type="number" min="-50" max="30" step="0.1" value="5"></label>
                            <label>Horizont (let)<input data-rp="years" type="number" min="1" max="60" step="1" value="30"></label>
                        </div>
                        <p>Zjednodušený model: první roční výběr podle sazby, další výběry zvýšené o inflaci. Zátěžový scénář: výnos v prvním roce −30 %, poté zadaný výnos.</p>
                        <div class="rp-results">
                            <div><small>Výběr v posledním roce (plán)</small><strong data-rp="last">—</strong></div>
                            <div><small>Běžný scénář</small><strong data-rp="base">—</strong></div>
                            <div><small>Zátěžový scénář</small><strong data-rp="stress">—</strong></div>
                        </div>
                        <p>Kontrolní scénáře nejsou pravděpodobnost úspěchu. Částka na konci je v kupní síle začátku čerpání; daně nejsou samostatně modelovány.</p>
                    </details>
                    <p class="rp-warning">Orientační plán, nikoli garantovaný výnos nebo doživotní renta. Historické pravidlo vychází z diverzifikovaných amerických akcií a dluhopisů a přibližně 30letého horizontu. Zohledni delší penzi, inflaci, poplatky, daně, složení portfolia a riziko nepříznivých výnosů na začátku. Do kapitálu počítej jen prostředky skutečně dostupné pro rentu, nikoli rezervu, peníze na jiné cíle či nedostupná aktiva. <a href="https://www.morningstar.com/business/insights/blog/retirement-income-planning-advisor-playbook" target="_blank" rel="noopener noreferrer">Metodika</a>.</p>
                </div></details>`;
            const el = key => host.querySelector('[data-rp="' + key + '"]');
            const val = key => el(key).valueAsNumber;
            ui = { el, context, render() {
                const c = ui.context;
                const src = c.sources.find(s => s.id === el('source').value) || c.sources[0];
                const capital = src?.capital;
                const desired = el('desired').value === '' ? 0 : val('desired');
                const rate = val('rate');
                const p = el('rate').validity.valid && el('desired').validity.valid ? plan(capital, desired, rate) : null;
                for (const [k,v] of Object.entries({ headline:p?.monthly, annual:p?.annual, monthly:p?.monthly, target:desired > 0 ? p?.target : null, gap:desired > 0 ? p?.gap : null })) el(k).textContent = money(v) + (k === 'headline' && p ? ' / měs.' : '');
                el('invalid').hidden = !!p;
                el('progressWrap').hidden = !(p && desired > 0);
                el('progress').value = Math.min(1, Math.max(0, p?.progress || 0));
                el('progressText').textContent = p?.progress != null ? (p.progress * 100).toLocaleString('cs-CZ', {maximumFractionDigits:1}) + ' %' : '';
                el('compare').textContent = [3,3.5,4].map(r => {
                    const x = plan(capital, desired || 0, r);
                    return r.toLocaleString('cs-CZ') + ' %: ' + money(x?.monthly) + '/měs.' + (desired > 0 && x ? ' · cíl ' + money(x.target) : '');
                }).join(' | ');
                const valid = ['inflation','return','years'].every(k => el(k).validity.valid && finite(val(k)));
                const sim = p && valid ? simulate(capital, rate, val('inflation'), val('return'), val('years')) : null;
                const shock = p && valid ? simulate(capital, rate, val('inflation'), val('return'), val('years'), -30) : null;
                const summary = s => !s ? '—' : capital === 0 ? 'Bez kapitálu' : s.shortfallYear ? 'Nedostatek v ' + s.shortfallYear + '. roce' : 'Zůstatek ' + money(s.realEnding);
                el('last').textContent = money(sim?.rows.at(-1)?.withdrawal);
                el('base').textContent = summary(sim);
                el('stress').textContent = summary(shock);
            }};
            controls.set(host, ui);
            host.querySelector('details').open = !context.collapsed;
            host.addEventListener('input', ui.render);
            host.addEventListener('change', ui.render);
            el('use').addEventListener('click', () => {
                el('desired').value = ui.context.desired;
                ui.render();
            });
        }
        ui.context = context;
        const {el} = ui;
        const previous = el('source').value;
        el('source').replaceChildren(...context.sources.map(s => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = s.label + ' · ' + money(s.capital);
            return opt;
        }));
        if (context.sources.some(s => s.id === previous)) el('source').value = previous;
        else if (context.sources.some(s => s.id === context.defaultSource)) el('source').value = context.defaultSource;
        el('note').textContent = context.note;
        el('use').hidden = !(finite(context.desired) && context.desired > 0);
        ui.render();
    }
    const api = { plan, simulate, mount };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (root) root.RetirementPlan = api;
})(typeof window !== 'undefined' ? window : null);
