-- Adicionar coluna invoice_url na tabela revenues
ALTER TABLE revenues ADD COLUMN invoice_url TEXT;

COMMENT ON COLUMN revenues.invoice_url IS 'URL do link da Nota Fiscal';