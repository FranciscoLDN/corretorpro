import { describe, expect, it } from 'vitest';
import { buildReport, commissionForLead, isLeadStopped, isTaskOverdue, seedData, validateBackup, whatsappUrl } from './lib';

const now = new Date(2026, 11, 14, 10);
const data = seedData(now);

describe('alertas', () => {
  it('identifica tarefa atrasada', () => {
    expect(data.tasks.filter((t) => isTaskOverdue(t, '2026-12-14'))).toHaveLength(2);
  });
  it('identifica lead parado', () => {
    expect(isLeadStopped(data.leads[1], '2026-12-14')).toBe(true);
  });
});

describe('relatório e comissão', () => {
  it('separa resolvido e pendente', () => {
    const report = buildReport(data, 30, '2026-12-14');
    expect(report.resolved).toHaveLength(1);
    expect(report.pending.length).toBeGreaterThan(0);
    expect(report.overdue).toHaveLength(2);
  });
  it('calcula comissão pelo imóvel', () => {
    expect(commissionForLead(data.leads[4], data.properties).value).toBe(11400);
  });
});

describe('WhatsApp e backup', () => {
  it('monta link com DDI e mensagem da etapa', () => {
    const url = whatsappUrl(data.leads[0], 'Francisco');
    expect(url).toContain('https://wa.me/5511987654321');
    expect(decodeURIComponent(url)).toContain('Confirmando nossa visita');
  });
  it('valida backup', () => {
    expect(validateBackup(data).leads).toHaveLength(5);
    expect(() => validateBackup({ leads: [] })).toThrow();
  });
});
