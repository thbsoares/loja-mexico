# Loja México — CasaConfort MX (protótipo)

Loja em espanhol mexicano para testar e-commerce no México (público geral e 50+), pagamento somente OXXO + SPEI via XPag, sem cartão e sem pagamento na entrega.

## Estado

Protótipo navegável em arquivo único (`index.html`, export do artifact `loja-mexico-paginas-de-venda`):

- Home por categorias: Cocina / Limpieza / Confort
- Página de venda por item (6 itens): air fryer 7L, licuadora profesional, robot aspiradora Xiaomi, almofada cervical, massageador shiatsu e palmilhas
- Preços médios provisórios em MXN, marca CasaConfort MX provisória (ainda não checada)
- Order bump no checkout e upsell antes do pagamento, tudo numa cobrança única
- Checkout **simulado**: referência OXXO/CLABE de exemplo, nenhum pagamento real

## Próximos passos

1. Tabela do fornecedor no México (modelos, preços, garantia) e preços finais
2. Nome/marca definitivo checado (uso existente, handle, domínio)
3. Servidor de pedidos + integração XPag por API (sandbox primeiro): `POST /cashin`, webhook de confirmação, chaves só pelo cofre seguro — nunca neste repo
4. Hospedagem e domínio próprios; testes Meta + Google com teto aprovado

Sem segredos neste repositório. Nada publicado ainda.
