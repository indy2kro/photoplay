// Imported first by the commands: a mistake in a film file or in the settings is shown as one plain message. Faults in the code itself keep their details.
process.on('uncaughtException', e => { console.error(`\n${e?.constructor === Error && !e.code ? e.message : e?.stack || e}`); process.exit(1); });
