# Add Meta AI to WhatsApp groups

[Español](README.md)

A tool that adds Meta AI to a group when you type `#.` in it.

> [!NOTE]
> It does not work in every group. WhatsApp decides whether Meta AI can be added based on the country and WhatsApp version of **every member**, and on the type of group and its settings. This tool cannot get around that limit.

## Installation

**Android (Termux)**

```bash
cd ~ && pkg update -y && pkg upgrade -y && pkg install -y git && git clone https://github.com/opgbl/AddMetaAI-WhatsApp.git && cd AddMetaAI-WhatsApp && bash start.sh
```

To start it again:

```bash
cd ~/AddMetaAI-WhatsApp && bash start.sh
```

To update it:

```bash
cd ~/AddMetaAI-WhatsApp && git pull && bash start.sh
```

To remove it:

```bash
cd ~ && rm -rf AddMetaAI-WhatsApp
```

This also deletes the saved session. Then remove the device in WhatsApp, under **Linked devices**.

**Windows**

1. Install [Node.js](https://nodejs.org) 22 or newer.
2. [Download the project](https://github.com/opgbl/AddMetaAI-WhatsApp/archive/refs/heads/main.zip) and unzip it.
3. Double-click `start.bat`.

To start it again, open `start.bat` again.

**Linux or macOS**

With Git and [Node.js](https://nodejs.org) 22 or newer installed:

```bash
git clone https://github.com/opgbl/AddMetaAI-WhatsApp.git && cd AddMetaAI-WhatsApp && bash start.sh
```

To start it again, run `bash start.sh` in that folder.

## Usage

With the program open, type `#.` in the group from the account you linked. Your message will get a reaction:

- ✅ Meta AI is in the group.
- ❌ It could not be added. The reason is shown in the program.

You need permission to add members to the group.

Messages are shown in Spanish or English depending on the device language. To choose one, use `es` or `en`:

- Termux, Linux or macOS: `APP_LANG=es bash start.sh`
- Windows (in cmd): `set APP_LANG=es&& start.bat`

## Errors

| Code | Reason |
| --- | --- |
| 402 | WhatsApp blocked the invite. |
| 403 | You are not allowed to add members. |
| 412 | The community is full. |
| 429 | Too many attempts. Wait a few minutes. |
| 431 | Someone in the group uses an old version of WhatsApp, or Meta AI is not available in their country. |
| 432 | The group already has another AI agent. |
| 500 | The group is full. |

Advanced chat privacy can also prevent it: turn it off in the group.

## Important

- Do not share the `baileys_auth_info/` folder: it gives access to your WhatsApp.

## License

[MIT](LICENSE)
