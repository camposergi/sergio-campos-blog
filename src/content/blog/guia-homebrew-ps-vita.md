---
title: "Guía: entorno de desarrollo para homebrew de PS Vita"
description: "Cómo configurar el toolchain VitaSDK y compilar tu primer homebrew para PS Vita."
date: 2026-12-15
category: "Homebrew de Sony"
tags: ["ps-vita", "homebrew", "guía", "vitasdk"]
type: guide
draft: false
---

# Entorno de desarrollo para homebrew de PS Vita

## Requisitos

- PS Vita con Henkaku/Enso instalado.
- PC con Windows, macOS o Linux.
- VitaSDK instalado.

## Instalar VitaSDK

Sigue las instrucciones oficiales en vitasdk.org. Añade `$VITASDK/bin` al PATH.

## Primer proyecto

Clona un ejemplo de vitasdk/samples. Compila con `make`. Transfiere el `.vpk` a la Vita vía FTP o USB.

## Depuración

Usa `psp2shell` o FTP para ver logs. Activa el modo desarrollador en la Vita.

## Recursos

- vitasdk.org
- wiki.henkaku.xyz
- Comunidad en Discord de Wololo.
