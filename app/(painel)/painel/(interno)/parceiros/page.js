import { criarClienteServidor } from '@/lib/supabase/servidor.js';
import { exigirUsuario } from '@/lib/sessao.js';
import { lerParceiros } from '@/lib/parceiros.js';
import { somarComissoes } from '@/lib/comissao.js';
import ListaParceiros from '@/components/painel/ListaParceiros.js';
import FormParceiro from '@/components/painel/FormParceiro.js';
import Numero from '@/components/painel/NumeroParceiro.js';

// Página de usuário logado: lê cookie de sessão, nada aqui pode ser
// pré-renderizado. Rota bloqueante é o comportamento correto.
export const instant = false;

export const metadata = { title: 'Parceiros — Painel ONEfive' };

const real = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 });

export default async function PaginaParceiros() {
  const cliente = await criarClienteServidor();
  await exigirUsuario(cliente);

  const parceiros = await lerParceiros(cliente);
  const linhas = parceiros.map((p) => ({
    id: p.id, nome: p.nome, tipo: p.tipo, vinculo: p.vinculo, percentual_padrao: p.percentual_padrao,
    negocios: p.vinculos.length,
    aPagar: somarComissoes(p.vinculos.map((v) => v.comissao)).aPagar,
  }));
  const total = somarComissoes(parceiros.flatMap((p) => p.vinculos.map((v) => v.comissao)));

  return (
    <main className="pn-tela">
      <div className="pn-barra">
        <div>
          <h1>Parceiros</h1>
          <p className="pa-nota">Cadastros, negócios indicados e comissões.</p>
        </div>
        <FormParceiro />
      </div>

      <div className="pa-numeros pa-numeros--tres">
        <Numero rotulo="Parceiros cadastrados" valor={parceiros.length} />
        <Numero rotulo="Comissão a pagar agora" valor={real(total.aPagar)} escuro />
        <Numero rotulo="Comissão paga" valor={real(total.paga)} />
      </div>

      <ListaParceiros linhas={linhas} />
    </main>
  );
}
