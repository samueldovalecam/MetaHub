// Resumo semanal por e-mail (toda segunda, chamado pelo pg_cron).
//
// Segurança: só roda com o cabeçalho x-cron-token igual ao código guardado em
// private.cron_tokens (o agendador lê de lá). Deploy com "Verify JWT" desligado.
// Secrets necessários: RESEND_API_KEY (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
// já vêm do Supabase).
//
// Corpo opcional: { "user_id": "<uuid>" } envia só para esse usuário (teste).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const APP_URL = "https://www.supgest.com/app";
const FROM = "Supgest <nao-responda@supgest.com>";

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

type Unit = "currency" | "percent" | "number";

const DIA = 86400000;
const hojeBR = () => {
  // Data de hoje em Brasília (UTC-3), à meia-noite UTC para comparar datas AAAA-MM-DD.
  const agora = new Date(Date.now() - 3 * 3600000);
  return Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate());
};
const dataMs = (iso: string) => {
  const [a, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(a, m - 1, d);
};
const fmtData = (iso: string) => {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}`;
};
const fmt = (v: number, unit: Unit) => {
  if (unit === "currency") return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  if (unit === "percent") return `${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
  return v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
};
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const VERDE = "#15803d";
const AMARELO = "#b45309";
const VERMELHO = "#b91c1c";

// Mesma regra e mesmas frases do cartão no app (components/IndicatorCard.tsx e
// lib/indicatorStatus.ts): o prazo é a data da última tarefa e o ritmo segue o
// plano (até hoje, o número deveria ter subido o que as tarefas vencidas prometiam).
function situacao(ind: any, estimado: number, previsto: number, hoje: number) {
  const unit = ind.unit as Unit;
  const inicial = Number(ind.initial_value);
  const meta = Number(ind.target_value);
  const total = meta - inicial;
  const direcao = total >= 0 ? 1 : -1;
  const acoes = ind.actions ?? [];
  const progresso = total === 0 ? 1 : (estimado - inicial) / total;
  if (progresso >= 1) return { texto: "Meta batida!", cor: VERDE, prazo: null as string | null };

  const datas = acoes.map((a: any) => a.deadline).filter(Boolean).sort();
  if (!datas.length) return { texto: "Ainda sem tarefas anotadas.", cor: AMARELO, prazo: null };
  const prazo: string = datas[datas.length - 1];

  const pendentes = acoes.filter((a: any) => !a.completed);
  const vencidas = acoes.filter((a: any) => a.deadline && dataMs(a.deadline) < hoje);
  const vencidasPendentes = vencidas.filter((a: any) => !a.completed).length;
  const temResultado = (ind.indicator_measurements ?? []).length > 0;
  const tarefasNaoDeram = temResultado && (previsto - estimado) * direcao > 0;

  if (hoje > dataMs(prazo)) {
    return pendentes.length === 0
      ? { texto: `O prazo acabou. As tarefas feitas deveriam ter trazido ${fmt(previsto, unit)}, mas está em ${fmt(estimado, unit)}.`, cor: VERMELHO, prazo }
      : { texto: "O prazo acabou e ainda tem tarefa por fazer.", cor: VERMELHO, prazo };
  }

  const esperado = inicial + vencidas.reduce((s: number, a: any) => s + Number(a.contribution), 0);
  const abaixo = (esperado - estimado) * direcao > Math.abs(total) * 0.02;
  if (abaixo) {
    return vencidasPendentes > 0
      ? { texto: vencidasPendentes === 1 ? "Tem 1 tarefa atrasada." : `Tem ${vencidasPendentes} tarefas atrasadas.`, cor: AMARELO, prazo }
      : { texto: `As tarefas feitas deveriam ter trazido ${fmt(previsto, unit)}, mas está em ${fmt(estimado, unit)}.`, cor: AMARELO, prazo };
  }
  if (tarefasNaoDeram) {
    return { texto: `As tarefas feitas deveriam ter trazido ${fmt(previsto, unit)}, mas está em ${fmt(estimado, unit)}.`, cor: AMARELO, prazo };
  }

  const pendenteContrib = pendentes.reduce((s: number, a: any) => s + Number(a.contribution), 0);
  if ((meta - estimado - pendenteContrib) * direcao > 0) {
    return { texto: "As tarefas anotadas não bastam para chegar na meta.", cor: AMARELO, prazo };
  }
  return { texto: "Dentro do plano: as tarefas planejadas trazem o resultado esperado.", cor: VERDE, prazo };
}

function montarEmail(nome: string, indicadores: any[]) {
  const hoje = hojeBR();
  let totalAtrasadas = 0;
  let totalSemana = 0;

  const blocos = indicadores.map((ind) => {
    const unit = ind.unit as Unit;
    const acoes = ind.actions ?? [];
    const concluidas = acoes.filter((a: any) => a.completed).reduce((s: number, a: any) => s + Number(a.contribution), 0);
    const medicoes = [...(ind.indicator_measurements ?? [])].sort((a: any, b: any) =>
      b.measured_at.localeCompare(a.measured_at) || b.created_at.localeCompare(a.created_at));
    const previsto = Number(ind.initial_value) + concluidas;
    // Para o ritmo: o resultado anotado ou, sem anotação, a estimativa pelas tarefas feitas (como no app).
    const estimado = medicoes.length ? Number(medicoes[0].value) : previsto;
    // Número mostrado: só o real (o último anotado) ou o ponto de partida.
    const real = medicoes.length ? Number(medicoes[0].value) : Number(ind.initial_value);
    const r = situacao(ind, estimado, previsto, hoje);
    const ultimaMedicao = medicoes.length ? dataMs(medicoes[0].measured_at) : null;
    const pedirResultado = r.texto !== "Meta batida!" && acoes.some((a: any) => a.completed) &&
      (ultimaMedicao === null || hoje - ultimaMedicao >= 7 * DIA);
    const pendentes = acoes.filter((a: any) => !a.completed && a.deadline);
    const atrasadas = pendentes.filter((a: any) => dataMs(a.deadline) < hoje);
    const semana = pendentes.filter((a: any) => dataMs(a.deadline) >= hoje && dataMs(a.deadline) <= hoje + 7 * DIA);
    totalAtrasadas += atrasadas.length;
    totalSemana += semana.length;

    const lista = (titulo: string, itens: any[], cor: string) =>
      itens.length
        ? `<p style="margin:10px 0 4px;font-size:13px;color:${cor};font-weight:600">${titulo}</p>
           <ul style="margin:0;padding-left:18px;font-size:13px;color:#374151">
             ${itens.slice(0, 5).map((a: any) =>
               `<li>${esc(a.title)} <span style="color:#6b7280">· ${esc(a.responsible || "")} · ${fmtData(a.deadline)}</span></li>`).join("")}
           </ul>`
        : "";

    return `
      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px;margin:0 0 12px">
        <div style="font-size:16px;font-weight:700;color:#111827">${esc(ind.title)}</div>
        <div style="margin-top:4px;font-size:14px;color:#374151">
          <b>${fmt(real, unit)}</b> de ${fmt(Number(ind.target_value), unit)}
          ${r.prazo ? ` · <span style="color:${r.cor === VERMELHO ? VERMELHO : "#111827"}">Prazo: ${fmtData(r.prazo)}</span>` : ""}
        </div>
        <div style="margin-top:8px;font-size:13px;color:${r.cor};font-weight:600">${r.texto}</div>
        ${pedirResultado ? `<div style="margin-top:4px;font-size:13px;color:#4b5563">Anote o resultado desta semana para saber se as tarefas estão funcionando.</div>` : ""}
        ${lista(`${atrasadas.length} tarefa(s) atrasada(s)`, atrasadas, "#b91c1c")}
        ${lista("Para esta semana", semana, "#1d4ed8")}
      </div>`;
  });

  const resumo = totalAtrasadas
    ? `Você tem <b>${totalAtrasadas} tarefa(s) atrasada(s)</b> e ${totalSemana} para esta semana.`
    : totalSemana
      ? `Você tem <b>${totalSemana} tarefa(s)</b> para esta semana.`
      : "Nenhuma tarefa atrasada. Aproveite para anotar os resultados da semana.";

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111827">
    <h2 style="margin:0 0 4px">Seu resumo da semana</h2>
    <p style="margin:0 0 20px;color:#4b5563">Olá${nome ? `, ${esc(nome)}` : ""}! ${resumo}</p>
    ${blocos.join("")}
    <p style="margin:24px 0">
      <a href="${APP_URL}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">Abrir o Supgest</a>
    </p>
    <p style="font-size:12px;color:#9ca3af">
      Você recebe este resumo toda segunda-feira. Para parar de receber, desligue em Minha conta no Supgest.
    </p>
  </div>`;

  const assunto = totalAtrasadas
    ? `Supgest: ${totalAtrasadas} tarefa(s) atrasada(s) esta semana`
    : "Supgest: seu resumo da semana";
  return { html, assunto };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const token = req.headers.get("x-cron-token") ?? "";
  const { data: valido } = await supabase.rpc("cron_token_valido", { p_name: "resumo-semanal", p_token: token });
  if (!valido) return new Response("Unauthorized", { status: 401 });
  if (!RESEND_API_KEY) return new Response("RESEND_API_KEY não configurada", { status: 500 });

  let userId: string | null = null;
  try {
    const body = await req.json();
    userId = typeof body?.user_id === "string" ? body.user_id : null;
  } catch { /* corpo vazio */ }

  const { data: destinatarios, error } = await supabase.rpc("resumo_semanal_destinatarios", { p_user_id: userId });
  if (error) return new Response(`Erro ao listar destinatários: ${error.message}`, { status: 500 });

  const resultado = { enviados: 0, falhas: [] as string[] };

  for (const d of destinatarios ?? []) {
    const { data: indicadores } = await supabase
      .from("indicators")
      .select("*, actions(*), indicator_measurements(*)")
      .eq("user_id", d.id)
      .order("created_at", { ascending: true });
    if (!indicadores?.length) continue;

    const { html, assunto } = montarEmail(d.full_name ?? "", indicadores);
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [d.email], subject: assunto, html }),
    });
    if (resp.ok) resultado.enviados++;
    else resultado.falhas.push(`${d.id}: ${resp.status} ${await resp.text()}`);

    // Limite do Resend: poucas requisições por segundo.
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log("Resumo semanal:", JSON.stringify(resultado));
  return new Response(JSON.stringify(resultado), { headers: { "Content-Type": "application/json" } });
});
