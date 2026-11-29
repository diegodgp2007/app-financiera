import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, ReportPeriod, ReportSummary } from '../../core/api.service';
import { formatCop } from '../../shared/utils/currency';
import { jsPDF } from 'jspdf';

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

  protected downloadPdf() {
    if (!this.summary || this.loading) return;

    const summary = this.summary;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 18;
    const contentWidth = pageWidth - margin * 2;
    const periodName = this.period === 'weekly' ? 'semanal' : 'mensual';
    const pdfMoney = (amount: number) => formatCop(amount).replace(/\u00a0/g, ' ');

    doc.setProperties({
      title: `Informe financiero ${periodName}`,
      subject: 'Resumen de ingresos, gastos y balance',
      author: 'Cuenta Clara',
    });

    doc.setFillColor(23, 60, 45);
    doc.rect(0, 0, pageWidth, 43, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('CUENTA CLARA  /  INFORME FINANCIERO', margin, 15);
    doc.setFontSize(22);
    doc.text(`Resumen ${periodName}`, margin, 27);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(this.periodLabel, margin, 35);

    const cards = [
      { label: 'INGRESOS', amount: summary.income, color: [70, 130, 89] as const },
      { label: 'GASTOS', amount: summary.expenses, color: [185, 91, 78] as const },
      { label: 'BALANCE', amount: summary.balance, color: [55, 103, 133] as const },
    ];
    const cardGap = 5;
    const cardWidth = (contentWidth - cardGap * 2) / 3;
    const cardY = 52;
    for (const [index, card] of cards.entries()) {
      const x = margin + index * (cardWidth + cardGap);
      doc.setFillColor(247, 249, 246);
      doc.setDrawColor(229, 234, 227);
      doc.roundedRect(x, cardY, cardWidth, 31, 2, 2, 'FD');
      doc.setTextColor(105, 119, 108);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(card.label, x + 4, cardY + 8);
      doc.setTextColor(...card.color);
      let valueFontSize = 13;
      const value = pdfMoney(card.amount);
      doc.setFontSize(valueFontSize);
      while (doc.getTextWidth(value) > cardWidth - 8 && valueFontSize > 8) {
        valueFontSize -= 1;
        doc.setFontSize(valueFontSize);
      }
      doc.text(value, x + 4, cardY + 20);
    }

    let y = 99;
    const drawCategoryHeading = (title: string) => {
      doc.setTextColor(41, 57, 46);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(title, margin, y);
      y += 8;
      doc.setDrawColor(224, 231, 223);
      doc.line(margin, y, pageWidth - margin, y);
      y += 6;
    };
    drawCategoryHeading('Gastos por categoría');

    if (!summary.expensesByCategory.length) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(115, 128, 117);
      doc.text('No hay gastos registrados en este periodo.', margin, y + 4);
      y += 13;
    } else {
      for (const category of summary.expensesByCategory) {
        const nameLines = doc.splitTextToSize(category.categoryName, contentWidth - 56);
        const rowHeight = Math.max(17, nameLines.length * 4 + 9);
        if (y + rowHeight > pageHeight - 20) {
          doc.addPage();
          y = 22;
          drawCategoryHeading('Gastos por categoría (continuación)');
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(48, 65, 52);
        doc.text(nameLines, margin, y + 4);
        doc.setFont('helvetica', 'bold');
        doc.text(pdfMoney(category.amount), pageWidth - margin, y + 4, { align: 'right' });

        const barY = y + rowHeight - 4;
        const barWidth = contentWidth - 36;
        doc.setFillColor(237, 241, 236);
        doc.roundedRect(margin, barY, barWidth, 2.5, 1, 1, 'F');
        doc.setFillColor(80, 132, 94);
        doc.roundedRect(margin, barY, barWidth * this.categoryShare(category.amount) / 100, 2.5, 1, 1, 'F');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(121, 133, 123);
        doc.text(`${this.categoryShare(category.amount)}%`, pageWidth - margin, barY + 2.5, { align: 'right' });
        y += rowHeight + 4;
      }
    }

    for (let page = 1; page <= doc.getNumberOfPages(); page += 1) {
      doc.setPage(page);
      doc.setDrawColor(229, 234, 227);
      doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(130, 141, 132);
      doc.text('Cuenta Clara  ·  Valores expresados en COP', margin, pageHeight - 8);
      doc.text(`${page} / ${doc.getNumberOfPages()}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
    }

    const periodFilePart = this.period === 'weekly' ? summary.from : summary.from.slice(0, 7);
    doc.save(`informe-${periodName}-${periodFilePart}.pdf`);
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
