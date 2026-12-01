-- O projeto não concede tabela nova ao time por padrão (ver 011_convite):
-- sem isto, parceiro e negocio_parceiro respondem "permission denied" mesmo
-- com a RLS certa. Aplicada logo depois da 012, em 01/12/2026.
grant select, insert, update, delete on public.parceiro, public.negocio_parceiro to authenticated;
