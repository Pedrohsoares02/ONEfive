-- Campos que o modelo do advogado (01/12/2026) pede na qualificação do
-- PARCEIRO: pessoa física — nacionalidade, estado civil, profissão; pessoa
-- jurídica — representante legal com CPF. Texto livre, protegidos como o
-- documento: só saem pelo "Revelar" e no PDF.
alter table public.parceiro
  add column qualificacao text,
  add column representante text;
