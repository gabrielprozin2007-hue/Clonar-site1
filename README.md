# Rufino Store

Loja responsiva com busca, filtros por categoria e carrinho salvos no navegador. O catálogo tem 20 produtos, cada um por R$ 1,00.

## Como abrir

Abra `index.html` no navegador. Não é necessário instalar dependências.

## Pix

O checkout gera um código Pix copia e cola para o total do carrinho, usando a chave configurada em `pix.js`. Isso inicia uma transferência Pix real, não um pagamento de sandbox, e a chave fica pública no JavaScript entregue ao navegador. A página estática não usa um gateway, não confirma recebimentos e não processa pedidos; verifique o pagamento diretamente na conta recebedora antes de qualquer entrega.

Para confirmação automática e gestão de pedidos, integre um provedor de pagamentos por meio de um backend seguro. Nunca coloque credenciais de gateway no JavaScript público.

As fotos dos produtos e as fontes personalizadas usam recursos externos; sem conexão, a loja exibe ilustrações de apoio.
