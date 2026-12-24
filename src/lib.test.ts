import { describe, expect, it } from 'vitest';
import { buildReport, commissionForLead, emptyData, isLeadStopped, isSeedOnlyData, isTaskOverdue, removeSeedData, seedData, validateBackup, whatsappUrl } from './lib';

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
    expect(validateBackup(data).exemplo).toBe(true);
    expect(() => validateBackup({ leads: [] })).toThrow();
  });
});

describe('dados de exemplo', () => {
  it('seed nasce marcado como exemplo e só-exemplo', () => {
    expect(data.exemplo).toBe(true);
    expect(isSeedOnlyData(data)).toBe(true);
    expect(isSeedOnlyData(emptyData())).toBe(false);
  });
  it('quem já tem dado próprio não é só-exemplo', () => {
    const comProprio = { ...data, exemplo: undefined, leads: [...data.leads, { ...data.leads[0], id: 'meu-lead' }] };
    expect(isSeedOnlyData(comProprio)).toBe(false);
  });
  it('apagar exemplos preserva dados próprios', () => {
    const meuLead = { ...data.leads[0], id: 'meu-lead', propertyId: 'imovel-1' };
    const minhaTarefa = { ...data.tasks[0], id: 'minha-tarefa', leadId: 'lead-1' };
    const limpo = removeSeedData({ ...data, brokerName: 'Francisco', leads: [...data.leads, meuLead], tasks: [...data.tasks, minhaTarefa] });
    expect(limpo.exemplo).toBe(false);
    expect(limpo.brokerName).toBe('Francisco');
    expect(limpo.leads.map((l) => l.id)).toEqual(['meu-lead']);
    expect(limpo.leads[0].propertyId).toBe('');
    expect(limpo.tasks.map((t) => t.id)).toEqual(['minha-tarefa']);
    expect(limpo.tasks[0].leadId).toBe('');
    expect(limpo.properties).toHaveLength(0);
  });
});

import { backupAtrasado, buildFilaHoje, sugestaoProximaAcao } from './lib';
describe('fase 1: fila hoje', () => {
  it('prioriza, não duplica tarefa+lead e respeita lembrar amanhã', () => {
    const fila = buildFilaHoje(data, '2026-12-14', { incluirBackup: true });
    expect(fila[0].priority).toBe(1);
    expect(fila.filter((i) => i.refId === 'lead-2')).toHaveLength(0); // coberto pela tarefa-1
    expect(fila.some((i) => i.key === 'tarefa-tarefa-1')).toBe(true);
    const adiada = buildFilaHoje({ ...data, filaAdiada: { 'tarefa-tarefa-1': '2026-12-15' } }, '2026-12-14');
    expect(adiada.some((i) => i.key === 'tarefa-tarefa-1')).toBe(false);
    const voltou = buildFilaHoje({ ...data, filaAdiada: { 'tarefa-tarefa-1': '2026-12-15' } }, '2026-12-15');
    expect(voltou.some((i) => i.key === 'tarefa-tarefa-1')).toBe(true);
  });
  it('sugere próxima ação por etapa', () => {
    expect(sugestaoProximaAcao('Novo', '2026-12-14')).toEqual({ nextAction: 'Primeiro contato', nextDate: '2026-12-14' });
    expect(sugestaoProximaAcao('Proposta', '2026-12-14').nextDate).toBe('2026-12-16');
  });
  it('backup atrasado só com dado próprio', () => {
    expect(backupAtrasado(data, '2026-12-14')).toBe(false); // exemplo
    const proprio = { ...data, exemplo: false };
    expect(backupAtrasado(proprio, '2026-12-14')).toBe(true);
    expect(backupAtrasado({ ...proprio, ultimoBackupEm: '2026-12-10' }, '2026-12-14')).toBe(false);
    expect(backupAtrasado({ ...proprio, ultimoBackupEm: '2026-12-01' }, '2026-12-14')).toBe(true);
  });
  it('backup preserva filaAdiada e ultimoBackupEm', () => {
    const v = validateBackup({ ...data, filaAdiada: { x: '2026-12-15' }, ultimoBackupEm: '2026-12-14' });
    expect(v.filaAdiada).toEqual({ x: '2026-12-15' });
    expect(v.ultimoBackupEm).toBe('2026-12-14');
  });
});
