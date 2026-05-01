const { spawn } = require("child_process");

function runScript(scriptName) {
  return new Promise((resolve, reject) => {
    console.log(`\n▶ Starting ${scriptName}...\n`);

    const process = spawn("node", [scriptName], {
      stdio: "inherit", // 🔥 streams logs directly
      shell: true,
    });

    process.on("close", (code) => {
      if (code === 0) {
        console.log(`\n✅ Finished ${scriptName}\n`);
        resolve();
      } else {
        console.error(`\n❌ ${scriptName} exited with code ${code}\n`);
        reject(new Error(`${scriptName} failed`));
      }
    });
  });
}

async function runAll() {
  try {
    // 🔥 sequential execution
    await runScript("ethicalBot.js");
    await runScript("javaBot.js");

    console.log("\n🎉 ALL BOTS COMPLETED\n");
  } catch (err) {
    console.error("🔥 Runner failed:", err.message);
  }
}

runAll();
