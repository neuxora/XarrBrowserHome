(() => {
  const PET_STORAGE_KEY = "ios_sp_pets_v2";
  const IDB_NAME = "ios_startpage_media";
  const IDB_STORE = "media";

  const CATALOG = {
    march7: {
      label: "March 7th (Star Rail)",
      defaultName: "March 7th",
      pixel: false,
      poses: {
        idle: "assets/pets/march7/idle.gif",
        walk: "assets/pets/march7/running.gif",
        drag: "assets/pets/march7/jumping.gif",
        happy: "assets/pets/march7/waving.gif",
        sleep: "assets/pets/march7/waiting.gif"
      }
    },
    aqua: {
      label: "Minato Aqua (Hololive Pixel)",
      defaultName: "Aqua",
      pixel: true,
      poses: {
        idle: "assets/pets/aqua/idle.gif",
        walk: "assets/pets/aqua/idle.gif",
        drag: "assets/pets/aqua/idle.gif",
        happy: "assets/pets/aqua/idle.gif",
        sleep: "assets/pets/aqua/idle.gif"
      }
    },
    chiikawa: {
      label: "Chiikawa (Chibi)",
      defaultName: "Chiikawa",
      pixel: false,
      poses: {
        idle: "assets/pets/chiikawa/idle.gif",
        walk: "assets/pets/chiikawa/running.gif",
        drag: "assets/pets/chiikawa/waving.gif",
        happy: "assets/pets/chiikawa/waving.gif",
        sleep: "assets/pets/chiikawa/idle.gif"
      }
    },
    cirno: {
      label: "Cirno (Touhou)",
      defaultName: "Cirno",
      pixel: false,
      poses: {
        idle: "assets/pets/cirno/idle.gif",
        walk: "assets/pets/cirno/running.gif",
        drag: "assets/pets/cirno/jumping.gif",
        happy: "assets/pets/cirno/waving.gif",
        sleep: "assets/pets/cirno/waiting.gif"
      }
    },
    cyrene: {
      label: "Cyrene (Star Rail)",
      defaultName: "Cyrene",
      pixel: false,
      poses: {
        idle: "assets/pets/cyrene/idle.gif",
        walk: "assets/pets/cyrene/running.gif",
        drag: "assets/pets/cyrene/jumping.gif",
        happy: "assets/pets/cyrene/waving.gif",
        sleep: "assets/pets/cyrene/waiting.gif"
      }
    },
    chibi: {
      label: "Anime Chibi",
      defaultName: "Hana",
      pixel: false,
      poses: {
        idle: "assets/pets/chibi/idle.gif",
        walk: "assets/pets/chibi/running.gif",
        drag: "assets/pets/chibi/jumping.gif",
        happy: "assets/pets/chibi/waving.gif",
        sleep: "assets/pets/chibi/waiting.gif"
      }
    }
  };

  const REACTIONS = ["♡", "Yay!", "♪", "Hehe", "Nya~"];
  const GREETINGS = ["Hai!", "Halo~", "♡", "♪", "Main yuk!"];
  const SNACKS = ["🍓", "🍙", "🍡", "🧁", "⚽"];
  let activeToy = null;
  let lastGreetTs = 0;

  const openMediaDB = () =>
    new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

  const savePetBlob = async (id, blob) => {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(blob, `pet_${id}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  };

  const loadPetBlob = async (id) => {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(`pet_${id}`);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  };

  const deletePetBlob = async (id) => {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(`pet_${id}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  };

  const DEFAULT_PET_STATE = {
    enabled: true,
    showNames: true,
    followCursor: true,
    size: 96,
    pets: [
      { id: "p_march7", type: "march7", name: "March 7th" },
      { id: "p_aqua", type: "aqua", name: "Aqua" },
      { id: "p_chiikawa", type: "chiikawa", name: "Chiikawa" }
    ]
  };

  const loadPetState = () => {
    try {
      const raw = localStorage.getItem(PET_STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_PET_STATE);
      return { ...DEFAULT_PET_STATE, ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_PET_STATE);
    }
  };

  const savePetState = (st) => {
    try {
      localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(st));
    } catch {
      // Ignore quota errors
    }
  };

  let state = loadPetState();
  const actors = new Map();
  const customUrls = new Map();
  let stageEl = null;
  let rafId = null;
  let lastTs = 0;
  let pointerX = window.innerWidth * 0.7;
  let pointerY = window.innerHeight * 0.5;
  let pointerActive = false;

  const spawnParticle = (x, y, text, isHeart = true) => {
    if (!stageEl) return;
    const el = document.createElement("span");
    el.className = isHeart ? "pet-heart" : "pet-bubble";
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    stageEl.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  };

  const getPoseSrc = (actor, pose) => {
    if (actor.cfg.type === "url" && actor.cfg.url) return actor.cfg.url;
    if (actor.cfg.type === "custom" && actor.customSrc) return actor.customSrc;
    const entry = CATALOG[actor.cfg.type] || CATALOG.march7;
    return entry.poses[pose] || entry.poses.idle;
  };

  const setActorPose = (actor, pose) => {
    if (actor.currentPose === pose) return;
    actor.currentPose = pose;
    const nextSrc = getPoseSrc(actor, pose);
    if (nextSrc && actor.img.getAttribute("src") !== nextSrc) {
      actor.img.src = nextSrc;
    }
  };

  const buildActor = async (cfg, idx) => {
    const el = document.createElement("div");
    el.className = "pet-actor";
    el.dataset.petId = cfg.id;

    const nameTag = document.createElement("span");
    nameTag.className = "pet-nametag";
    const meta = CATALOG[cfg.type];
    nameTag.textContent = cfg.name || (meta ? meta.defaultName : "Anime Pet");

    const img = document.createElement("img");
    img.className = `pet-sprite${meta && meta.pixel ? " is-pixel" : ""}`;
    img.draggable = false;
    img.alt = nameTag.textContent;

    let customSrc = "";
    if (cfg.type === "custom") {
      try {
        const blob = await loadPetBlob(cfg.id);
        if (blob) {
          customSrc = URL.createObjectURL(blob);
          customUrls.set(cfg.id, customSrc);
        }
      } catch {
        // Fallback handled below
      }
    }

    el.append(nameTag, img);
    stageEl.appendChild(el);

    const floorY = window.innerHeight - state.size - 8;
    const startX = Math.min(
      window.innerWidth - state.size - 24,
      Math.max(490, window.innerWidth * 0.5 + idx * (state.size + 46))
    );

    const actor = {
      cfg,
      el,
      img,
      nameTag,
      customSrc,
      currentPose: "",
      x: Number.isFinite(startX) ? startX : 520,
      y: Math.max(20, floorY),
      vx: (Math.random() > 0.5 ? 1 : -1) * (42 + Math.random() * 24),
      vy: 0,
      dir: 1,
      mode: "walk",
      modeTimer: 3 + Math.random() * 4,
      happyTimer: 0,
      sleepTick: 0,
      dragging: false,
      dragMoved: false,
      dragOffsetX: 0,
      dragOffsetY: 0,
      lastDragX: 0,
      lastDragY: 0,
      lastDragTs: 0
    };

    actor.dir = actor.vx >= 0 ? 1 : -1;
    setActorPose(actor, "walk");

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      actor.dragging = true;
      actor.dragMoved = false;
      actor.mode = "drag";
      actor.vx = 0;
      actor.vy = 0;
      actor.dragOffsetX = e.clientX - actor.x;
      actor.dragOffsetY = e.clientY - actor.y;
      actor.lastDragX = e.clientX;
      actor.lastDragY = e.clientY;
      actor.lastDragTs = performance.now();
      el.classList.add("is-dragging");
      setActorPose(actor, "drag");
    });

    el.addEventListener("pointermove", (e) => {
      if (!actor.dragging) return;
      const now = performance.now();
      const dx = e.clientX - actor.lastDragX;
      const dy = e.clientY - actor.lastDragY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) actor.dragMoved = true;

      actor.x = Math.max(0, Math.min(window.innerWidth - state.size, e.clientX - actor.dragOffsetX));
      actor.y = Math.max(0, Math.min(window.innerHeight - state.size, e.clientY - actor.dragOffsetY));

      const dt = Math.max(8, now - actor.lastDragTs) / 1000;
      actor.vx = Math.max(-720, Math.min(720, (dx / dt) * 0.55));
      actor.vy = Math.max(-720, Math.min(720, (dy / dt) * 0.55));
      if (Math.abs(dx) > 1) actor.dir = dx >= 0 ? 1 : -1;

      actor.lastDragX = e.clientX;
      actor.lastDragY = e.clientY;
      actor.lastDragTs = now;
    });

    const releaseDrag = (e) => {
      if (!actor.dragging) return;
      actor.dragging = false;
      el.classList.remove("is-dragging");
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (!actor.dragMoved) {
        actor.vy = -250;
        actor.vx = (Math.random() - 0.5) * 90;
        actor.mode = "air";
        actor.happyTimer = 1.8;
        setActorPose(actor, "happy");
        const reaction = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
        spawnParticle(actor.x + state.size * 0.5, actor.y - 6, reaction, reaction === "♡");
        spawnParticle(actor.x + state.size * 0.35, actor.y - 16, "♡", true);
        window.dispatchEvent(new CustomEvent("pet:petted", {
          detail: { name: actor.nameTag.textContent, reaction }
        }));
      } else {
        actor.mode = "air";
      }
    };

    el.addEventListener("pointerup", releaseDrag);
    el.addEventListener("pointercancel", releaseDrag);

    actors.set(cfg.id, actor);
    applyActorSizes();
  };

  const applyActorSizes = () => {
    actors.forEach((a) => {
      a.el.style.width = `${state.size}px`;
      a.el.style.height = `${state.size}px`;
      a.nameTag.hidden = !state.showNames;
    });
  };

  const syncAllActors = async () => {
    if (!stageEl) return;
    const activeIds = new Set(state.pets.map((p) => p.id));
    for (const [id, actor] of actors.entries()) {
      if (!activeIds.has(id)) {
        actor.el.remove();
        actors.delete(id);
        if (customUrls.has(id)) {
          URL.revokeObjectURL(customUrls.get(id));
          customUrls.delete(id);
        }
      }
    }

    for (let i = 0; i < state.pets.length; i++) {
      const cfg = state.pets[i];
      if (!actors.has(cfg.id)) {
        await buildActor(cfg, i);
      } else {
        const actor = actors.get(cfg.id);
        actor.cfg = cfg;
        const meta = CATALOG[cfg.type];
        actor.nameTag.textContent = cfg.name || (meta ? meta.defaultName : "Anime Pet");
      }
    }

    stageEl.hidden = !state.enabled;
    applyActorSizes();
  };

  const spawnToy = (x, y) => {
    if (!stageEl || !state.enabled) return;
    if (activeToy && activeToy.el) activeToy.el.remove();
    const el = document.createElement("div");
    el.className = "pet-toy";
    const icon = SNACKS[Math.floor(Math.random() * SNACKS.length)];
    el.textContent = icon;
    stageEl.appendChild(el);
    activeToy = {
      el,
      icon,
      x: Math.max(24, Math.min(window.innerWidth - 36, x)),
      y: Math.max(24, Math.min(window.innerHeight - 40, y)),
      vx: (Math.random() - 0.5) * 140,
      vy: -160
    };
  };

  const stepPhysics = (ts) => {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (state.enabled && !document.hidden) {
      const floorY = window.innerHeight - state.size - 8;
      const maxX = Math.max(0, window.innerWidth - state.size);

      // Toy / snack physics
      if (activeToy) {
        const toyFloor = window.innerHeight - 36;
        activeToy.vy += 900 * dt;
        activeToy.x += activeToy.vx * dt;
        activeToy.y += activeToy.vy * dt;
        if (activeToy.x < 16) { activeToy.x = 16; activeToy.vx = Math.abs(activeToy.vx) * 0.7; }
        if (activeToy.x > window.innerWidth - 36) { activeToy.x = window.innerWidth - 36; activeToy.vx = -Math.abs(activeToy.vx) * 0.7; }
        if (activeToy.y >= toyFloor) {
          activeToy.y = toyFloor;
          if (Math.abs(activeToy.vy) > 120) {
            activeToy.vy = -activeToy.vy * 0.45;
            activeToy.vx *= 0.8;
          } else {
            activeToy.vy = 0;
            activeToy.vx *= 0.85;
          }
        }
        activeToy.el.style.transform = `translate3d(${activeToy.x.toFixed(1)}px, ${activeToy.y.toFixed(1)}px, 0)`;
      }

      // Pet-to-pet friendly greeting when passing close
      if (ts - lastGreetTs > 11000 && actors.size >= 2) {
        const list = Array.from(actors.values()).filter((a) => !a.dragging && a.mode === "walk");
        outer: for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const p1 = list[i];
            const p2 = list[j];
            if (Math.abs(p1.x - p2.x) < state.size * 0.58 && Math.abs(p1.y - p2.y) < 18) {
              lastGreetTs = ts;
              const g1 = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
              const g2 = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
              p1.vy = -170;
              p2.vy = -170;
              p1.mode = "air";
              p2.mode = "air";
              p1.happyTimer = 1.4;
              p2.happyTimer = 1.4;
              setActorPose(p1, "happy");
              setActorPose(p2, "happy");
              spawnParticle(p1.x + state.size * 0.5, p1.y - 8, g1, g1 === "♡");
              spawnParticle(p2.x + state.size * 0.5, p2.y - 14, g2, g2 === "♡");
              break outer;
            }
          }
        }
      }

      actors.forEach((a) => {
        if (a.happyTimer > 0) a.happyTimer = Math.max(0, a.happyTimer - dt);

        if (!a.dragging) {
          if (a.mode === "air" || a.y < floorY - 0.5) {
            a.vy += 980 * dt;
            a.x += a.vx * dt;
            a.y += a.vy * dt;

            if (a.x <= 0) {
              a.x = 0;
              a.vx = Math.abs(a.vx) * 0.6;
              a.dir = 1;
            } else if (a.x >= maxX) {
              a.x = maxX;
              a.vx = -Math.abs(a.vx) * 0.6;
              a.dir = -1;
            }

            if (a.y >= floorY) {
              a.y = floorY;
              if (Math.abs(a.vy) > 180) {
                a.vy = -a.vy * 0.32;
                a.vx *= 0.7;
              } else {
                a.vy = 0;
                a.mode = "walk";
                a.vx = a.dir * (40 + Math.random() * 26);
                a.modeTimer = 3 + Math.random() * 4;
                if (a.happyTimer <= 0) setActorPose(a, "walk");
              }
            }
          } else {
            a.y = floorY;
            a.modeTimer -= dt;

            if (activeToy) {
              const distToy = activeToy.x - (a.x + state.size * 0.5);
              if (Math.abs(distToy) < state.size * 0.48 && activeToy.y > window.innerHeight - 90) {
                const toyIcon = activeToy.icon;
                activeToy.el.remove();
                activeToy = null;
                a.vy = -240;
                a.mode = "air";
                a.happyTimer = 1.8;
                setActorPose(a, "happy");
                spawnParticle(a.x + state.size * 0.5, a.y - 10, `${toyIcon} Yum!`, false);
                spawnParticle(a.x + state.size * 0.35, a.y - 18, "♡", true);
              } else {
                a.mode = "walk";
                a.dir = distToy >= 0 ? 1 : -1;
                a.vx = a.dir * 125;
                if (a.happyTimer <= 0) setActorPose(a, "walk");
              }
            } else if (
              state.followCursor &&
              pointerActive &&
              pointerY > window.innerHeight * 0.55 &&
              a.mode !== "sleep"
            ) {
              const dist = pointerX - (a.x + state.size * 0.5);
              if (Math.abs(dist) > 64 && Math.abs(dist) < 360) {
                a.mode = "walk";
                a.dir = dist > 0 ? 1 : -1;
                a.vx = a.dir * 66;
                if (a.happyTimer <= 0) setActorPose(a, "walk");
              }
            }

            if (a.modeTimer <= 0) {
              const roll = Math.random();
              if (roll < 0.58) {
                a.mode = "walk";
                a.dir = Math.random() > 0.5 ? 1 : -1;
                a.vx = a.dir * (38 + Math.random() * 28);
                a.modeTimer = 3.5 + Math.random() * 4.5;
                setActorPose(a, "walk");
              } else if (roll < 0.82) {
                a.mode = "sit";
                a.vx = 0;
                a.modeTimer = 2.8 + Math.random() * 3.5;
                setActorPose(a, "idle");
              } else {
                a.mode = "sleep";
                a.vx = 0;
                a.modeTimer = 4 + Math.random() * 5;
                setActorPose(a, "sleep");
              }
            }

            if (a.mode === "walk") {
              a.x += a.vx * dt;
              if (a.x <= 8) {
                a.x = 8;
                a.dir = 1;
                a.vx = Math.abs(a.vx);
              } else if (a.x >= maxX - 8) {
                a.x = maxX - 8;
                a.dir = -1;
                a.vx = -Math.abs(a.vx);
              }
              if (a.happyTimer <= 0) setActorPose(a, "walk");
            } else if (a.mode === "sleep") {
              a.sleepTick += dt;
              if (a.sleepTick >= 2.2) {
                a.sleepTick = 0;
                spawnParticle(a.x + state.size * 0.65, a.y - 2, "Zzz", false);
              }
            }
          }
        }

        a.el.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
        a.img.style.transform = a.dir < 0 ? "scaleX(-1)" : "scaleX(1)";
      });
    }

    rafId = requestAnimationFrame(stepPhysics);
  };

  window.addEventListener("pointermove", (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerActive = true;
  });

  window.addEventListener("resize", () => {
    const floorY = window.innerHeight - state.size - 8;
    const maxX = Math.max(0, window.innerWidth - state.size);
    actors.forEach((a) => {
      if (!a.dragging) {
        a.x = Math.min(a.x, maxX);
        a.y = Math.min(a.y, floorY);
      }
    });
  });

  window.PetCompanion = {
    CATALOG,
    init(containerEl) {
      stageEl = containerEl;
      syncAllActors();
      if (!rafId) rafId = requestAnimationFrame(stepPhysics);
    },
    getState() {
      return state;
    },
    setEnabled(val) {
      state.enabled = Boolean(val);
      savePetState(state);
      if (stageEl) stageEl.hidden = !state.enabled;
    },
    setShowNames(val) {
      state.showNames = Boolean(val);
      savePetState(state);
      applyActorSizes();
    },
    setFollowCursor(val) {
      state.followCursor = Boolean(val);
      savePetState(state);
    },
    setSize(px) {
      state.size = Math.max(64, Math.min(160, Number(px) || 96));
      savePetState(state);
      applyActorSizes();
    },
    async addBuiltIn(type, name) {
      const meta = CATALOG[type] || CATALOG.march7;
      const id = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      state.pets.push({
        id,
        type,
        name: (name || meta.defaultName).trim()
      });
      savePetState(state);
      await syncAllActors();
    },
    async addCustomFile(file, name) {
      const id = `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await savePetBlob(id, file);
      state.pets.push({
        id,
        type: "custom",
        name: (name || file.name.replace(/\.[^.]+$/, "").slice(0, 14) || "Anime").trim()
      });
      savePetState(state);
      await syncAllActors();
    },
    async addCustomUrl(url, name) {
      const id = `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      state.pets.push({
        id,
        type: "url",
        url: url.trim(),
        name: (name || "Anime GIF").trim()
      });
      savePetState(state);
      await syncAllActors();
    },
    async updatePet(id, patch) {
      const target = state.pets.find((p) => p.id === id);
      if (!target) return;
      Object.assign(target, patch);
      savePetState(state);
      await syncAllActors();
    },
    async removePet(id) {
      const target = state.pets.find((p) => p.id === id);
      state.pets = state.pets.filter((p) => p.id !== id);
      savePetState(state);
      if (target && target.type === "custom") {
        await deletePetBlob(id).catch(() => {});
      }
      await syncAllActors();
    },
    dropToy(x, y) {
      spawnToy(x, y);
    }
  };
})();
