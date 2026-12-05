import { CONFIG } from '../config.js';
import { Components } from './components.js';
import { Toast } from './toast.js';
import { escapeHtml } from '../utils/helpers.js';

// Food Log page: totals vs daily targets, logged items, weekly chart, quick actions.
export class FoodLogView {
  constructor({ foodLog, onNavigate }) {
    this.foodLog = foodLog;
    this.onNavigate = onNavigate;
    this.el = {
      date: document.getElementById('foodlog-date'),
      progress: document.getElementById('foodlog-progress'),
      warning: document.getElementById('foodlog-warning'),
      list: document.getElementById('logged-items-list'),
      title: document.getElementById('logged-items-title'),
      clear: document.getElementById('clear-foodlog'),
      chart: document.getElementById('weekly-chart'),
      quick: document.querySelectorAll('.quick-log-btn'),
    };
    this.bind();
  }

  bind() {
    this.el.list.addEventListener('click', (ev) => {
      const row = ev.target.closest('[data-uid]');
      if (!row) return;
      if (ev.target.closest('.remove-log-btn')) this.foodLog.remove(row.dataset.uid);
      const step = ev.target.closest('.servings-btn');
      if (step) this.foodLog.changeServings(row.dataset.uid, Number(step.dataset.delta));
    });
    this.el.clear.addEventListener('click', () => this.confirmClear());
    this.el.quick.forEach((btn) => btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'log-meal') this.onNavigate('home');
      if (action === 'scan-product') this.onNavigate('scanner');
      if (action === 'custom-entry') this.customEntry();
    }));
    this.foodLog.onChange(() => this.render());
  }

  async confirmClear() {
    if (window.Swal) {
      const res = await window.Swal.fire({ title: 'Clear today\'s log?', text: 'All items logged today will be removed.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Yes, clear', confirmButtonColor: '#dc2626' });
      if (!res.isConfirmed) return;
    } else if (!window.confirm('Clear all logged items for today?')) return;
    this.foodLog.clearToday();
  }

  async customEntry() {
    let values = null;
    if (window.Swal) {
      const res = await window.Swal.fire({
        title: 'Custom entry',
        html: ['name:Food name:text', 'calories:Calories (kcal):number', 'protein:Protein (g):number', 'carbs:Carbs (g):number', 'fat:Fat (g):number']
          .map((f) => { const [id, label, type] = f.split(':'); return `<input id="ce-${id}" class="swal2-input" type="${type}" min="0" placeholder="${label}">`; }).join(''),
        showCancelButton: true, confirmButtonText: 'Add to log',
        preConfirm: () => {
          const g = (id) => document.getElementById(`ce-${id}`).value;
          if (!g('name').trim()) { window.Swal.showValidationMessage('Please enter a food name'); return false; }
          return { name: g('name').trim(), calories: +g('calories') || 0, protein: +g('protein') || 0, carbs: +g('carbs') || 0, fat: +g('fat') || 0 };
        },
      });
      if (res.isConfirmed) values = res.value;
    } else {
      const name = window.prompt('Food name?');
      if (name) values = { name, calories: +window.prompt('Calories?', '0') || 0, protein: +window.prompt('Protein (g)?', '0') || 0, carbs: +window.prompt('Carbs (g)?', '0') || 0, fat: +window.prompt('Fat (g)?', '0') || 0 };
    }
    if (values) {
      this.foodLog.add({ type: 'custom', ...values });
      Toast.show(`${values.name} added to your Food Log`);
    }
  }

  render() {
    const T = CONFIG.DAILY_TARGETS;
    const totals = this.foodLog.totalsFor();
    const items = this.foodLog.itemsFor();
    this.el.date.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    this.el.progress.innerHTML = [
      Components.progressCard('Calories', totals.calories, T.calories, 'kcal', { bg: 'bg-emerald-50', bar: 'bg-emerald-500' }),
      Components.progressCard('Protein', totals.protein, T.protein, 'g', { bg: 'bg-blue-50', bar: 'bg-blue-500' }),
      Components.progressCard('Carbs', totals.carbs, T.carbs, 'g', { bg: 'bg-amber-50', bar: 'bg-amber-500' }),
      Components.progressCard('Fat', totals.fat, T.fat, 'g', { bg: 'bg-purple-50', bar: 'bg-purple-500' }),
    ].join('');
    this.el.warning.innerHTML = totals.calories > T.calories
      ? `<div class="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"><i class="fa-solid fa-triangle-exclamation mr-2"></i>You went over your daily calorie limit by ${totals.calories - T.calories} kcal.</div>` : '';
    this.el.title.textContent = `Logged Items (${items.length})`;
    this.el.clear.style.display = items.length ? '' : 'none';
    this.el.list.innerHTML = items.length
      ? [...items].reverse().map((i) => Components.loggedItem(i)).join('')
      : Components.foodLogEmpty();
    this.renderChart();
  }

  renderChart() {
    const week = this.foodLog.weekly();
    if (!window.Plotly) { // CDN blocked: simple text fallback so the section is not blank
      this.el.chart.innerHTML = `<ul class="text-sm text-gray-600 p-4 w-full">${week.map((d) => `<li>${escapeHtml(d.label)}: ${d.calories} kcal</li>`).join('')}</ul>`;
      return;
    }
    this.el.chart.innerHTML = '';
    window.Plotly.newPlot(this.el.chart, [
      { x: week.map((d) => d.label), y: week.map((d) => d.calories), type: 'bar', name: 'Calories', marker: { color: week.map((d) => (d.calories > CONFIG.DAILY_TARGETS.calories ? '#ef4444' : '#10b981')) } },
    ], {
      margin: { t: 20, r: 20, b: 40, l: 50 }, yaxis: { title: 'kcal' }, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
      shapes: [{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: CONFIG.DAILY_TARGETS.calories, y1: CONFIG.DAILY_TARGETS.calories, line: { color: '#6366f1', dash: 'dash', width: 2 } }],
    }, { displayModeBar: false, responsive: true });
  }
}
