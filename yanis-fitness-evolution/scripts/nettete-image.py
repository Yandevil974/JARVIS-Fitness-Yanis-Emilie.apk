#!/usr/bin/env python3
"""Mesure la netteté d'une image (variance du laplacien, en niveaux de gris).

Sert après chaque retouche : une image rééditée plusieurs fois perd sa netteté.
Le repère est l'image de référence non retouchée. Si le score descend de plus de
5 % sous celui de la référence, l'image est à refaire depuis la référence et non
à retoucher encore.

Usage : python3 scripts/nettete-image.py reference.jpg candidat1.jpg ...
Dépendance : pillow (pip install pillow).
"""
import statistics
import sys

from PIL import Image, ImageFilter

LAPLACE = [0, 1, 0, 1, -4, 1, 0, 1, 0]


def nettete(chemin: str) -> float:
    image = Image.open(chemin).convert("L")
    bords = image.filter(ImageFilter.Kernel((3, 3), LAPLACE, scale=1))
    return round(statistics.pvariance(list(bords.getdata())), 1)


def main(chemins: list[str]) -> int:
    if not chemins:
        print(__doc__)
        return 2
    reference = nettete(chemins[0])
    print(f"{chemins[0]} : {reference} (référence)")
    for chemin in chemins[1:]:
        score = nettete(chemin)
        ecart = (score - reference) / reference * 100
        verdict = "OK" if score >= reference * 0.95 else "À REFAIRE depuis la référence"
        print(f"{chemin} : {score} ({ecart:+.1f} %) → {verdict}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
