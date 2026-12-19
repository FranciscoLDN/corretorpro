# ImobPro do Corretor — gratuito (Tá ConferidoPro)

CRM local para corretor imobiliário autônomo, instalável como PWA em celular, tablet e computador. Layout limpo nas cores da demonstração ImobPro Imobiliária (navy + check verde), menu lateral no computador e menu inferior no celular.

## O que já funciona

- Tela principal com alertas do que ficou para trás: tarefas atrasadas, compromissos de hoje, leads parados e sem próxima ação.
- Leads dinâmicos em funil: Novo, Contato, Visita, Proposta, Negociação, Fechado e Perdido.
- Arrastar cartão entre etapas no computador ou trocar etapa pelo seletor no celular.
- Agenda com atrasadas, hoje, amanhã, próximos dias e resolvidas recentes.
- Notificação visual no aplicativo e notificação do navegador/aparelho quando o usuário autoriza.
- Imóveis com preço, status, quartos e percentual de comissão.
- Comissão prevista e fechada calculada pelo imóvel vinculado ou orçamento do lead.
- WhatsApp com mensagem pronta conforme a etapa do lead.
- Relatório resolvido x pendente por 7, 30, 90 dias ou todo o período, com impressão/PDF e CSV de leads.
- Dados locais no navegador, backup JSON exportável/importável e restauração de exemplos.

## Rodar localmente

```bash
npm install
npm run dev
```

## Testes e build

```bash
npm test
npm run build
```

## Instalação como aplicativo

- Android: Chrome → três pontos → Instalar app.
- iPhone/iPad: Safari → Compartilhar → Adicionar à Tela de Início.
- Computador: Chrome/Edge → ícone de instalar na barra de endereço.

## Limites do protótipo

- Sem login e sem sincronização entre aparelhos: cada aparelho tem seus dados locais.
- Notificação depende de autorização e do navegador/sistema; não há servidor de push.
- Para produto comercial, próximo passo é conta do corretor, nuvem, sincronização, recuperação de senha e página pública de cadastro/teste.

## Auditoria 2026-12-19 — aviso de dados de exemplo
- Primeiro acesso mostra aviso claro no topo: os clientes/imóveis/tarefas (inclusive "atrasados") são de exemplo, com botão **Apagar exemplos e começar** (remove só os registros de exemplo, preserva qualquer dado próprio) e **Entendi, manter por enquanto**.
- Quem já cadastrou dados próprios não vê o aviso (dados antigos sem a marca só contam como exemplo se forem apenas os registros iniciais) e nada é apagado automaticamente.
- Notificação de pendências não dispara para dado de exemplo.
- Cache `imobpro-2026-12-19-06-aviso-exemplos`.
