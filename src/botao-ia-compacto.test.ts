import { describe, expect, it } from 'vitest';
// @ts-expect-error sem @types/node neste projeto; vitest roda em Node
import { readFileSync } from 'node:fs';
import appFonte from './App.tsx?raw';
const cssIa = readFileSync(new URL('../public/assistente-ia-demo.css', import.meta.url), 'utf8');
import indexHtml from '../index.html?raw';
import sw from '../public/sw.js?raw';

// v13 (2026-12-28): botão flutuante largo "Analisar IA PRO 3" cobria
// WhatsApp/Salvar lead no modal de edição (print do Francisco).
// Agora é igual ao ContemplaPro ativo — ícone + "IA" + selo — e
// recua/esconde com modal/formulário aberto, reaparecendo ao fechar.
// IA modelo só na demonstração; gratuito sem IA (preservado).
describe('v13: botão IA compacto que recua com modal aberto', () => {
  it('rótulo visível é só IA (ícone + IA + selo), nome completo no aria-label', () => {
    expect(appFonte).toContain('<IconeIa /> IA{alertCount > 0');
    expect(appFonte).toContain('aria-label="Abrir Analisar IA PRO de demonstração"');
    expect(appFonte).not.toContain('tcp-ia-spark">✦</span> Analisar IA PRO{alertCount');
  });

  it('recua com lead/tarefa/imóvel/painel IA abertos', () => {
    expect(appFonte).toContain(
      'const modalAberto = Boolean(editingLead || editingTask || editingProperty || iaAberta);',
    );
    expect(appFonte).toContain("modalAberto ? 'tcp-ia-botao tcp-ia-botao-recuado' : 'tcp-ia-botao'");
  });

  it('CSS esconde de verdade (opacity/visibility/pointer-events) + trava body:has', () => {
    expect(cssIa).toContain('.tcp-ia-botao-recuado');
    expect(cssIa).toContain('body:has(.modal-backdrop) .tcp-ia-botao');
    expect(cssIa).toContain('opacity:0;visibility:hidden;pointer-events:none');
  });

  it('IA só na demonstração: botão e painel atrás de DEMONSTRACAO', () => {
    expect(appFonte).toContain('{DEMONSTRACAO && (\n        <button type="button" className={modalAberto');
    expect(appFonte).toContain('{DEMONSTRACAO && iaAberta && (');
  });

  it('versão v13 no meta e cache novo no service worker', () => {
    expect(indexHtml).toContain('<meta name="versao" content="v13" />');
    expect(sw).toContain('imobpro-2026-12-28-15-botao-ia-compacto-v13');
  });
});
