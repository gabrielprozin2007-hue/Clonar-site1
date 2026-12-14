# Rufino Store

Loja responsiva com busca, filtros por categoria e carrinho salvos no navegador. O catálogo tem 20 produtos, cada um por R$ 1,00.

## Como abrir

Abra `index.html` no navegador. Não é necessário instalar dependências.

## Pix

O botão de Pix direto gera um código copia e cola para o total do carrinho, usando a chave configurada em `pix.js`. Isso inicia uma transferência Pix real, não um pagamento de sandbox, e a chave fica pública no JavaScript entregue ao navegador. A loja não confirma recebimentos nem processa pedidos; verifique o pagamento diretamente na conta recebedora antes de qualquer entrega.

## Mercado Pago Sandbox

O botão de checkout usa a função serverless `api/create-payment.js`, disponível quando o projeto é implantado na Vercel. A função só aceita tokens de teste com prefixo `TEST-`, calcula o total no servidor a R$ 1,00 por unidade e só devolve o link `sandbox_init_point`; não envia credenciais ao navegador.

Para ativar o sandbox:

1. Importe este repositório como um projeto na Vercel.
2. Em **Settings → Environment Variables**, configure `MP_ACCESS_TOKEN` com o access token de teste do Mercado Pago. Não use um token de produção.
3. Faça um novo deploy e use a URL da Vercel para testar o checkout com um usuário comprador de teste do Mercado Pago. O GitHub Pages não executa funções de servidor; o botão do gateway não funciona no domínio `github.io`.

O checkout sandbox não confirma pedidos nem representa uma venda real. O Pix direto continua sendo uma transferência real. Guarde o token apenas nas variáveis de ambiente da Vercel; não o envie por chat nem o coloque no repositório ou no JavaScript público.

As fotos dos produtos e as fontes personalizadas usam recursos externos; sem conexão, a loja exibe ilustrações de apoio.
