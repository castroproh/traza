"""Punto de entrada del simulador.

Uso:
    python -m analysis.simulator
    python -m analysis.simulator --sessions 20 --seed 2026 --output analysis/simulator/outputs
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from .bank import bank_summary, load_bank
from .experiments import experiment_suite
from .reporting import write_all

DEFAULT_OUTPUT = Path(__file__).with_name("outputs")


def main() -> int:
    parser = argparse.ArgumentParser(description="Simulador de estudiantes sintéticos de TRAZA")
    parser.add_argument("--sessions", type=int, default=20, help="Sesiones por perfil (por defecto 20).")
    parser.add_argument("--seed", type=int, default=2026, help="Semilla base (por defecto 2026).")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Directorio de salida.")
    parser.add_argument("--quiet", action="store_true", help="No imprime el resumen por consola.")
    args = parser.parse_args()

    if args.sessions < 1:
        parser.error("--sessions debe ser al menos 1")

    bank = load_bank()
    results = experiment_suite(bank, sessions=args.sessions, seed=args.seed)
    outputs = write_all(results, args.output)

    if not args.quiet:
        print("Banco:", json.dumps(bank_summary(bank), ensure_ascii=False))
        for result in results:
            overall = result.metrics["overall"]
            print(
                f"  {result.name}: {overall['sessions']} sesiones, "
                f"resolución {overall['resolution_rate']:.2%}, "
                f"exactitud* {overall['identification_accuracy']:.2%}, "
                f"micropruebas medias {overall['microtests_mean']:.2f}"
            )
        print("Salidas:")
        for key, value in outputs.items():
            if key == "charts":
                print(f"  gráficos: {len(value)} archivo(s) en {args.output / 'charts'}")
            else:
                print(f"  {key}: {value}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
