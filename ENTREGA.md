# Entrega — CRM corretor imobiliário gratuito

Protótipo local criado em `~/workspace/crm-corretor`, sem publicar.

## Incluído

- PWA instalável para celular, tablet e computador, com manifest, ícones e service worker.
- Tela principal de alertas: atrasadas, hoje, leads parados, sem próxima ação e comissão prevista.
- Leads dinâmicos em funil com busca, filtros, histórico, próxima ação e WhatsApp por etapa.
- Agenda com tarefas/visitas/retornos, conclusão, reabertura e grupos por prazo.
- Notificação visual interna e Notification API opcional com autorização do usuário.
- Imóveis, status, preço e comissão percentual/estimada.
- Relatório resolvido x pendente, atrasadas, conversão, etapas, comissão fechada/prevista, impressão/PDF e CSV.
- Dados locais, backup JSON exportar/importar, CSV, exemplos restauráveis e apagar tudo.

## Verificação

- `npm test`: 6/6 testes aprovados.
- `npm run build`: compilou com sucesso.
- Pacote: `~/workspace/crm-corretor.zip`, sem `node_modules` e sem `dist`.

## Não incluído nesta fase

- Publicação, login, nuvem, sincronização entre aparelhos, push por servidor, loja de aplicativos e cobrança.
