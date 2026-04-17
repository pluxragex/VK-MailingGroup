# VK-MailingGroup (Node.js)
> A console utility for VK group mailings to active dialogs with support for attachments, blacklist, and test mode.  
> The project is under active development.

## What's unique?
The script automates the full mailing flow in one run: config bootstrap, update check, VK dialog collection, filtering, attachment preparation, and batch sending.  
It supports safe test launches (specific users only), blacklist filtering, and grouped sending through VK `execute` to reduce API round-trips.

## What technologies are used?
> [!WARNING]
> Below are the key technologies and infrastructure dependencies of the project.

### Runtime
* **Node.js 18+**
* **CommonJS**

### Core dependencies
* **axios** (GitHub/VK HTTP requests)
* **js-yaml** (YAML config parsing)
* **compare-versions** (release/version check)
* **form-data** (attachment upload support)

### External services
* **VK API** (`messages.getConversations`, `messages.send`, `execute`)
* **GitHub Releases API** (update notifications)

## Why this architecture?
The script is split into clear modules (`config`, `vk`, `attachments`, `mailing`, `update`) so mailing logic stays predictable and easy to extend.  
The current design keeps the app lightweight (single process), while still separating concerns between config loading, API transport, and business flow.

## How can I run it locally?

### 1) Clone repository
```bash
git clone https://github.com/pluxragex/VK-MailingGroup.git
cd VK-MailingGroup
```

### 2) Install dependencies
```bash
cd nodejs-port
npm install
```

### 3) Configure environment
```bash
# First run creates config.yml in current working directory
npm start
```

After the first run, open generated `config.yml` and fill required fields:
* `token` - VK group token
* `testMode.enable` / `testMode.users`
* `blackList`
* `attachments.photo` / `attachments.wall`
* `message`

### 4) Start mailing
```bash
cd nodejs-port
npm start
```

### 5) Optional checks
```bash
cd nodejs-port
npm run check
```

## Available functionality

### Mailing flow
* Interactive start (`ENTER`) or stop command
* Automatic dialogs collection via VK API
* Filtering deleted users and users without write access
* Blacklist filtering before send
* Batch mailing by chunks

### Attachments & content
* Photo attachments (`attachments.photo`)
* Wall post attachments (`attachments.wall`)
* Mixed message + attachments send
* Message normalization for safe VK API execution

### Safety controls
* Test mode for selected users only
* Script timeout protection for long operations
* Result summary (success count + grouped errors)

### Service capabilities
* Auto-create local `config.yml` if missing
* Startup diagnostics (platform, Node.js version, ping)
* Update check against GitHub releases

## Project structure
```text
nodejs-port/
  src/
    data/          # config loading/parsing
    vk/            # mailing flow
    util/          # API helpers, attachments, update checks
    longpoll/      # VK API wrapper factory
  resources/
    config.yml     # template config
    version.properties
```

## Notes
> [!NOTE]
> Correct operation depends on VK API token permissions and valid attachment identifiers/files.  
> For production usage, run from a stable host and keep your token out of public repositories.