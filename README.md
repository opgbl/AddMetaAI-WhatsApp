# Añadir Meta AI a grupos de WhatsApp

[English](README.en.md)

Herramienta que añade a Meta AI a un grupo cuando escribes `#.` en él.

> [!NOTE]
> No funciona en todos los grupos. WhatsApp decide si permite añadir a Meta AI según el país y la versión de WhatsApp de **todos los miembros**, y según el tipo de grupo y su configuración. Esta herramienta no puede saltarse ese límite.

## Instalación

**Android (Termux)**

```bash
cd ~ && pkg update -y && pkg upgrade -y && pkg install -y git && git clone https://github.com/opgbl/AddMetaAI-WhatsApp.git && cd AddMetaAI-WhatsApp && bash start.sh
```

Para volver a iniciarlo:

```bash
cd ~/AddMetaAI-WhatsApp && bash start.sh
```

Para actualizarlo:

```bash
cd ~/AddMetaAI-WhatsApp && git pull && bash start.sh
```

Para eliminarlo:

```bash
cd ~ && rm -rf AddMetaAI-WhatsApp
```

Esto también borra la sesión guardada. Después, quita el dispositivo en WhatsApp, en **Dispositivos vinculados**.

**Windows**

1. Instala [Node.js](https://nodejs.org) 22 o más nuevo.
2. [Descarga el proyecto](https://github.com/opgbl/AddMetaAI-WhatsApp/archive/refs/heads/main.zip) y descomprímelo.
3. Haz doble clic en `start.bat`.

Para volver a iniciarlo, abre `start.bat` otra vez.

**Linux o macOS**

Con Git y [Node.js](https://nodejs.org) 22 o más nuevo instalados:

```bash
git clone https://github.com/opgbl/AddMetaAI-WhatsApp.git && cd AddMetaAI-WhatsApp && bash start.sh
```

Para volver a iniciarlo, ejecuta `bash start.sh` en esa carpeta.

## Uso

Con el programa abierto, escribe `#.` en el grupo desde la cuenta que vinculaste. Tu mensaje recibirá una reacción:

- ✅ Meta AI está en el grupo.
- ❌ No se pudo añadir. El motivo sale en la pantalla del programa.

Necesitas permiso para añadir miembros al grupo.

Los mensajes salen en español o inglés según el idioma del dispositivo. Para elegirlo, usa `es` o `en`:

- Termux, Linux o macOS: `APP_LANG=en bash start.sh`
- Windows (en cmd): `set APP_LANG=en&& start.bat`

## Errores

| Código | Motivo |
| --- | --- |
| 402 | WhatsApp bloqueó la invitación. |
| 403 | No tienes permiso para añadir miembros. |
| 412 | La comunidad está llena. |
| 429 | Demasiados intentos. Espera unos minutos. |
| 431 | Alguien del grupo usa un WhatsApp viejo o Meta AI no está disponible en su país. |
| 432 | El grupo ya tiene otro agente de IA. |
| 500 | El grupo está lleno. |

La privacidad avanzada del chat también puede impedirlo: desactívala en el grupo.

## Importante

- No compartas la carpeta `baileys_auth_info/`: da acceso a tu WhatsApp.

## Licencia

[MIT](LICENSE)
