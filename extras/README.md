# Studio setup

Soma Studio is an empty company with the Studio reporting hierarchy and 44 Direct Codex agents. The setup copies the agent instructions, model and reasoning settings, working limits, and assigned skills. The repo ships 77 supplemental skills and the bundled Soma operating skill. The Studio roster has one paused profile. Automatic heartbeats start disabled for every profile.

## Start an empty instance

Run these commands from the repository root after building the app. The checkout includes the app, sidebar plugin, roster, and skills. Keep instance data in a separate directory outside the checkout. Use an absolute data path without symlink components so the app can create managed agent instruction files.

```sh
mkdir -p "$HOME/.soma-studio/skills"
export SOMA_ADP_HOME="$(cd "$HOME/.soma-studio" && pwd -P)"
export SOMA_ADP_SKILLS_ROOT="$SOMA_ADP_HOME/skills"
export SOMA_ADP_BUNDLED_SKILL_DIR="$(pwd -P)/skills/soma-adp"
# Re-runs reuse the correct link; do not replace a different existing skill library.
if [ -L "$SOMA_ADP_SKILLS_ROOT/soma-adp" ]; then
  [ "$(readlink "$SOMA_ADP_SKILLS_ROOT/soma-adp")" = "$SOMA_ADP_BUNDLED_SKILL_DIR" ] || {
    echo "Existing Soma skill link points elsewhere; choose a new data root or inspect it first."
    exit 1
  }
elif [ ! -e "$SOMA_ADP_SKILLS_ROOT/soma-adp" ]; then
  ln -s "$SOMA_ADP_BUNDLED_SKILL_DIR" "$SOMA_ADP_SKILLS_ROOT/soma-adp"
else
  echo "Existing Soma skill directory found; choose a fresh data root."
  exit 1
fi

# Generate unique signing secrets once, outside the source checkout.
# Retain this file for subsequent starts; never share it or use sample values.
umask 077
if [ ! -e "$SOMA_ADP_HOME/local.env" ]; then
  printf 'BETTER_AUTH_SECRET=%s\nSOMA_ADP_TOOL_ACTION_SIGNING_SECRET=%s\n' \
    "$(node -p "require('node:crypto').randomBytes(32).toString('hex')")" \
    "$(node -p "require('node:crypto').randomBytes(32).toString('hex')")" \
    > "$SOMA_ADP_HOME/local.env"
fi
set -a
. "$SOMA_ADP_HOME/local.env"
set +a

# Start the source-workspace server in authenticated mode, serving the built UI on localhost.
# Do not copy the sample .env database URL or development signing secrets.
SOMA_ADP_DEPLOYMENT_MODE=authenticated SOMA_ADP_DEPLOYMENT_EXPOSURE=private \
SOMA_ADP_BIND=loopback SOMA_ADP_MIGRATION_AUTO_APPLY=true SERVE_UI=true \
SOMA_ADP_UI_DEV_MIDDLEWARE=false \
pnpm --filter @soma-adp/server dev
```

The source-workspace server uses the embedded PostgreSQL database when no external DATABASE_URL is configured. Use a fresh terminal without an inherited DATABASE_URL from an unrelated app. Use the package-level server command above for this source checkout: it understands TypeScript workspace exports. The root development runner deliberately selects local trusted mode on loopback, and the package-level built JavaScript start command is intended for the packaged runtime rather than source-workspace exports. Keep the instance on localhost until you explicitly configure secure remote access.

Open the app at <http://127.0.0.1:3100>. Create your own account and claim the instance. In a second terminal, run these commands from the repository root.

```sh
export SOMA_ADP_HOME="$(cd "$HOME/.soma-studio" && pwd -P)"
pnpm exec tsx cli/src/index.ts auth login --api-base http://127.0.0.1:3100
pnpm soma:install-sidebar --api-base http://127.0.0.1:3100
pnpm soma:install-studio --api-base http://127.0.0.1:3100
```

The setup applies the Studio instance settings, imports the company with agents paused, and checks the instruction bundles. Run `codex login` with your own subscription on the app host. Then activate the roster using the company ID printed by the installer. The activation waits for the runtime checks, and the same command can resume an interrupted activation. Before running that command, check the sample profile models against your own Codex account and update individual agent model settings in Agents if needed. For an initial smoke test, you can activate one suitable profile manually and run a small task before resuming the full intended roster.

```sh
COMPANY_ID="paste-company-id-from-installer-here"
pnpm soma:install-studio --api-base http://127.0.0.1:3100 --resume-company "$COMPANY_ID"
```

The company starts with no projects, tasks, chats, assets, or integration accounts. Connect your own OpenAI subscription for Direct Codex. The sample roster names specific Codex models. Before activation, check the models available to your own Codex account; update the individual profiles’ model settings in Agents to a supported model if necessary. Start with one suitable agent and a small task to validate your own account, access and sandbox. Then resume the intended roster using the installer command above. Heartbeats remain disabled, so importing the sample does not start 44 simultaneous work sessions. Set up only the other integrations you plan to use; the starter disables the optional public MCP and OpenAI Dot features by default. If you need either, configure your own authentication and access controls before enabling its feature toggle in Settings. The app source is not tied to the original maintainer’s subscriptions or project folders. The starter uses the receiving host's Codex sandbox policy. An instance administrator who wants Studio's unrestricted execution policy must choose that policy for their own installation.

The versioned [company manifest](starter/company/.soma-adp.yaml) is also available for a manual Company Import. The setup command applies the separate [instance settings](starter/studio-settings.json).

## Starter agent attribution

The example company includes role instructions adapted from [Agency Agents](https://github.com/msitarzewski/agency-agents/blob/main/LICENSE).

<details>
<summary>Agency Agents license</summary>

```text
MIT License

Copyright (c) 2025 AgentLand Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>
