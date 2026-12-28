import { describe, expect, it } from 'vitest';
import { buildReport, commissionForLead, dataPorExtenso, money, emptyData, isLeadStopped, isSeedOnlyData, isTaskOverdue, removeSeedData, seedData, validateBackup, whatsappUrl } from './lib';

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

import { buildTodayActions, refreshSeedDates } from './lib';

describe('pendências de hoje — fonte única (auditoria 27/12, achado 3)', () => {
  it('demo: 3 ações, Carlos uma vez só com retorno + parado no mesmo texto', () => {
    const acoes = buildTodayActions(data, '2026-12-14');
    expect(acoes).toHaveLength(3);
    expect(acoes.map((a) => a.leadId)).toEqual(['lead-2', 'lead-3', 'lead-1']);
    expect(acoes.filter((a) => a.texto.includes('Carlos Mendes'))).toHaveLength(1);
    expect(acoes[0].texto).toContain('Cobrar retorno da proposta');
    expect(acoes[0].texto).toContain('parado há 5 dias');
    expect(acoes[0].taskId).toBe('tarefa-1');
  });
  it('lead só parado e tarefa sem lead também são uma ação cada', () => {
    const parado = { ...data.leads[3], nextDate: '2026-12-20', updatedAt: '2026-12-10T10:00:00.000Z' };
    const semLead = { ...data.tasks[0], id: 'minha', leadId: '', title: 'Ligar para a imobiliária' };
    const acoes = buildTodayActions({ ...data, leads: [parado], tasks: [semLead] }, '2026-12-14');
    expect(acoes).toHaveLength(2);
    expect(acoes[0].texto).toContain('Ligar para a imobiliária');
    expect(acoes[1].texto).toContain('parado há 4 dias');
    expect(acoes[1].taskId).toBe('');
  });
  it('duas tarefas do mesmo cliente não duplicam o cliente', () => {
    const extra = { ...data.tasks[0], id: 'extra', date: '2026-12-13' };
    const acoes = buildTodayActions({ ...data, tasks: [...data.tasks, extra] }, '2026-12-14');
    expect(acoes.filter((a) => a.leadId === 'lead-2')).toHaveLength(1);
    expect(acoes[0].texto).toContain('+1 tarefa(s) deste cliente');
  });
});

describe('exemplos do gratuito não envelhecem (auditoria 27/12, achado 7)', () => {
  const velho = seedData(new Date(2026, 11, 22, 10)); // gravado em 22/12
  const hoje = new Date(2026, 11, 27, 10);
  it('exemplo intacto ganha datas relativas a hoje', () => {
    const fresco = refreshSeedDates(velho, hoje);
    expect(fresco.tasks.map((t) => t.date)).toEqual(seedData(hoje).tasks.map((t) => t.date));
    expect(fresco.leads.map((l) => l.nextDate)).toEqual(seedData(hoje).leads.map((l) => l.nextDate));
    expect(buildTodayActions(fresco, '2026-12-27')).toHaveLength(3);
    expect(fresco.exemplo).toBe(true);
  });
  it('dado próprio e exemplo editado nunca são tocados', () => {
    const meu = { ...velho.leads[0], id: 'meu-lead', name: 'Cliente Real', nextDate: '2026-12-20' };
    const editado = { ...velho.leads[1], name: 'Carlos Editado' };
    const concluida = { ...velho.tasks[0], status: 'resolvida' as const, completedAt: '2026-12-23T10:00:00.000Z' };
    const misto = { ...velho, brokerName: 'Francisco', leads: [meu, editado, ...velho.leads.slice(2)], tasks: [concluida, ...velho.tasks.slice(1)] };
    const fresco = refreshSeedDates(misto, hoje);
    expect(fresco.brokerName).toBe('Francisco');
    expect(fresco.leads[0]).toEqual(meu);
    expect(fresco.leads[1]).toEqual(editado);
    expect(fresco.tasks[0]).toEqual(concluida);
    expect(fresco.tasks[1].date).toBe('2026-12-26'); // exemplo intacto renova
  });
  it('exemplo:false e legado misto sem marca ficam como estão', () => {
    expect(refreshSeedDates({ ...velho, exemplo: false }, hoje).tasks[0].date).toBe(velho.tasks[0].date);
    const legadoMisto = { ...velho, exemplo: undefined, leads: [...velho.leads, { ...velho.leads[0], id: 'meu' }] };
    expect(refreshSeedDates(legadoMisto, hoje).tasks[0].date).toBe(velho.tasks[0].date);
    const legadoSoExemplo = refreshSeedDates({ ...velho, exemplo: undefined }, hoje);
    expect(legadoSoExemplo.exemplo).toBe(true);
    expect(legadoSoExemplo.tasks[0].date).toBe('2026-12-25');
  });
});

describe('formatação pt-BR', () => {
  it('moeda com espaço comum depois de R$', () => {
    expect(money(1250)).toBe('R$ 1.250,00');
    expect(money(1250)).not.toContain('\u00a0');
  });
  it('data por extenso com dia e mês minúsculos', () => {
    expect(dataPorExtenso(new Date(2026, 11, 28))).toBe('segunda-feira, 28 de dezembro de 2026');
  });
});
