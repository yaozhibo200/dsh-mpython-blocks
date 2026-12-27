"""Minimal `machine` shim for the DFRobot simulation (only what generated code imports)."""

from mpython import Pin, UART  # noqa: F401  (re-exported for `from machine import UART`)
