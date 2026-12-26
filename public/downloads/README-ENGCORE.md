# ENG-CORE TITAN — Guía rápida

Estación científica TUI/CLI con cero dependencias externas (Python 3.10+ stdlib).

## Uso inmediato

    python engcore.py
    python engcore.py --self-test

## Compilar a ejecutable nativo (.exe)

    pip install pyinstaller
    pyinstaller --onefile --console --name engcore engcore.py

Binario generado en dist/engcore.exe (Windows) o dist/engcore (Linux/macOS).

## 6 Suites incluidas (16 motores)

1. Control & Automática: Routh-Hurwitz (casos singulares), polos Aberth-Ehrlich, 2º orden ASCII y PID Tustin (exporta pid_controller.h y pid_verify.m).
2. Robótica & Mecánica: DH N-DOF, IK 3-DOF + Jacobiano y dimensionamiento de actuadores/reductora.
3. Electrotecnia (REBT): Fasores 3Φ desequilibrados, líneas ITC-BT-19 y condensadores cos φ (Y/Δ).
4. Electrónica & Digital: Sintetizador E12/E24/E96 (1/2/3 resistencias), filtros Bode ASCII y Quine-McCluskey (1-5 variables).
5. Informática & Redes: VLSM/CIDR con exportación CSV, inspector IEEE-754 (Float32/64) y auditor TCP concurrente.
6. Cálculo Numérico & SPC: Regresión polinómica (Gauss pivoteo parcial) con gráfica ASCII y capacidad Cp/Cpk/Sigma.
