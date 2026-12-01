/* Cliente mínimo da API GraphQL da Autentique. Só servidor: usa o token.
   Docs: https://docs.autentique.com.br/api/ (POST v2/graphql, Bearer token).
   AUTENTIQUE_SANDBOX=1 manda os documentos como teste: não gastam a cota,
   mas a Autentique os apaga em alguns dias. */

const URL_API = 'https://api.autentique.com.br/v2/graphql';

function token() {
  const t = process.env.AUTENTIQUE_TOKEN;
  if (!t) throw new Error('A assinatura eletrônica ainda não está configurada (falta AUTENTIQUE_TOKEN na Vercel).');
  return t;
}

export const emSandbox = () => process.env.AUTENTIQUE_SANDBOX === '1';

async function chamar(corpo, cabecalhos = {}) {
  const r = await fetch(URL_API, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token(), ...cabecalhos },
    body: corpo,
    cache: 'no-store',
  });
  const json = await r.json().catch(() => null);
  if (!r.ok || !json || json.errors?.length) {
    // A mensagem da Autentique vai para o log; a tela recebe uma frase nossa.
    console.error('autentique', r.status, JSON.stringify(json?.errors ?? json));
    throw new Error('A plataforma de assinatura recusou o pedido. Tente de novo em instantes.');
  }
  return json.data;
}

/** Envia o PDF para assinatura. Devolve o id do documento na Autentique. */
export async function enviarParaAssinatura({ nome, pdf, signatarios }) {
  const query = `mutation ($document: DocumentInput!, $signers: [SignerInput!]!, $file: Upload!) {
    createDocument(sandbox: ${emSandbox()}, document: $document, signers: $signers, file: $file) { id }
  }`;
  const forma = new FormData();
  forma.append('operations', JSON.stringify({
    query,
    variables: { document: { name: nome }, signers: signatarios.map((email) => ({ email, action: 'SIGN' })), file: null },
  }));
  forma.append('map', JSON.stringify({ file: ['variables.file'] }));
  forma.append('file', new Blob([pdf], { type: 'application/pdf' }), 'contrato.pdf');
  const data = await chamar(forma);
  return data.createDocument.id;
}

/** Situação de um documento: assinado por todos, recusado por alguém, ou ainda aberto. */
export async function lerDocumento(id) {
  // O id vai literal, como no exemplo da documentação (o tipo do argumento
  // não está documentado). Conferido antes para nunca injetar texto na query.
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(String(id))) throw new Error('Documento de assinatura inválido.');
  const query = `query { document(id: "${id}") {
    files { signed }
    signatures { email signed { created_at } rejected { created_at } }
  } }`;
  const data = await chamar(JSON.stringify({ query }), { 'Content-Type': 'application/json' });
  const assinaturas = data.document?.signatures ?? [];
  return {
    recusado: assinaturas.some((s) => s.rejected),
    assinado: assinaturas.length > 0 && assinaturas.every((s) => s.signed),
    pendentes: assinaturas.filter((s) => !s.signed && !s.rejected).map((s) => s.email),
    arquivoAssinado: data.document?.files?.signed ?? null,
  };
}
