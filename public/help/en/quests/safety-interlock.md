# Quest: Safety Interlock

## Challenge

A machine has two switches: **Start** and **Stop** (emergency stop). The **Motor** (green LED) may **only run (`1`)** when:

- **Start** is active (`1`) **and**
- **Stop** is **not** engaged (`0`).

Drag the required logic gates from the top palette onto the canvas and wire them to the locked switches and LED. Use **Focus Mode** whenever you want a full-screen workspace.

```circuit-quest
quest: quests/safety-interlock.quest.json
```

> [!TIP]
> You can test the circuit interactively using **Play** in the status bar and toggling the switches, or click **Check Solution** at any time to run all test vectors.
