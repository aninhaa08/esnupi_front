/**
 * Converte uma string de peso (ex: "12.50") para um número float seguro.
 * Trata valores nulos, indefinidos ou strings não numéricas.
 * @param weightStr A string contendo o peso.
 * @returns O peso como número float, ou 0 se a conversão falhar.
 */
export const parseWeightKg = (weightStr: string | null | undefined): number => {
  if (!weightStr) {
    return 0;
  }
  const trimmedStr = weightStr.trim();
  if (trimmedStr === "") {
    return 0;
  }

  const weight = parseFloat(trimmedStr);
  if (isNaN(weight)) {
    console.warn(`Não foi possível converter o peso: "${weightStr}". Retornando 0.`);
    return 0;
  }
  
  return weight;
};

/**
 * Formata um número de peso para a string "X.XX" para exibição.
 * @param weightNum O número de peso.
 * @returns A string formatada.
 */
export const formatWeightKg = (weightNum: number): string => {
    return weightNum.toFixed(2).replace('.', ',');
}

/** Converte um valor de input datetime-local (horário local) para ISO em UTC. */
export const localInputToIso = (value: string): string => new Date(value).toISOString();

/** Converte uma data ISO (UTC) para o valor de input datetime-local no horário local. */
export const isoToLocalInput = (iso: string): string => {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

/** Vazio vira null, para o backend receber campos opcionais como null. */
export const emptyToNull = (value: string | undefined): string | null => {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
}

/** Converte um id vindo de select (string) para número; vazio vira null. */
export const idOrNull = (value: string | undefined): number | null => {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : Number(trimmed);
}

export const labelFor = (
  options: { value: string | number; label: string }[],
  id: number | null | undefined,
): string => options.find((option) => option.value === id)?.label ?? '—';