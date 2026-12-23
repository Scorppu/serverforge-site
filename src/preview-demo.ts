type DemoId =
  | "hero-library"
  | "instances"
  | "console"
  | "modrinth"
  | "players"
  | "customization"
  | "local-data";

type Runner = {
  id: DemoId;
  stage: HTMLElement;
  html: string;
  visible: boolean;
  running: boolean;
  gen: number;
  timers: number[];
};

const DEMO_IDS: readonly DemoId[] = [
  "hero-library",
  "instances",
  "console",
  "modrinth",
  "players",
  "customization",
  "local-data",
];

const runners: Runner[] = [];
let reduceQuery: MediaQueryList | null = null;
let observer: IntersectionObserver | null = null;
let started = false;

function isDemoId(value: string | undefined): value is DemoId {
  return DEMO_IDS.includes(value as DemoId);
}

function alive(runner: Runner, gen: number): boolean {
  return runner.running && runner.gen === gen && !(reduceQuery?.matches ?? false);
}

function clearTimers(runner: Runner): void {
  runner.timers.forEach((id) => window.clearTimeout(id));
  runner.timers = [];
}

function wait(runner: Runner, gen: number, ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    const id = window.setTimeout(() => {
      resolve(alive(runner, gen));
    }, ms);
    runner.timers.push(id);
  });
}

function lockStage(runner: Runner): void {
  if (reduceQuery?.matches) {
    runner.stage.style.minHeight = "";
    return;
  }
  const height = runner.stage.getBoundingClientRect().height;
  if (height > 0) runner.stage.style.minHeight = `${Math.ceil(height)}px`;
}

function restore(runner: Runner): void {
  runner.stage.innerHTML = runner.html;
  lockStage(runner);
}

function caret(): HTMLSpanElement {
  const mark = document.createElement("span");
  mark.className = "demo-caret";
  mark.setAttribute("aria-hidden", "true");
  return mark;
}

function setTyped(el: HTMLElement, text: string, withCaret: boolean): void {
  el.replaceChildren(document.createTextNode(text));
  if (withCaret) el.append(caret());
}

async function typeInto(
  runner: Runner,
  gen: number,
  el: HTMLElement,
  text: string,
  ms: number,
  onTyped?: (typed: string) => void,
): Promise<boolean> {
  let typed = "";
  setTyped(el, typed, true);
  onTyped?.(typed);
  for (const ch of text) {
    if (!(await wait(runner, gen, ms))) return false;
    typed += ch;
    setTyped(el, typed, true);
    onTyped?.(typed);
  }
  return true;
}

function instanceName(card: HTMLElement): string {
  return (card.querySelector(".inst-name")?.textContent ?? "").trim().toLowerCase();
}

function filterLibraryCards(cards: HTMLElement[], query: string): void {
  const needle = query.trim().toLowerCase();
  cards.forEach((card) => {
    card.hidden = needle.length > 0 && !instanceName(card).includes(needle);
  });
}

function setPill(el: HTMLElement, kind: "run" | "start" | "stop", label: string): void {
  el.className = `pill ${kind}`;
  el.replaceChildren(document.createElement("i"), document.createTextNode(label));
}

function setDot(el: HTMLElement, kind: "run" | "start" | ""): void {
  el.className = kind ? `sdot ${kind}` : "sdot";
}

async function playHero(runner: Runner, gen: number): Promise<boolean> {
  const search = runner.stage.querySelector<HTMLElement>(".lib-filters .search");
  const label = search?.querySelector("span");
  const cards = [...runner.stage.querySelectorAll<HTMLElement>(".inst-card")];
  const grid = runner.stage.querySelector<HTMLElement>(".lib-grid");
  if (!search || !label || !grid || cards.length < 3) return false;
  grid.style.minHeight = `${Math.ceil(grid.getBoundingClientRect().height)}px`;

  if (!(await wait(runner, gen, 700))) return false;
  search.classList.add("is-demo");
  if (!(await typeInto(runner, gen, label, "sur", 110, (typed) => filterLibraryCards(cards, typed)))) {
    return false;
  }
  if (!(await wait(runner, gen, 1500))) return false;
  filterLibraryCards(cards, "");
  label.textContent = "Search instances";
  search.classList.remove("is-demo");
  return wait(runner, gen, 900);
}

async function playInstances(runner: Runner, gen: number): Promise<boolean> {
  const card = runner.stage.querySelectorAll<HTMLElement>(".inst-card")[1];
  const pill = card?.querySelector<HTMLElement>(".pill.start, .pill.run");
  const side = runner.stage.querySelectorAll<HTMLElement>(".side-inst")[1];
  const dot = side?.querySelector<HTMLElement>(".sdot");
  if (!pill) return false;

  if (!(await wait(runner, gen, 800))) return false;
  setPill(pill, "run", "Running");
  if (dot) setDot(dot, "run");
  if (!(await wait(runner, gen, 1700))) return false;
  setPill(pill, "start", "Starting");
  if (dot) setDot(dot, "start");
  return wait(runner, gen, 900);
}

async function playConsole(runner: Runner, gen: number): Promise<boolean> {
  const log = runner.stage.querySelector<HTMLElement>(".log");
  const count = runner.stage.querySelector<HTMLElement>(".line-count");
  const field = runner.stage.querySelector<HTMLElement>(".cmd-field");
  const send = runner.stage.querySelector<HTMLElement>(".cmd-send");
  if (!log || !count || !field || !send) return false;

  const lines = [...log.querySelectorAll("p")].map((line) => ({
    className: line.className,
    text: line.textContent ?? "",
  }));
  log.style.minHeight = `${Math.ceil(log.getBoundingClientRect().height)}px`;
  log.replaceChildren();
  count.textContent = "0 lines";
  field.replaceChildren();
  if (!(await wait(runner, gen, 420))) return false;

  for (let i = 0; i < lines.length; i++) {
    const line = document.createElement("p");
    if (lines[i].className) line.className = lines[i].className;
    line.textContent = lines[i].text;
    log.append(line);
    count.textContent = `${i + 1} ${i === 0 ? "line" : "lines"}`;
    if (!(await wait(runner, gen, 380))) return false;
  }

  if (!(await typeInto(runner, gen, field, "list", 90))) return false;
  send.classList.add("is-hot");
  if (!(await wait(runner, gen, 280))) return false;
  send.classList.remove("is-hot");
  return wait(runner, gen, 1400);
}

async function playModrinth(runner: Runner, gen: number): Promise<boolean> {
  const mod = runner.stage.querySelector<HTMLElement>(".mod.is-off");
  const toggle = mod?.querySelector<HTMLElement>(".toggle");
  if (!mod || !toggle) return false;

  if (!(await wait(runner, gen, 800))) return false;
  toggle.classList.add("on");
  mod.classList.remove("is-off");
  if (!(await wait(runner, gen, 1600))) return false;
  toggle.classList.remove("on");
  mod.classList.add("is-off");
  return wait(runner, gen, 900);
}

async function playPlayers(runner: Runner, gen: number): Promise<boolean> {
  const player = runner.stage.querySelector<HTMLElement>(".player");
  const button = player?.querySelector<HTMLElement>(".icon-btn");
  const menu = player?.querySelector<HTMLElement>(".menu");
  if (!player || !button || !menu) return false;

  player.classList.add("is-open", "demo-slot");
  menu.classList.add("is-away");
  button.classList.remove("is-open");
  if (!(await wait(runner, gen, 700))) return false;
  menu.classList.remove("is-away");
  button.classList.add("is-open");
  if (!(await wait(runner, gen, 1800))) return false;
  menu.classList.add("is-away");
  button.classList.remove("is-open");
  return wait(runner, gen, 800);
}

async function playCustomization(runner: Runner, gen: number): Promise<boolean> {
  const motd = runner.stage.querySelector<HTMLElement>(".motd");
  if (!motd) return false;
  motd.style.minHeight = `${Math.ceil(motd.getBoundingClientRect().height)}px`;

  if (!(await wait(runner, gen, 700))) return false;
  if (!(await typeInto(runner, gen, motd, "Welcome home", 70))) return false;
  if (!(await wait(runner, gen, 1400))) return false;
  motd.textContent = "A Minecraft Server";
  return wait(runner, gen, 900);
}

async function playLocalData(runner: Runner, gen: number): Promise<boolean> {
  const field = runner.stage.querySelector<HTMLElement>(".sheet .app-input.app-mono");
  const folder = [...runner.stage.querySelectorAll<HTMLElement>(".app-btn")].find((btn) =>
    (btn.textContent ?? "").includes("Open Folder"),
  );
  if (!field || !folder) return false;

  if (!(await wait(runner, gen, 700))) return false;
  field.classList.add("is-hot");
  if (!(await typeInto(runner, gen, field, "-Xmx4G -Xms2G", 55))) return false;
  if (!(await wait(runner, gen, 700))) return false;
  folder.classList.add("is-hot");
  if (!(await wait(runner, gen, 1200))) return false;
  field.classList.remove("is-hot");
  folder.classList.remove("is-hot");
  field.textContent = "-Xmx4G -Xms2G";
  return wait(runner, gen, 800);
}

async function play(runner: Runner, gen: number): Promise<boolean> {
  switch (runner.id) {
    case "hero-library":
      return playHero(runner, gen);
    case "instances":
      return playInstances(runner, gen);
    case "console":
      return playConsole(runner, gen);
    case "modrinth":
      return playModrinth(runner, gen);
    case "players":
      return playPlayers(runner, gen);
    case "customization":
      return playCustomization(runner, gen);
    case "local-data":
      return playLocalData(runner, gen);
  }
}

async function loop(runner: Runner): Promise<void> {
  const gen = ++runner.gen;
  runner.running = true;
  while (alive(runner, gen) && runner.visible) {
    restore(runner);
    const finished = await play(runner, gen);
    if (!finished || !alive(runner, gen) || !runner.visible) break;
  }
  if (runner.gen === gen) {
    runner.running = false;
    restore(runner);
  }
}

function stop(runner: Runner): void {
  runner.running = false;
  runner.gen += 1;
  clearTimers(runner);
  restore(runner);
}

function start(runner: Runner): void {
  if (reduceQuery?.matches || runner.running || !runner.visible) return;
  void loop(runner);
}

function stopAll(): void {
  runners.forEach(stop);
}

function startVisible(): void {
  if (reduceQuery?.matches) {
    stopAll();
    return;
  }
  runners.forEach((runner) => {
    if (runner.visible) start(runner);
  });
}

function measureAll(): void {
  if (reduceQuery?.matches) {
    runners.forEach((runner) => {
      runner.stage.style.minHeight = "";
    });
    return;
  }
  runners.forEach((runner) => {
    if (runner.running) return;
    runner.stage.style.minHeight = "";
    lockStage(runner);
  });
}

function watch(): void {
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const runner = runners.find((item) => item.stage === entry.target);
        if (!runner) return;
        const previewShare =
          entry.intersectionRect.height / Math.max(1, entry.boundingClientRect.height);
        const viewportShare = entry.intersectionRect.height / Math.max(1, window.innerHeight);
        runner.visible = entry.isIntersecting && (previewShare >= 0.28 || viewportShare >= 0.32);
        if (reduceQuery?.matches) {
          stop(runner);
          return;
        }
        if (runner.visible) start(runner);
        else stop(runner);
      });
    },
    { threshold: [0, 0.28, 0.5, 0.75] },
  );
  runners.forEach((runner) => observer?.observe(runner.stage));
}

function collect(): void {
  runners.length = 0;
  document.querySelectorAll<HTMLElement>(".app-stage[data-demo]").forEach((stage) => {
    const id = stage.dataset.demo;
    if (!isDemoId(id)) return;
    runners.push({
      id,
      stage,
      html: stage.innerHTML,
      visible: false,
      running: false,
      gen: 0,
      timers: [],
    });
  });
}

function sync(reduce: boolean): void {
  if (reduce) {
    observer?.disconnect();
    observer = null;
    stopAll();
    runners.forEach((runner) => {
      runner.stage.style.minHeight = "";
    });
    return;
  }
  measureAll();
  watch();
  startVisible();
}

export function bindPreviewDemos(reduce: MediaQueryList): void {
  reduceQuery = reduce;
  if (!started) {
    started = true;
    collect();
    if (runners.length === 0) return;
    window.addEventListener("resize", () => {
      const resume = runners.filter((runner) => runner.running && runner.visible);
      resume.forEach(stop);
      measureAll();
      if (!(reduceQuery?.matches ?? false)) resume.forEach(start);
    });
    document.fonts?.ready.then(() => measureAll()).catch(() => undefined);
    reduce.addEventListener("change", () => {
      sync(reduceQuery?.matches ?? false);
    });
  }
  if (runners.length === 0) return;
  sync(reduce.matches);
}
