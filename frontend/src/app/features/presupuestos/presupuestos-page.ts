import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Budget } from '../../core/api.service';
import { formatCop } from '../../shared/utils/currency';

@Component({
  standalone: true,
  imports: [FormsModule],
  templateUrl: './presupuestos-page.html',
  styleUrl: './presupuestos-page.scss',
})
export class PresupuestosPage {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  protected selectedMonth = this.currentMonth();
  protected budgets: Budget[] = [];
  protected error = '';
  protected loading = false;
  protected savingCategory = '';

  constructor() {
    this.loadBudgets();
  }

  protected get totalBudget() {
    return this.budgets.reduce((sum, item) => sum + (item.amount ?? 0), 0);
  }

  protected get totalSpent() {
    return this.budgets.reduce((sum, item) => sum + item.spent, 0);
  }

  protected get totalAvailable() {
    return this.budgets.reduce((sum, item) => sum + (item.amount === null ? 0 : item.amount - item.spent), 0);
  }

  protected loadBudgets() {
    if (!/^\d{4}-\d{2}$/.test(this.selectedMonth)) return;
    const [year, month] = this.selectedMonth.split('-').map(Number);
    this.loading = true;
    this.error = '';
    this.api.getBudgets(year, month).subscribe({
      next: (budgets) => {
        this.budgets = budgets;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.error = error.error?.error ?? 'No se pudieron cargar los presupuestos.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  protected saveBudget(item: Budget) {
    if (item.amount == null || !Number.isSafeInteger(item.amount) || item.amount <= 0) {
      this.error = 'Escribe un presupuesto entero positivo en pesos.';
      return;
    }
    const [year, month] = this.selectedMonth.split('-').map(Number);
    this.savingCategory = item.categoryId;
    this.error = '';
    this.api.saveBudget({ categoryId: item.categoryId, year, month, amount: item.amount }).subscribe({
      next: () => {
        this.savingCategory = '';
        this.loadBudgets();
      },
      error: (error) => {
        this.error = error.error?.error ?? 'No se pudo guardar el presupuesto.';
        this.savingCategory = '';
        this.changeDetector.markForCheck();
      },
    });
  }

  protected removeBudget(item: Budget) {
    if (!item.id) return;
    this.api.deleteBudget(item.id).subscribe({
      next: () => this.loadBudgets(),
      error: () => {
        this.error = 'No se pudo eliminar el presupuesto.';
        this.changeDetector.markForCheck();
      },
    });
  }

  protected percentage(item: Budget) {
    return item.amount ? Math.round((item.spent / item.amount) * 100) : 0;
  }

  protected progressWidth(item: Budget) {
    return Math.min(100, this.percentage(item));
  }

  protected formatMoney(amount: number) {
    return formatCop(amount);
  }

  private currentMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
}
