/* Standby: o lead fica na etapa dele, mas sai do funil até a data de retomada.
   Puro: lido pela tela e pelo servidor. Datas em 'AAAA-MM-DD', que comparam
   certo como texto. */

const MAX_DIAS = 365;
const dia = 86400000;

/** Está pausado hoje? Na data de retomada ele já volta para o funil. */
export function emStandby(negocio, hoje) {
  return Boolean(negocio?.standby_ate) && negocio.standby_ate > hoje;
}

/** Voltou do standby e ninguém mexeu nele desde então: pede retomada. */
export function pedeRetomada(negocio, hoje) {
  const ate = negocio?.standby_ate;
  if (!ate || ate > hoje) return false;
  const ultimo = negocio?.ultimoEm ? String(negocio.ultimoEm).slice(0, 10) : null;
  return !ultimo || ultimo < ate;
}

/** Confere motivo e data vindos do navegador antes de gravar. */
export function validarStandby(dados, hoje) {
  const motivo = String(dados?.motivo ?? '').trim();
  if (!motivo) return { ok: false, motivo: 'Diga por que o lead está em standby.' };
  if (motivo.length > 200) return { ok: false, motivo: 'Motivo com no máximo 200 caracteres.' };

  const ate = String(dados?.ate ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ate) || Number.isNaN(Date.parse(ate))) {
    return { ok: false, motivo: 'Escolha a data de retomada.' };
  }
  if (ate <= hoje) return { ok: false, motivo: 'A retomada precisa ser depois de hoje.' };
  if ((Date.parse(ate) - Date.parse(hoje)) / dia > MAX_DIAS) {
    return { ok: false, motivo: 'Standby de no máximo um ano. Depois disso, é caso de Perdido.' };
  }
  return { ok: true, valor: { standby_motivo: motivo, standby_ate: ate } };
}
