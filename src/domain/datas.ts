// Utilitários de data de calendário (sem fuso horário). Formato canônico: "AAAA-MM-DD".
// Tudo em UTC para evitar deslocamento por fuso/horário de verão.

export type DataISO = string;

const RE_ISO = /^\d{4}-\d{2}-\d{2}$/;

export function ehDataISO(s: unknown): s is DataISO {
  if (typeof s !== "string" || !RE_ISO.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function paraDate(iso: DataISO): Date {
  return new Date(iso + "T00:00:00Z");
}

export function deDate(d: Date): DataISO {
  return d.toISOString().slice(0, 10);
}

export function iso(ano: number, mes: number, dia: number): DataISO {
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export function somarDias(data: DataISO, n: number): DataISO {
  const d = paraDate(data);
  d.setUTCDate(d.getUTCDate() + n);
  return deDate(d);
}

/** b − a em dias. */
export function diferencaDias(a: DataISO, b: DataISO): number {
  return Math.round((paraDate(b).getTime() - paraDate(a).getTime()) / 86400000);
}

export function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

export function primeiroDiaMes(ano: number, mes: number): DataISO {
  return iso(ano, mes, 1);
}

export function ultimoDiaMes(ano: number, mes: number): DataISO {
  return iso(ano, mes, diasNoMes(ano, mes));
}

/** 0 = domingo … 6 = sábado */
export function diaSemana(data: DataISO): number {
  return paraDate(data).getUTCDay();
}

export const NOMES_DIA_SEMANA_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const NOMES_DIA_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const NOMES_MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** Serial do Excel (sistema 1900) → data ISO. */
export function serialExcelParaISO(serial: number): DataISO {
  const base = Date.UTC(1899, 11, 30);
  return deDate(new Date(base + Math.round(serial) * 86400000));
}

export function formatarBR(data: DataISO | null | undefined): string {
  if (!data) return "";
  const [a, m, d] = data.split("-");
  return `${d}/${m}/${a}`;
}

/** Data de hoje no fuso de Brasília (America/Sao_Paulo). */
export function hojeISO(agora: Date = new Date()): DataISO {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
  return partes; // en-CA já formata AAAA-MM-DD
}

export function mesDe(data: DataISO): { ano: number; mes: number } {
  return { ano: Number(data.slice(0, 4)), mes: Number(data.slice(5, 7)) };
}
