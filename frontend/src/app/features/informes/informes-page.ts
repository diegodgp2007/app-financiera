import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, ReportPeriod, ReportSummary } from '../../core/api.service';
import { formatCop } from '../../shared/utils/currency';

@Component({
  standalone: true,
  imports: [FormsModule],
  templateUrl: './informes-page.html',
  styleUrl: './informes-page.scss',
})
export class InformesPage {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  protected period: ReportPeriod = 'weekly';
  protected selectedDate = this.today();
  protected selectedMonth = this.currentMonth();
  protected summary: ReportSummary | null = null;
  protected loading = false;
  protected error = '';

  constructor() {
    this.loadReport();
  }

  protected setPeriod(period: ReportPeriod) {
    if (period === this.period) return;
    if (period === 'monthly') this.selectedMonth = this.selectedDate.slice(0, 7);
    else this.selectedDate = `${this.selectedMonth}-01`;
    this.period = period;
    this.loadReport();
  }

  protected loadReport() {
    const date = this.period === 'weekly' ? this.selectedDate : `${this.selectedMonth}-01`;
    const validDate = this.period === 'weekly'
      ? /^\d{4}-\d{2}-\d{2}$/.test(date)
      : /^\d{4}-\d{2}$/.test(this.selectedMonth);
    if (!validDate) {
      this.summary = null;
      this.error = 'Selecciona una fecha válida para consultar el informe.';
      this.loading = false;
      return;
    }
    this.loading = true;
    this.error = '';
    this.summary = null;
    this.api.getReportSummary(this.period, date).subscribe({
      next: (summary) => {
        this.summary = summary;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.error ?? 'No se pudo cargar el informe.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  protected changePeriod(direction: -1 | 1) {
    if (this.period === 'weekly') {
      const [year, month, day] = this.selectedDate.split('-').map(Number);
      const date = new Date(year, month - 1, day, 12);
      date.setDate(date.getDate() + direction * 7);
      this.selectedDate = this.toDateInput(date);
    } else {
      const [year, month] = this.selectedMonth.split('-').map(Number);
      const date = new Date(year, month - 1 + direction, 1, 12);
      this.selectedMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      this.selectedDate = `${this.selectedMonth}-01`;
    }
    this.loadReport();
  }

  protected goToCurrentPeriod() {
    this.selectedDate = this.today();
    this.selectedMonth = this.currentMonth();
    this.loadReport();
  }

  protected get periodLabel() {
    if (!this.summary) return '';
    if (this.period === 'monthly') {
      return new Intl.DateTimeFormat('es-CO', {
        month: 'long', year: 'numeric', timeZone: 'UTC',
      }).format(new Date(`${this.summary.from}T00:00:00Z`));
    }
    return `${this.formatShortDate(this.summary.from)} – ${this.formatShortDate(this.summary.to)}`;
  }

  protected categoryShare(amount: number) {
    if (!this.summary?.expenses) return 0;
    return Math.round((amount / this.summary.expenses) * 100);
  }

  protected formatMoney(amount: number) {
    return formatCop(amount);
  }

  private formatShortDate(value: string) {
    return new Intl.DateTimeFormat('es-CO', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${value}T00:00:00Z`));
  }

  private today() {
    return this.toDateInput(new Date());
  }

  private toDateInput(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private currentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
}
