"use client";

type Props = {
  valor: number;
  onChange: (v: number) => void;
  min?: number;
  pequeno?: boolean;
};

export default function Quantidade({ valor, onChange, min = 0, pequeno }: Props) {
  const tam = pequeno ? "w-8 h-8 text-base" : "w-10 h-10 text-lg";
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, valor - 1))}
        className={`${tam} rounded-full border-2 border-cafe/20 font-bold hover:bg-creme-escuro disabled:opacity-30`}
        disabled={valor <= min}
        aria-label="Diminuir"
      >
        −
      </button>
      <span className="min-w-6 text-center font-extrabold">{valor}</span>
      <button
        type="button"
        onClick={() => onChange(valor + 1)}
        className={`${tam} rounded-full bg-cafe text-creme font-bold hover:bg-cafe-claro`}
        aria-label="Aumentar"
      >
        +
      </button>
    </div>
  );
}
