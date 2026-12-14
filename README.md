# Rufino Store

Loja responsiva com busca, filtros por categoria e carrinho salvos no navegador. O catálogo tem 20 produtos, cada um por R$ 1,00.

## Como abrir

Abra `index.html` no navegador. Não é necessário instalar dependências.

## Pix

O botão de Pix direto gera um código copia e cola para o total do carrinho, usando a chave configurada em `pix.js`. Isso inicia uma transferência Pix real, não um pagamento de sandbox, e a chave fica pública no JavaScript entregue ao navegador. A loja não confirma recebimentos nem processa pedidos; verifique o pagamento diretamente na conta recebedora antes de qualquer entrega.

## Mercado Pago Checkout Pro (sandbox)

Checkout Pro é a opção recomendada para esta vitrine: o Mercado Pago hospeda o pagamento, e o token privado fica na função serverless `api/create-payment.js`. A função aceita apenas tokens de teste com prefixo `TEST-`, valida os produtos no servidor e define o preço de cada unidade como R$ 1,00. Ela redireciona para `sandbox_init_point`; nenhuma credencial é enviada ao navegador.

### Configuração

1. No [painel de desenvolvedores do Mercado Pago](https://www.mercadopago.com.br/developers/panel), entre na sua conta e crie uma aplicação chamada **Rufino Store** para **pagamentos online / Checkout Pro**. Se já tiver uma aplicação apropriada, pode reutilizá-la.
2. Na aplicação, abra **Credenciais de teste** e copie o **Access Token de teste**. Ele deve começar com `TEST-`; não use credenciais de produção.
3. Na [Vercel](https://vercel.com/new), importe `gabrielprozin2007-hue/Clonar-site1`. Use **Other** como preset, sem comando de build e com a raiz do projeto como diretório.
4. Em **Project Settings → Environment Variables**, crie `MP_ACCESS_TOKEN` e cole o token de teste como valor. A variável é secreta: não a adicione ao GitHub, ao HTML ou ao JavaScript.
5. Faça o deploy (ou redeploy) e abra a URL `*.vercel.app`. Adicione produtos ao carrinho, escolha **Testar checkout Mercado Pago** e conclua usando uma conta compradora de teste e os meios de pagamento de sandbox indicados no painel Mercado Pago.

Não consigo criar a aplicação dentro da sua conta Mercado Pago ou Vercel sem você entrar nos respectivos painéis; não compartilhe senha ou token. O checkout sandbox não representa uma venda real nem confirma pedidos. O Pix direto continua separado e é uma transferência real. GitHub Pages não executa funções serverless, então o endpoint de pagamento só funciona na Vercel.

As fotos dos produtos e as fontes personalizadas usam recursos externos; sem conexão, a loja exibe ilustrações de apoio.
