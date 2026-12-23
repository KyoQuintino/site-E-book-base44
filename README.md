# DigitalQuintino — site E-book Base44

Cópia de segurança do projeto DigitalQuintino criado no Base44.

## Conteúdo deste repositório

- `digitalquintino-source.tar.gz`: código-fonte completo e configurações do app (sem segredos, dependências instaladas ou build gerado).
- `public/capas/`: 49 capas otimizadas em WebP.
- `catalog/ebooks.json`: exportação dos registros de e-books, com títulos, preços, descrições, status e links de checkout disponíveis.

## Restaurar o código-fonte

Baixe e extraia `digitalquintino-source.tar.gz` na raiz de uma pasta de trabalho. As capas WebP estão na pasta `public/capas`.

```bash
npm ci
npx base44 login
npx base44 link
npm run build
npm run lint
```

O app depende do projeto Base44 original para autenticação, banco de dados e serviços hospedados. Este repositório é uma cópia do código e dos arquivos de imagem; não substitui uma exportação integral dos dados internos/usuários e dos arquivos privados hospedados pelo Base44.

## Segurança

Arquivos `.env`, tokens e credenciais não foram incluídos. Configure as credenciais localmente no ambiente de desenvolvimento, nunca no Git.
