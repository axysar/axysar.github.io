const STORAGE_KEY = "midistudio-workstation-v1";
const LEGACY_STORAGE_KEYS = ["midisim-workstation-v1"];
const MAX_EVENTS = 180;
const PITCH_CLASS_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const NOTE_PROFILE_OFFSETS = {
  c3: -1,
  c4: 0,
  c5: 1
};
const NOTE_PROFILE_LABELS = {
  c3: "Middle C = C3",
  c4: "Middle C = C4",
  c5: "Middle C = C5",
  custom: "Custom Offset"
};
const COMPATIBILITY_PRESETS = {
  manual: null,
  c3hex: {
    noteNameProfile: "c3",
    customOctaveShift: 0,
    channelDisplayBase: 1,
    treatNoteOnZeroAsOff: true,
    showAlternateNoteLabels: true,
    byteDisplayMode: "hex"
  },
  c4hex: {
    noteNameProfile: "c4",
    customOctaveShift: 0,
    channelDisplayBase: 1,
    treatNoteOnZeroAsOff: true,
    showAlternateNoteLabels: true,
    byteDisplayMode: "hex"
  },
  c5hex: {
    noteNameProfile: "c5",
    customOctaveShift: 0,
    channelDisplayBase: 1,
    treatNoteOnZeroAsOff: true,
    showAlternateNoteLabels: true,
    byteDisplayMode: "hex"
  },
  tech0: {
    noteNameProfile: "c4",
    customOctaveShift: 0,
    channelDisplayBase: 0,
    treatNoteOnZeroAsOff: true,
    showAlternateNoteLabels: true,
    byteDisplayMode: "hex"
  },
  decimal: {
    noteNameProfile: "c4",
    customOctaveShift: 0,
    channelDisplayBase: 1,
    treatNoteOnZeroAsOff: true,
    showAlternateNoteLabels: true,
    byteDisplayMode: "dec"
  }
};
const APP_VIEWS = {
  overview: {
    label: "Overview",
    title: "Connect and Ready"
  },
  routing: {
    label: "Routing",
    title: "Calibrate and Verify"
  },
  composer: {
    label: "Composer",
    title: "Send Without Guesswork"
  },
  dashboard: {
    label: "Dashboard",
    title: "Control Surface"
  },
  timeline: {
    label: "Timeline",
    title: "Live MIDI Traffic"
  }
};

const QUICK_MESSAGE_DEFINITIONS = {
  noteOn: {
    label: "Note On",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "note", label: "Note", type: "number", min: 0, max: 127, value: 84 },
      { id: "velocity", label: "Velocity", type: "number", min: 0, max: 127, value: 100 }
    ],
    build: values => [0x90 + values.channel - 1, values.note, values.velocity]
  },
  noteOff: {
    label: "Note Off",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "note", label: "Note", type: "number", min: 0, max: 127, value: 84 },
      { id: "velocity", label: "Velocity", type: "number", min: 0, max: 127, value: 0 }
    ],
    build: values => [0x80 + values.channel - 1, values.note, values.velocity]
  },
  controlChange: {
    label: "Control Change",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "controller", label: "Controller", type: "number", min: 0, max: 127, value: 1 },
      { id: "value", label: "Value", type: "number", min: 0, max: 127, value: 127 }
    ],
    build: values => [0xB0 + values.channel - 1, values.controller, values.value]
  },
  programChange: {
    label: "Program Change",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "program", label: "Program", type: "number", min: 0, max: 127, value: 0 }
    ],
    build: values => [0xC0 + values.channel - 1, values.program]
  },
  pitchBend: {
    label: "Pitch Bend",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "bend", label: "14-bit Value", type: "number", min: 0, max: 16383, value: 8192 }
    ],
    build: values => [0xE0 + values.channel - 1, values.bend & 0x7f, (values.bend >> 7) & 0x7f]
  },
  channelaftertouch: {
    label: "Channel Pressure",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "pressure", label: "Pressure", type: "number", min: 0, max: 127, value: 100 }
    ],
    build: values => [0xD0 + values.channel - 1, values.pressure]
  },
  keyaftertouch: {
    label: "Poly Aftertouch",
    fields: [
      { id: "channel", label: "Channel", type: "number", min: 1, max: 16, value: 1 },
      { id: "note", label: "Note", type: "number", min: 0, max: 127, value: 84 },
      { id: "pressure", label: "Pressure", type: "number", min: 0, max: 127, value: 100 }
    ],
    build: values => [0xA0 + values.channel - 1, values.note, values.pressure]
  },
  songposition: {
    label: "Song Position",
    fields: [
      { id: "position", label: "Position", type: "number", min: 0, max: 16383, value: 0 }
    ],
    build: values => [0xF2, values.position & 0x7f, (values.position >> 7) & 0x7f]
  },
  songselect: {
    label: "Song Select",
    fields: [
      { id: "song", label: "Song", type: "number", min: 0, max: 127, value: 0 }
    ],
    build: values => [0xF3, values.song]
  },
  tunerequest: {
    label: "Tune Request",
    fields: [],
    build: () => [0xF6]
  },
  clock: {
    label: "Clock",
    fields: [],
    build: () => [0xF8]
  },
  start: {
    label: "Start",
    fields: [],
    build: () => [0xFA]
  },
  continue: {
    label: "Continue",
    fields: [],
    build: () => [0xFB]
  },
  stop: {
    label: "Stop",
    fields: [],
    build: () => [0xFC]
  },
  reset: {
    label: "System Reset",
    fields: [],
    build: () => [0xFF]
  }
};

const OUTPUT_TARGET_OPTIONS = [{ value: "active", label: "Use active output" }];

const ui = {};
const midiInputListeners = new Map();
let webMidiListenersAttached = false;
let learnArm = null;

function createId(prefix = "item") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createMessageLabDefaults() {
  return Object.fromEntries(
    Object.entries(QUICK_MESSAGE_DEFINITIONS).map(([type, definition]) => [
      type,
      Object.fromEntries(definition.fields.map(field => [field.id, field.value]))
    ])
  );
}

const WIDGET_TYPES = ["macro", "ccFader", "monitor"];

function createWidget(type, overrides = {}) {
  const baseByType = {
    macro: {
      id: createId("widget"),
      type: "macro",
      title: "Macro Button",
      span: 6,
      targetOutputId: "active",
      buttonLabel: "Trigger",
      rawBytes: "90 54 64",
      releaseBytes: "80 54 00",
      pulseMs: 160
    },
    ccFader: {
      id: createId("widget"),
      type: "ccFader",
      title: "CC Fader",
      span: 6,
      targetOutputId: "active",
      channel: 1,
      controller: 1,
      min: 0,
      max: 127,
      value: 64
    },
    monitor: {
      id: createId("widget"),
      type: "monitor",
      title: "Monitor Tile",
      span: 12,
      targetOutputId: "active",
      direction: "in",
      matchType: "noteon",
      channel: "any",
      number: "any"
    }
  };

  return {
    ...baseByType[type],
    ...overrides,
    id: overrides.id || baseByType[type].id
  };
}

function createDefaultState() {
  const defaultDashboard = [
    createWidget("macro", {
      title: "C6 Pulse",
      buttonLabel: "Send C6",
      rawBytes: "90 54 64",
      releaseBytes: "80 54 00",
      pulseMs: 180
    }),
    createWidget("ccFader", {
      title: "Mod Wheel",
      controller: 1,
      value: 64
    }),
    createWidget("monitor", {
      title: "Last Note In",
      matchType: "noteon",
      direction: "in"
    })
  ];

  return {
    activeView: "overview",
    sysexEnabled: false,
    selectedOutputId: "",
    armedInputIds: [],
    inputSelectionTouched: false,
    settings: {
      compatibilityPreset: "c4hex",
      noteNameProfile: "c4",
      customOctaveShift: 0,
      channelDisplayBase: 1,
      treatNoteOnZeroAsOff: true,
      showAlternateNoteLabels: true,
      byteDisplayMode: "hex"
    },
    verifier: {
      expectedNote: 84,
      expectedChannel: 1,
      compareChannel: false
    },
    messageLabType: "noteOn",
    messageLabValues: createMessageLabDefaults(),
    messageLabPulseMs: 180,
    rawBytes: "90 54 64",
    dashboard: defaultDashboard,
    selectedWidgetId: defaultDashboard[0].id,
    eventFilter: {
      direction: "all",
      type: "all",
      query: ""
    },
    events: [],
    milestones: {
      calibrated: false,
      verifiedMatch: false,
      sentRelease: false
    }
  };
}

function mergeLoadedState(defaultState, parsed) {
  if (!parsed || typeof parsed !== "object") {
    return defaultState;
  }

  const merged = {
    ...defaultState,
    ...parsed,
    settings: {
      ...defaultState.settings,
      ...(parsed.settings || {})
    },
    verifier: {
      ...defaultState.verifier,
      ...(parsed.verifier || {})
    },
    messageLabValues: {
      ...defaultState.messageLabValues,
      ...(parsed.messageLabValues || {})
    },
    milestones: {
      ...defaultState.milestones,
      ...(parsed.milestones || {})
    }
  };

  merged.dashboard = Array.isArray(parsed.dashboard) && parsed.dashboard.length
    ? parsed.dashboard.map(widget => createWidget(widget.type || "macro", widget))
    : defaultState.dashboard;

  merged.selectedWidgetId = merged.dashboard.some(widget => widget.id === parsed.selectedWidgetId)
    ? parsed.selectedWidgetId
    : merged.dashboard[0]?.id || "";

  merged.armedInputIds = Array.isArray(parsed.armedInputIds) ? parsed.armedInputIds : [];
  merged.events = [];

  return merged;
}

function loadState() {
  const defaults = createDefaultState();

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
      || LEGACY_STORAGE_KEYS.map(key => localStorage.getItem(key)).find(Boolean);
    if (!raw) {
      return defaults;
    }

    const loaded = mergeLoadedState(defaults, JSON.parse(raw));
    if (!localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...loaded,
        events: []
      }));
    }
    return loaded;
  } catch (error) {
    console.warn("Could not load saved MidiStudio state.", error);
    return defaults;
  }
}

const state = loadState();
syncCompatibilityPreset();

function saveState() {
  const serializable = {
    ...state,
    events: []
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function initialViewFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const requestedView = params.get("view");
    return APP_VIEWS[requestedView] ? requestedView : null;
  } catch (error) {
    return null;
  }
}

function ensureValidActiveView() {
  if (!APP_VIEWS[state.activeView]) {
    state.activeView = "overview";
  }
}

function syncUrlToActiveView() {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("view", state.activeView);
    window.history.replaceState({}, "", url);
  } catch (error) {
    // Ignore URL sync failures in environments that restrict history access.
  }
}

function setSidebarOpen(nextOpen) {
  const isOpen = Boolean(nextOpen);
  document.body.classList.toggle("sidebar-open", isOpen);

  if (ui.sidebarToggle) {
    ui.sidebarToggle.setAttribute("aria-expanded", String(isOpen));
  }
}

function setActiveView(viewId) {
  if (!APP_VIEWS[viewId]) {
    return;
  }

  state.activeView = viewId;
  saveState();
  syncUrlToActiveView();
  renderAppChrome();

  if (window.innerWidth <= 920) {
    setSidebarOpen(false);
  }
}

function renderAppChrome() {
  ensureValidActiveView();
  const currentView = APP_VIEWS[state.activeView] || APP_VIEWS.overview;

  ui.appViewTitle.textContent = currentView.title;

  ui.navButtons.forEach(button => {
    const active = button.dataset.navTarget === state.activeView;
    button.classList.toggle("active", active);

    if (active) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  ui.appViews.forEach(view => {
    view.classList.toggle("active", view.dataset.appView === state.activeView);
  });
}

function matchingCompatibilityPresetKey() {
  return Object.entries(COMPATIBILITY_PRESETS).find(([key, preset]) => {
    if (key === "manual" || !preset) {
      return false;
    }

    return Object.entries(preset).every(([settingKey, value]) => state.settings[settingKey] === value);
  })?.[0] || "manual";
}

function syncCompatibilityPreset() {
  state.settings.compatibilityPreset = matchingCompatibilityPresetKey();
}

function markCalibrated() {
  if (!state.milestones) {
    state.milestones = { calibrated: false, verifiedMatch: false, sentRelease: false };
  }
  state.milestones.calibrated = true;
}

function markVerifiedMatch() {
  if (!state.milestones) {
    state.milestones = { calibrated: false, verifiedMatch: false, sentRelease: false };
  }
  if (!state.milestones.verifiedMatch) {
    state.milestones.verifiedMatch = true;
    saveState();
  }
}

function markSentRelease() {
  if (!state.milestones) {
    state.milestones = { calibrated: false, verifiedMatch: false, sentRelease: false };
  }
  state.milestones.sentRelease = true;
}

function applyCompatibilityPreset(presetKey) {
  const preset = COMPATIBILITY_PRESETS[presetKey];

  if (!presetKey || presetKey === "manual" || !preset) {
    state.settings.compatibilityPreset = "manual";
    markCalibrated();
    return;
  }

  Object.assign(state.settings, preset);
  state.settings.compatibilityPreset = presetKey;
  markCalibrated();
}

function noteProfileOffset(profile = state.settings.noteNameProfile) {
  if (profile === "custom") {
    return Number(state.settings.customOctaveShift) || 0;
  }

  return NOTE_PROFILE_OFFSETS[profile] ?? 0;
}

function noteNumberToName(noteNumber, offset = noteProfileOffset()) {
  const safe = clamp(Number(noteNumber) || 0, 0, 127);
  return `${PITCH_CLASS_NAMES[safe % 12]}${Math.floor(safe / 12) - 1 + offset}`;
}

function currentNoteName(noteNumber) {
  return noteNumberToName(noteNumber, noteProfileOffset());
}

function allNoteLabels(noteNumber) {
  return {
    c3: noteNumberToName(noteNumber, NOTE_PROFILE_OFFSETS.c3),
    c4: noteNumberToName(noteNumber, NOTE_PROFILE_OFFSETS.c4),
    c5: noteNumberToName(noteNumber, NOTE_PROFILE_OFFSETS.c5),
    custom: noteNumberToName(noteNumber, noteProfileOffset("custom"))
  };
}

function alternateNoteLabelText(noteNumber) {
  if (!state.settings.showAlternateNoteLabels) {
    return "";
  }

  const labels = allNoteLabels(noteNumber);
  return `C3 ${labels.c3} · C4 ${labels.c4} · C5 ${labels.c5}`;
}

function midiNoteToPickerParts(noteNumber) {
  const safe = clamp(Number(noteNumber) || 0, 0, 127);
  return {
    pitchClass: safe % 12,
    octave: Math.floor(safe / 12) - 1 + noteProfileOffset()
  };
}

function pickerPartsToMidiNote(pitchClass, octave) {
  return clamp((Number(octave) - noteProfileOffset() + 1) * 12 + Number(pitchClass), 0, 127);
}

function channelDisplayValue(channel) {
  if (channel == null) {
    return "";
  }

  return Number(state.settings.channelDisplayBase) === 0 ? channel - 1 : channel;
}

function channelInputToInternal(rawValue) {
  const parsed = Number.parseInt(rawValue, 10);
  if (Number.isNaN(parsed)) {
    return 1;
  }

  return clamp(Number(state.settings.channelDisplayBase) === 0 ? parsed + 1 : parsed, 1, 16);
}

function channelLabel(channel) {
  if (channel == null) {
    return "";
  }

  return `Ch ${channelDisplayValue(channel)}`;
}

function formatByte(byte) {
  const safe = clamp(Number(byte) || 0, 0, 255);
  return state.settings.byteDisplayMode === "dec"
    ? String(safe)
    : safe.toString(16).toUpperCase().padStart(2, "0");
}

function formatBytes(bytes) {
  return Array.from(bytes)
    .map(byte => formatByte(byte))
    .join(" ");
}

function formatRawInputBytes(bytes) {
  return Array.from(bytes)
    .map(byte => state.settings.byteDisplayMode === "dec" ? `d${clamp(Number(byte) || 0, 0, 255)}` : formatByte(byte))
    .join(" ");
}

function parseRawToken(token) {
  const trimmed = token.trim();

  if (!trimmed) {
    return null;
  }

  if (/^d\d+$/i.test(trimmed)) {
    return Number.parseInt(trimmed.slice(1), 10);
  }

  if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    return Number.parseInt(trimmed, 16);
  }

  if (/^[0-9a-f]{1,2}$/i.test(trimmed)) {
    return Number.parseInt(trimmed, 16);
  }

  throw new Error(`Invalid MIDI byte: ${trimmed}`);
}

function parseRawBytes(text) {
  const tokens = text.split(/[\s,]+/).filter(Boolean);

  if (!tokens.length) {
    throw new Error("Enter at least one MIDI byte.");
  }

  return tokens.map(token => {
    const value = parseRawToken(token);
    if (Number.isNaN(value) || value < 0 || value > 255) {
      throw new Error(`Byte out of range: ${token}`);
    }
    return value;
  });
}

// Escape text before it goes into an innerHTML template. Widget fields can come
// from a pasted layout and port names come from MIDI devices, so treat both as text.
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function portLabel(port) {
  const manufacturer = port?.manufacturer ? `${port.manufacturer} ` : "";
  return `${manufacturer}${port?.name || "Unnamed Port"}`.trim();
}

function isWebMidiReady() {
  return typeof WebMidi !== "undefined" && WebMidi.enabled;
}

function availableInputs() {
  return isWebMidiReady() ? WebMidi.inputs : [];
}

function availableOutputs() {
  return isWebMidiReady() ? WebMidi.outputs : [];
}

function selectedOutput() {
  if (!isWebMidiReady()) {
    return null;
  }

  return WebMidi.getOutputById(state.selectedOutputId) || availableOutputs()[0] || null;
}

function ensureValidPortSelections() {
  const outputs = availableOutputs();
  if (outputs.length && !outputs.some(output => output.id === state.selectedOutputId)) {
    state.selectedOutputId = outputs[0].id;
  }

  const validInputIds = new Set(availableInputs().map(input => input.id));
  state.armedInputIds = state.armedInputIds.filter(id => validInputIds.has(id));

  if (!state.inputSelectionTouched && availableInputs().length && state.armedInputIds.length === 0) {
    state.armedInputIds = availableInputs().map(input => input.id);
  }
}

function setStatus(message, level = "info") {
  const recovered = recoverHint(message, level);
  const copy = recovered || message;
  ui.connectionStatus.textContent = copy;
  ui.connectionStatus.classList.toggle("error", level === "error");
  ui.topbarStatus.textContent = copy;
  ui.topbarStatus.classList.toggle("error", level === "error");
  ui.topbarStatus.classList.toggle("muted", level === "info");
  if (ui.overviewReadinessChip) {
    renderOverviewReadiness();
  }
}

function recoverHint(message, level) {
  if (level !== "error") {
    return null;
  }

  const lower = String(message).toLowerCase();
  if (lower.includes("choose an output") || lower.includes("no output")) {
    return `${message} Open Routing and select an active output.`;
  }
  if (lower.includes("no web midi api") || lower.includes("has no web midi")) {
    return `${message} Safari and Firefox are unreliable for Web MIDI; Chrome or Edge is required.`;
  }
  if (lower.includes("could not enable midi") || lower.includes("webmidi.js did not load")) {
    return `${message} Use Chrome or Edge, allow MIDI permission, then try Connect again.`;
  }
  if (lower.includes("invalid midi byte") || lower.includes("enter at least one")) {
    return `${message} Use hex like 90 54 64, or decimal with a d prefix such as d144.`;
  }
  if (lower.includes("could not import layout")) {
    return `${message} Paste JSON with a dashboard array, then try Import again.`;
  }
  if (lower.includes("connect midi before using panic") || lower.includes("before using panic")) {
    return `${message} Open Overview or Routing and Connect MIDI first.`;
  }
  return message;
}

function timestampLabel(timestamp) {
  return new Date(timestamp).toLocaleTimeString();
}

function describeMidiBytes(bytes) {
  const data = Array.from(bytes);
  const status = data[0] ?? 0;
  const systemType = {
    0xF0: { type: "sysex", number: null, value: data.length },
    0xF1: { type: "timecode", number: null, value: data[1] ?? 0 },
    0xF2: {
      type: "songposition",
      number: null,
      value: ((data[2] ?? 0) << 7) + (data[1] ?? 0)
    },
    0xF3: { type: "songselect", number: null, value: data[1] ?? 0 },
    0xF6: { type: "tunerequest", number: null, value: null },
    0xF8: { type: "clock", number: null, value: null },
    0xFA: { type: "start", number: null, value: null },
    0xFB: { type: "continue", number: null, value: null },
    0xFC: { type: "stop", number: null, value: null },
    0xFE: { type: "activesensing", number: null, value: null },
    0xFF: { type: "reset", number: null, value: null }
  };

  if (status >= 0x80 && status <= 0xEF) {
    const command = status & 0xF0;
    const channel = (status & 0x0F) + 1;

    if (command === 0x80) {
      return {
        type: "noteoff",
        channel,
        number: data[1] ?? 0,
        value: data[2] ?? 0
      };
    }

    if (command === 0x90) {
      const velocity = data[2] ?? 0;
      if (velocity === 0 && state.settings.treatNoteOnZeroAsOff) {
        return {
          type: "noteoff",
          channel,
          number: data[1] ?? 0,
          value: velocity,
          viaNoteOnZero: true
        };
      }

      return {
        type: "noteon",
        channel,
        number: data[1] ?? 0,
        value: velocity
      };
    }

    if (command === 0xA0) {
      return {
        type: "keyaftertouch",
        channel,
        number: data[1] ?? 0,
        value: data[2] ?? 0
      };
    }

    if (command === 0xB0) {
      return {
        type: "controlchange",
        channel,
        number: data[1] ?? 0,
        value: data[2] ?? 0
      };
    }

    if (command === 0xC0) {
      return {
        type: "programchange",
        channel,
        number: data[1] ?? 0,
        value: data[1] ?? 0
      };
    }

    if (command === 0xD0) {
      return {
        type: "channelaftertouch",
        channel,
        number: null,
        value: data[1] ?? 0
      };
    }

    if (command === 0xE0) {
      const bend = ((data[2] ?? 0) << 7) + (data[1] ?? 0);
      return {
        type: "pitchbend",
        channel,
        number: null,
        value: bend
      };
    }
  }

  if (systemType[status]) {
    return {
      ...systemType[status],
      channel: null
    };
  }

  return {
    type: "raw",
    channel: null,
    number: null,
    value: null
  };
}

function formatEventSummary(event) {
  const noteName = event.number != null ? currentNoteName(event.number) : "";

  switch (event.type) {
    case "noteon":
      return `Note On ${noteName} vel ${event.value ?? 0}`;
    case "noteoff":
      return `Note Off ${noteName} vel ${event.value ?? 0}${event.viaNoteOnZero ? " via Note On 0" : ""}`;
    case "keyaftertouch":
      return `Poly Aftertouch ${noteName} pressure ${event.value ?? 0}`;
    case "controlchange":
      return `CC ${event.number ?? 0} value ${event.value ?? 0}`;
    case "programchange":
      return `Program ${event.value ?? 0}`;
    case "channelaftertouch":
      return `Channel Pressure ${event.value ?? 0}`;
    case "pitchbend":
      return `Pitch Bend ${event.value ?? 0}`;
    case "songposition":
      return `Song Position ${event.value ?? 0}`;
    case "songselect":
      return `Song Select ${event.value ?? 0}`;
    case "sysex":
      return `SysEx ${event.bytes.length} bytes`;
    case "clock":
      return "Timing Clock";
    case "start":
      return "Transport Start";
    case "continue":
      return "Transport Continue";
    case "stop":
      return "Transport Stop";
    case "tunerequest":
      return "Tune Request";
    case "reset":
      return "System Reset";
    case "activesensing":
      return "Active Sensing";
    case "timecode":
      return `Time Code ${event.value ?? 0}`;
    default:
      return `Raw ${formatBytes(event.bytes)}`;
  }
}

function pushEvent(direction, port, bytes, explicitType = null) {
  const description = describeMidiBytes(bytes);
  const eventRecord = {
    id: createId("evt"),
    timestamp: Date.now(),
    direction,
    portId: port?.id || "",
    portName: portLabel(port),
    bytes: Array.from(bytes),
    type: explicitType || description.type,
    channel: description.channel,
    number: description.number,
    value: description.value,
    viaNoteOnZero: Boolean(description.viaNoteOnZero)
  };

  state.events.unshift(eventRecord);
  state.events = state.events.slice(0, MAX_EVENTS);

  if (direction === "in") {
    applyLearnIfArmed(eventRecord);
  }

  renderStats();
  renderDashboard();
  renderVerifier();
  renderEventList();
  renderOverviewReadiness();
}

function getQuickValues(type = state.messageLabType) {
  const definition = QUICK_MESSAGE_DEFINITIONS[type];
  const current = state.messageLabValues[type] || {};

  return Object.fromEntries(
    definition.fields.map(field => {
      const parsed = Number.parseInt(current[field.id], 10);
      return [field.id, clamp(Number.isNaN(parsed) ? field.value : parsed, field.min, field.max)];
    })
  );
}

function buildQuickBytes(type = state.messageLabType) {
  return QUICK_MESSAGE_DEFINITIONS[type].build(getQuickValues(type));
}

function buildQuickReleaseBytes(type = state.messageLabType) {
  const values = getQuickValues(type);

  if (type === "noteOn") {
    return [0x80 + values.channel - 1, values.note, 0];
  }

  if (type === "controlChange") {
    return [0xB0 + values.channel - 1, values.controller, 0];
  }

  if (type === "pitchBend") {
    return [0xE0 + values.channel - 1, 0x00, 0x40];
  }

  return null;
}

function sendQuickWithRelease() {
  const bytes = buildQuickBytes();
  const release = buildQuickReleaseBytes();
  const pulseMs = clamp(Number(state.messageLabPulseMs) || 0, 0, 5000);
  const label = QUICK_MESSAGE_DEFINITIONS[state.messageLabType].label;

  sendBytes(bytes, label);

  if (!release) {
    setStatus(`${label} has no automatic release. Sent once.`);
    return;
  }

  markSentRelease();
  saveState();
  renderOverviewReadiness();

  if (pulseMs <= 0) {
    sendBytes(release, `${label} release`);
    return;
  }

  window.setTimeout(() => {
    sendBytes(release, `${label} release`);
  }, pulseMs);
}

function armLearn(target) {
  learnArm = target;
  const label = target?.label || "next MIDI event";
  setStatus(`MIDI Learn armed for ${label}. Play a note or move a controller.`);
  renderInspector();
  renderVerifier();
  renderOverviewReadiness();
}

function clearLearnArm(silent = false) {
  if (!learnArm) {
    return;
  }

  learnArm = null;
  if (!silent) {
    setStatus("MIDI Learn cancelled.");
  }
  renderInspector();
  renderVerifier();
  renderOverviewReadiness();
}

function applyLearnIfArmed(event) {
  if (!learnArm) {
    return;
  }

  const target = learnArm;

  if (target.kind === "verifier") {
    if (event.type !== "noteon" && event.type !== "noteoff") {
      return;
    }
    state.verifier.expectedNote = clamp(Number(event.number) || 0, 0, 127);
    if (event.channel) {
      state.verifier.expectedChannel = event.channel;
    }
    learnArm = null;
    saveState();
    setStatus(`Verifier learned ${currentNoteName(state.verifier.expectedNote)}.`);
    renderVerifier();
    renderOverviewReadiness();
    return;
  }

  if (target.kind === "widget") {
    const widget = state.dashboard.find(item => item.id === target.widgetId);
    if (!widget) {
      learnArm = null;
      return;
    }

    if (widget.type === "ccFader") {
      if (event.type !== "controlchange") {
        return;
      }
      widget.channel = clamp(Number(event.channel) || 1, 1, 16);
      widget.controller = clamp(Number(event.number) || 0, 0, 127);
      if (typeof event.value === "number") {
        widget.value = clamp(event.value, widget.min, widget.max);
      }
      learnArm = null;
      saveState();
      setStatus(`Learned CC ${widget.controller} on ${channelLabel(widget.channel)}.`);
      renderDashboard();
      renderInspector();
      return;
    }

    if (widget.type === "monitor") {
      widget.direction = "in";
      widget.matchType = event.type || "all";
      widget.channel = event.channel ? String(event.channel) : "any";
      widget.number = event.number != null ? String(event.number) : "any";
      learnArm = null;
      saveState();
      setStatus(`Monitor learned ${formatEventSummary(event)}.`);
      renderDashboard();
      renderInspector();
      return;
    }

    if (widget.type === "macro") {
      widget.rawBytes = formatRawInputBytes(event.bytes);
      if (event.type === "noteon") {
        widget.releaseBytes = formatRawInputBytes([
          0x80 + (clamp(Number(event.channel) || 1, 1, 16) - 1),
          clamp(Number(event.number) || 0, 0, 127),
          0
        ]);
      }
      learnArm = null;
      saveState();
      setStatus(`Macro learned ${formatBytes(event.bytes)}.`);
      renderDashboard();
      renderInspector();
    }
  }
}

function activationNextStep({ ready, output, armed, heardNote, verifiedMatch, sentRelease }) {
  if (!browserSupportsWebMidi()) {
    return {
      title: "Use a Chromium browser",
      detail: "Web MIDI is required. Open this page in Chrome or Edge on desktop.",
      cta: null
    };
  }
  if (!ready) {
    return {
      title: "Connect MIDI",
      detail: "Grant browser access so ports appear. This stays local in your browser.",
      cta: { label: "Connect MIDI", attrs: 'data-action="connect-midi"' }
    };
  }
  if (!output) {
    return {
      title: "Choose an active output",
      detail: "Pick the port you will send to before testing a note.",
      cta: { label: "Open Routing", attrs: 'data-nav-target="routing"' }
    };
  }
  if (!armed) {
    return {
      title: "Arm an input",
      detail: "Watch at least one input so the verifier can hear a real note.",
      cta: { label: "Arm Inputs", attrs: 'data-nav-target="routing"' }
    };
  }
  if (!heardNote || !verifiedMatch) {
    return {
      title: "Calibrate & verify",
      detail: "Quick Match your DAW labels, then Learn Next Note until you see Match confirmed.",
      cta: { label: "Calibrate & Verify", attrs: 'data-nav-target="routing"' }
    };
  }
  if (!sentRelease) {
    return {
      title: "Send & Release",
      detail: "Prove the route with a paired Note On / Note Off so nothing hangs. Panic (P) is there if you need it.",
      cta: { label: "Open Composer", attrs: 'data-nav-target="composer"' }
    };
  }
  return {
    title: "Studio ready",
    detail: "Truth path complete. Build a dashboard, inspect the timeline, or keep verifying.",
    cta: { label: "Open Dashboard", attrs: 'data-nav-target="dashboard"' }
  };
}

function renderOverviewReadiness() {
  if (!ui.overviewReadiness || !ui.overviewReadinessChip) {
    return;
  }

  const ready = isWebMidiReady();
  const output = selectedOutput();
  const inputs = availableInputs();
  const armed = state.armedInputIds.length;
  const preset = state.settings.compatibilityPreset;
  const presetDisplay = {
    manual: "Manual",
    c3hex: "C3 / 1-16 / Hex",
    c4hex: "C4 / 1-16 / Hex",
    c5hex: "C5 / 1-16 / Hex",
    tech0: "C4 / 0-15 / Hex",
    decimal: "C4 / 1-16 / Decimal"
  }[preset] || String(preset);

  const steps = [
    {
      title: "MIDI access",
      ready,
      detail: ready
        ? `SysEx ${state.sysexEnabled ? "on" : "off"}`
        : (browserSupportsWebMidi() ? "Browser permission required" : "Web MIDI API missing in this browser"),
      action: ready ? null : { label: "Connect MIDI", attrs: 'data-action="connect-midi"' }
    },
    {
      title: "Active output",
      ready: Boolean(output),
      detail: output ? output.name : (ready ? "No output selected" : "Connect to choose an output"),
      action: { label: "Open Routing", attrs: 'data-nav-target="routing"' }
    },
    {
      title: "Armed inputs",
      ready: ready && armed > 0,
      detail: ready ? `${armed} of ${inputs.length} watching` : "Waiting for ports",
      action: { label: "Arm Inputs", attrs: 'data-nav-target="routing"' }
    },
    {
      title: "Compatibility",
      ready: true,
      detail: presetDisplay,
      action: { label: "Calibrate", attrs: 'data-nav-target="routing"' }
    }
  ];

  const readyCount = steps.filter(step => step.ready).length;
  // Reserve chip.match ceremony for verifier Match confirmed — not readiness.
  const chipTone = !ready ? "muted" : learnArm ? "learn-armed" : readyCount === steps.length ? "ready-tone" : "";
  ui.overviewReadinessChip.textContent = !ready
    ? "Waiting for MIDI"
    : learnArm
      ? "Learn armed"
      : `${readyCount}/${steps.length} ready`;
  ui.overviewReadinessChip.className = `chip ${chipTone}`.trim();

  if (ui.overviewConnect) {
    ui.overviewConnect.textContent = ready ? "Reconnect MIDI" : "Connect MIDI";
  }

  const heardNote = state.events.some(
    event => event.direction === "in" && (event.type === "noteon" || event.type === "noteoff")
  );
  const verifiedMatch = Boolean(state.milestones?.verifiedMatch);
  const sentRelease = Boolean(state.milestones?.sentRelease);
  const calibrated = Boolean(state.milestones?.calibrated);

  const next = activationNextStep({
    ready,
    output,
    armed: armed > 0,
    heardNote,
    verifiedMatch,
    sentRelease
  });
  if (ui.overviewNextStep) {
    ui.overviewNextStep.innerHTML = `
      <div class="next-step-copy">
        <p class="panel-kicker">Next step</p>
        <h3 class="next-step-title">${escapeHtml(next.title)}</h3>
        <p class="next-step-detail">${escapeHtml(next.detail)}</p>
      </div>
      ${next.cta ? `<button class="primary" ${next.cta.attrs}>${next.cta.label}</button>` : ""}
    `;
  }

  if (ui.activationPath) {
    const pathSteps = [
      { id: "connect", label: "Connect", done: ready },
      { id: "calibrate", label: "Calibrate", done: ready && calibrated },
      { id: "verify", label: "Verify", done: ready && verifiedMatch },
      { id: "send", label: "Send safely", done: ready && sentRelease }
    ];
    ui.activationPath.innerHTML = pathSteps.map((step, index) => `
      <li class="activation-step ${step.done ? "done" : ""}" data-activation="${step.id}">
        <span class="activation-index" aria-hidden="true">${index + 1}</span>
        <span class="activation-label">${step.label}</span>
      </li>
    `).join("");
  }

  ui.overviewReadiness.innerHTML = steps.map(step => `
    <article class="readiness-item ${step.ready ? "ready" : "pending"}">
      <div class="readiness-copy">
        <span class="readiness-title">${escapeHtml(step.title)}</span>
        <span class="readiness-detail">${escapeHtml(step.detail)}</span>
      </div>
      ${step.action ? `<button class="ghost mini" ${step.action.attrs}>${step.action.label}</button>` : `<span class="readiness-mark" aria-hidden="true">Ready</span>`}
    </article>
  `).join("");

  if (ui.panicButtons) {
    const canPanic = Boolean(ready && output);
    ui.panicButtons.forEach(button => {
      button.disabled = !canPanic;
      button.setAttribute("aria-disabled", canPanic ? "false" : "true");
      button.title = canPanic
        ? "Send All Notes Off (CC 123) on all channels to the active output (shortcut P)"
        : "Connect MIDI and choose an active output before Panic";
      button.setAttribute(
        "aria-label",
        canPanic
          ? "Panic: send All Notes Off on all channels to the active output. Shortcut P."
          : "Panic unavailable. Connect MIDI and choose an active output first."
      );
    });
  }
}

function quickPreviewText() {
  try {
    const values = getQuickValues();
    const bytes = buildQuickBytes();
    const noteCopy = typeof values.note === "number" ? ` (${currentNoteName(values.note)})` : "";
    return `Preview: ${formatBytes(bytes)}${noteCopy}`;
  } catch (error) {
    return `Preview error: ${error.message}`;
  }
}

function noteOctaveOptions() {
  const min = Math.floor(0 / 12) - 1 + noteProfileOffset();
  const max = Math.floor(127 / 12) - 1 + noteProfileOffset();
  const values = [];

  for (let octave = min; octave <= max; octave += 1) {
    values.push(octave);
  }

  return values;
}

function renderNotePickerSelects(noteNumber, partAttributeName = "data-note-part") {
  const parts = midiNoteToPickerParts(noteNumber);

  return `
    <div class="note-picker-row">
      <select ${partAttributeName}="pitchClass">
        ${PITCH_CLASS_NAMES.map((name, index) => `
          <option value="${index}" ${parts.pitchClass === index ? "selected" : ""}>${name}</option>
        `).join("")}
      </select>
      <select ${partAttributeName}="octave">
        ${noteOctaveOptions().map(octave => `
          <option value="${octave}" ${parts.octave === octave ? "selected" : ""}>Oct ${octave}</option>
        `).join("")}
      </select>
    </div>
  `;
}

function renderNoteHint(noteNumber) {
  const alternate = alternateNoteLabelText(noteNumber);
  return `<div class="field-hint">${noteNumber} = ${currentNoteName(noteNumber)}${alternate ? ` · ${alternate}` : ""}</div>`;
}

function renderMessageLabField(field, currentValue) {
  if (field.id !== "note") {
    const displayValue = field.id === "channel" ? channelDisplayValue(currentValue) : currentValue;
    const minValue = field.id === "channel" && Number(state.settings.channelDisplayBase) === 0 ? 0 : field.min;
    const maxValue = field.id === "channel" && Number(state.settings.channelDisplayBase) === 0 ? 15 : field.max;
    return `
      <label>
        ${field.label}
        <input
          type="${field.type}"
          min="${minValue}"
          max="${maxValue}"
          value="${displayValue}"
          data-message-field="${field.id}"
        >
      </label>
    `;
  }

  return `
    <label class="note-field">
      ${field.label}
      <input
        type="${field.type}"
        min="${field.min}"
        max="${field.max}"
        value="${currentValue}"
        data-message-field="${field.id}"
      >
      ${renderNotePickerSelects(currentValue, "data-note-part")}
      ${renderNoteHint(currentValue)}
    </label>
  `;
}

function resolveWidgetOutput(widget) {
  if (!isWebMidiReady()) {
    return null;
  }

  if (widget.targetOutputId && widget.targetOutputId !== "active") {
    return WebMidi.getOutputById(widget.targetOutputId) || selectedOutput();
  }

  return selectedOutput();
}

function sendBytes(bytes, label, outputOverride = null) {
  const output = outputOverride || selectedOutput();

  if (!output) {
    setStatus("Choose an output before sending MIDI.", "error");
    return;
  }

  try {
    output.send(bytes);
    pushEvent("out", output, bytes);
    setStatus(`Sent ${label} to ${output.name}.`);
  } catch (error) {
    setStatus(`Send failed: ${error.message}`, "error");
  }
}

function latestMatchingEvent(widget) {
  return state.events.find(event => {
    const directionMatch = widget.direction === "all" ? true : event.direction === widget.direction;
    const typeMatch = widget.matchType === "all" ? true : event.type === widget.matchType;
    const channelMatch = widget.channel === "any" || widget.channel === "" ? true : event.channel === Number(widget.channel);
    const numberMatch = widget.number === "any" || widget.number === "" ? true : event.number === Number(widget.number);
    return directionMatch && typeMatch && channelMatch && numberMatch;
  }) || null;
}

function attachInputListener(input) {
  if (midiInputListeners.has(input.id)) {
    return;
  }

  const listener = input.addListener("midimessage", event => {
    if (!state.armedInputIds.includes(input.id)) {
      return;
    }

    const bytes = event.message?.data || event.data || [];
    pushEvent("in", input, bytes);
  });

  midiInputListeners.set(input.id, listener);
}

function attachInputListeners() {
  availableInputs().forEach(input => attachInputListener(input));
}

function attachWebMidiListeners() {
  if (webMidiListenersAttached || !isWebMidiReady()) {
    return;
  }

  WebMidi.addListener("connected", event => {
    if (event.port?.type === "input") {
      attachInputListener(event.port);
    }
    ensureValidPortSelections();
    renderAll();
    setStatus(`Port connected: ${portLabel(event.port)}.`);
  });

  WebMidi.addListener("disconnected", event => {
    midiInputListeners.delete(event.port?.id);
    ensureValidPortSelections();
    renderAll();
    setStatus(`Port disconnected: ${portLabel(event.port)}.`);
  });

  WebMidi.addListener("portschanged", () => {
    ensureValidPortSelections();
    renderAll();
  });

  webMidiListenersAttached = true;
}

function browserSupportsWebMidi() {
  return typeof navigator !== "undefined" && typeof navigator.requestMIDIAccess === "function";
}

/**
 * MIDI CC 123 All Notes Off on every channel for one output.
 * Prefer this over guessing stuck note numbers.
 */
function buildAllNotesOffBytes() {
  const messages = [];
  for (let channel = 1; channel <= 16; channel += 1) {
    messages.push([0xb0 + channel - 1, 123, 0]);
  }
  return messages;
}

function panicAllNotesOff({ silent = false, record = true } = {}) {
  const output = selectedOutput();
  if (!isWebMidiReady()) {
    if (!silent) {
      setStatus("Connect MIDI before using Panic.", "error");
    }
    return false;
  }
  if (!output) {
    if (!silent) {
      setStatus("Choose an output before using Panic.", "error");
    }
    return false;
  }

  try {
    const messages = buildAllNotesOffBytes();
    messages.forEach(bytes => {
      output.send(bytes);
    });
    // One timeline row summarizing CC 123 — not sixteen noisy rows.
    if (record) {
      pushEvent("out", output, [0xb0, 123, 0], "controlchange");
    }
    if (!silent) {
      setStatus(`Panic: All Notes Off sent to ${output.name} (all channels).`);
    }
    return true;
  } catch (error) {
    if (!silent) {
      setStatus(`Panic failed: ${error.message}`, "error");
    }
    return false;
  }
}

async function connectMidi() {
  if (typeof WebMidi === "undefined") {
    setStatus("WEBMIDI.js did not load. Check your connection and reload.", "error");
    return;
  }

  if (!browserSupportsWebMidi()) {
    setStatus(
      "This browser has no Web MIDI API. Use Chrome or Edge on desktop, then try Connect again.",
      "error"
    );
    return;
  }

  try {
    if (WebMidi.enabled && WebMidi.sysexEnabled !== state.sysexEnabled) {
      await WebMidi.disable();
      midiInputListeners.clear();
      webMidiListenersAttached = false;
    }

    if (!WebMidi.enabled) {
      await WebMidi.enable({ sysex: state.sysexEnabled });
    }

    ensureValidPortSelections();
    attachInputListeners();
    attachWebMidiListeners();
    renderAll();
    setStatus(`WEBMIDI.js ready. SysEx: ${WebMidi.sysexEnabled ? "on" : "off"}.`);
  } catch (error) {
    setStatus(`Could not enable MIDI: ${error.message}`, "error");
  }
}

function renderStats() {
  const output = selectedOutput();
  const inCount = state.events.filter(event => event.direction === "in").length;
  const outCount = state.events.filter(event => event.direction === "out").length;
  const values = {
    inputsActive: String(state.armedInputIds.length),
    activeOutput: output ? output.name : "-",
    traffic: `${inCount} / ${outCount}`,
    widgetCount: String(state.dashboard.length)
  };

  Object.entries(ui.stats).forEach(([key, nodes]) => {
    nodes.forEach(node => {
      node.textContent = values[key];
      if (key === "activeOutput") {
        node.title = values[key];
      }
    });
  });
}

function renderConnections() {
  const ready = isWebMidiReady();
  const outputs = availableOutputs();
  const inputs = availableInputs();

  ui.sysexEnabled.checked = state.sysexEnabled;
  ui.refreshButton.disabled = !ready;

  ui.activeOutputSelect.innerHTML = outputs.length
    ? outputs.map(output => `<option value="${escapeHtml(output.id)}">${escapeHtml(portLabel(output))}</option>`).join("")
    : `<option value="">No outputs available</option>`;

  ui.activeOutputSelect.disabled = !outputs.length;
  if (outputs.length) {
    ui.activeOutputSelect.value = state.selectedOutputId || outputs[0].id;
  }

  ui.inputList.innerHTML = inputs.length
    ? inputs.map(input => `
      <label class="check-item">
        <input type="checkbox" data-input-id="${escapeHtml(input.id)}" ${state.armedInputIds.includes(input.id) ? "checked" : ""}>
        <span class="check-copy">
          <span class="check-title">${escapeHtml(portLabel(input))}</span>
          <span class="check-meta">${escapeHtml(input.id)}</span>
        </span>
      </label>
    `).join("")
    : `<div class="check-meta">No inputs available yet.</div>`;
}

function renderCompatibility() {
  ui.compatibilityPreset.value = state.settings.compatibilityPreset;
  ui.byteDisplayMode.value = state.settings.byteDisplayMode;
  ui.noteNameProfile.value = state.settings.noteNameProfile;
  ui.channelDisplayBase.value = String(state.settings.channelDisplayBase);
  ui.customOctaveShift.value = String(state.settings.customOctaveShift);
  ui.customOctaveShift.disabled = state.settings.noteNameProfile !== "custom";
  ui.treatNoteOnZeroAsOff.checked = state.settings.treatNoteOnZeroAsOff;
  ui.showAlternateNoteLabels.checked = state.settings.showAlternateNoteLabels;
}

function renderVerifier() {
  const latestIncoming = state.events.find(event => event.direction === "in");
  const latestIncomingNote = state.events.find(event => event.direction === "in" && (event.type === "noteon" || event.type === "noteoff"));
  const expectedNote = clamp(Number(state.verifier.expectedNote) || 0, 0, 127);
  const expectedChannel = clamp(Number(state.verifier.expectedChannel) || 1, 1, 16);
  const compareChannel = Boolean(state.verifier.compareChannel);
  const noteMatches = latestIncomingNote ? latestIncomingNote.number === expectedNote : false;
  const channelMatches = latestIncomingNote ? (!compareChannel || latestIncomingNote.channel === expectedChannel) : false;
  const verificationMatches = latestIncomingNote ? noteMatches && channelMatches : false;
  const verificationTone = !latestIncomingNote ? "pending" : verificationMatches ? "match" : "mismatch";
  const verificationValue = !latestIncomingNote ? "Waiting for note" : verificationMatches ? "Match confirmed" : "Check mapping";
  if (verificationMatches) {
    markVerifiedMatch();
  }
  const expectedSummary = `${expectedNote} / ${currentNoteName(expectedNote)}`;
  const expectedChannelCopy = compareChannel ? channelLabel(expectedChannel) : "Channel comparison off";
  const receivedSummary = latestIncomingNote ? `${latestIncomingNote.number} / ${currentNoteName(latestIncomingNote.number)}` : "No note received yet";
  const verificationCopy = !latestIncomingNote
    ? "Send a note into an armed input to compare against the target below."
    : verificationMatches
      ? `Received ${receivedSummary}${compareChannel ? ` on ${channelLabel(latestIncomingNote.channel)}` : ""}.`
      : `Expected ${expectedSummary}${compareChannel ? ` on ${channelLabel(expectedChannel)}` : ""}, received ${receivedSummary}${latestIncomingNote.channel ? ` on ${channelLabel(latestIncomingNote.channel)}` : ""}.`;
  const verificationChip = `<span class="chip ${verificationTone}" role="status">${verificationValue}</span>`;

  if (!latestIncoming) {
    ui.inputVerifier.innerHTML = `
      <div class="verifier-controls">
        <label class="field-stack note-field">
          Expected Note
          <input id="verifier-expected-note" type="number" min="0" max="127" value="${expectedNote}">
          ${renderNotePickerSelects(expectedNote, "data-verifier-note-part")}
          ${renderNoteHint(expectedNote)}
        </label>
        <div class="field-grid tight">
          <label>
            Expected Channel
            <input id="verifier-expected-channel" type="number" min="${Number(state.settings.channelDisplayBase) === 0 ? 0 : 1}" max="${Number(state.settings.channelDisplayBase) === 0 ? 15 : 16}" value="${channelDisplayValue(expectedChannel)}">
          </label>
          <label class="toggle verifier-toggle">
            <input id="verifier-compare-channel" type="checkbox" ${compareChannel ? "checked" : ""}>
            <span>Also compare channel</span>
          </label>
        </div>
        <div class="button-row compact-row">
          <button id="verifier-learn-next" class="ghost mini ${learnArm?.kind === "verifier" ? "learn-armed" : ""}">${learnArm?.kind === "verifier" ? "Listening…" : "Learn Next Note"}</button>
        </div>
      </div>
      <div class="inspector-empty">
        Arm an input, then play or send a note to verify names, channels, and event interpretation against your target.
      </div>
    `;
    return;
  }

  const noteProfiles = latestIncomingNote && state.settings.showAlternateNoteLabels
    ? Object.entries({
      "C3 Mode": allNoteLabels(latestIncomingNote.number).c3,
      "C4 Mode": allNoteLabels(latestIncomingNote.number).c4,
      "C5 Mode": allNoteLabels(latestIncomingNote.number).c5,
      "Current": currentNoteName(latestIncomingNote.number)
    }).map(([label, value]) => `
      <div class="metric-inline">
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `).join("")
    : "";

  ui.inputVerifier.innerHTML = `
    <div class="verifier-controls">
      <label class="field-stack note-field">
        Expected Note
        <input id="verifier-expected-note" type="number" min="0" max="127" value="${expectedNote}">
        ${renderNotePickerSelects(expectedNote, "data-verifier-note-part")}
        ${renderNoteHint(expectedNote)}
      </label>
      <div class="field-grid tight">
        <label>
          Expected Channel
          <input id="verifier-expected-channel" type="number" min="${Number(state.settings.channelDisplayBase) === 0 ? 0 : 1}" max="${Number(state.settings.channelDisplayBase) === 0 ? 15 : 16}" value="${channelDisplayValue(expectedChannel)}">
        </label>
        <label class="toggle verifier-toggle">
          <input id="verifier-compare-channel" type="checkbox" ${compareChannel ? "checked" : ""}>
          <span>Also compare channel</span>
        </label>
      </div>
      <div class="button-row compact-row">
        <button id="verifier-learn-last" class="ghost mini" ${latestIncomingNote ? "" : "disabled"}>Use Last Note</button>
        <button id="verifier-learn-next" class="ghost mini ${learnArm?.kind === "verifier" ? "learn-armed" : ""}">${learnArm?.kind === "verifier" ? "Listening…" : "Learn Next Note"}</button>
      </div>
    </div>
    <div class="verifier-grid">
      <article class="metric-card ${verificationTone}">
        <span class="metric-label">Verification</span>
        <div class="metric-value verifier-result">${verificationChip}</div>
        <span class="metric-copy">${verificationCopy}</span>
      </article>
      <article class="metric-card">
        <span class="metric-label">Expected</span>
        <span class="metric-value">${expectedSummary}</span>
        <span class="metric-copy">${expectedChannelCopy}</span>
      </article>
      <article class="metric-card">
        <span class="metric-label">Last Event</span>
        <span class="metric-value">${formatEventSummary(latestIncoming)}</span>
        <span class="metric-copy">${timestampLabel(latestIncoming.timestamp)}</span>
      </article>
      <article class="metric-card">
        <span class="metric-label">Port</span>
        <span class="metric-value">${escapeHtml(latestIncoming.portName)}</span>
        <span class="metric-copy">${latestIncoming.channel ? channelLabel(latestIncoming.channel) : "System message"}</span>
      </article>
      <article class="metric-card">
        <span class="metric-label">Raw Bytes</span>
        <span class="metric-value">${formatBytes(latestIncoming.bytes)}</span>
        <span class="metric-copy">${latestIncoming.type} in ${state.settings.byteDisplayMode.toUpperCase()}</span>
      </article>
      ${latestIncomingNote ? `
        <article class="metric-card">
          <span class="metric-label">Received Note</span>
          <span class="metric-value">${receivedSummary}</span>
          <span class="metric-copy">${latestIncomingNote.channel ? channelLabel(latestIncomingNote.channel) : "System"} · Velocity ${latestIncomingNote.value ?? 0}${latestIncomingNote.viaNoteOnZero ? " · Note On 0 interpreted as Note Off" : ""}</span>
        </article>
      ` : ""}
    </div>
    ${noteProfiles ? `
      <div class="metric-stack">
        <span class="metric-label">Alternate Labels</span>
        ${noteProfiles}
      </div>
    ` : ""}
  `;
}

function renderMessageLab() {
  ui.messageTypeSelect.innerHTML = Object.entries(QUICK_MESSAGE_DEFINITIONS)
    .map(([type, definition]) => `<option value="${type}">${definition.label}</option>`)
  .join("");
  ui.messageTypeSelect.value = state.messageLabType;

  const definition = QUICK_MESSAGE_DEFINITIONS[state.messageLabType];
  const values = getQuickValues();
  const canRelease = Boolean(buildQuickReleaseBytes());

  ui.messageFields.innerHTML = definition.fields
    .map(field => renderMessageLabField(field, values[field.id]))
    .join("");

  ui.quickPreview.textContent = quickPreviewText();
  ui.rawBytes.value = state.rawBytes;
  if (ui.messagePulseMs) {
    ui.messagePulseMs.value = String(state.messageLabPulseMs ?? 180);
  }
  if (ui.sendQuickRelease) {
    ui.sendQuickRelease.disabled = !canRelease;
    ui.sendQuickRelease.title = canRelease
      ? "Send the message, then send an automatic release after the pulse length"
      : "Automatic release is available for Note On, Control Change, and Pitch Bend";
  }
}

function widgetTargetLabel(widget) {
  if (widget.targetOutputId === "active") {
    return "Active output";
  }

  const output = isWebMidiReady() ? WebMidi.getOutputById(widget.targetOutputId) : null;
  return output ? output.name : "Saved output";
}

function renderMacroWidget(widget) {
  return `
    <div class="widget-body">
      <button class="primary macro-button" data-widget-action="trigger-macro" data-widget-id="${escapeHtml(widget.id)}">
        ${escapeHtml(widget.buttonLabel)}
      </button>
      <div class="widget-foot">Raw: <span class="code-pill">${escapeHtml(widget.rawBytes || "--")}</span></div>
      <div class="widget-foot">Release: <span class="code-pill">${escapeHtml(widget.releaseBytes || "--")}</span> after ${escapeHtml(widget.pulseMs)}ms</div>
    </div>
  `;
}

function renderFaderWidget(widget) {
  return `
    <div class="widget-body">
      <div class="fader-shell">
        <div class="fader-readout">
          <span class="fader-value">${escapeHtml(widget.value)}</span>
          <span class="widget-foot">CC ${escapeHtml(widget.controller)} / ${escapeHtml(channelLabel(widget.channel))}</span>
        </div>
        <input
          class="fader-range"
          type="range"
          min="${escapeHtml(widget.min)}"
          max="${escapeHtml(widget.max)}"
          value="${escapeHtml(widget.value)}"
          data-widget-action="move-fader"
          data-widget-id="${escapeHtml(widget.id)}"
        >
      </div>
    </div>
  `;
}

function renderMonitorWidget(widget) {
  const latest = latestMatchingEvent(widget);
  const headline = latest
    ? latest.number != null && latest.type.startsWith("note")
      ? `${latest.number} / ${currentNoteName(latest.number)}`
      : latest.value != null
        ? String(latest.value)
        : latest.type
    : "Waiting";

  const summary = latest
    ? `${formatEventSummary(latest)} on ${escapeHtml(latest.portName)}`
    : "No matching events yet.";

  return `
    <div class="widget-body">
      <div class="monitor-value">${headline}</div>
      <div class="monitor-summary">
        <div class="widget-foot">${summary}</div>
        <div class="widget-foot">${latest ? timestampLabel(latest.timestamp) : "Live monitor idle"}</div>
      </div>
    </div>
  `;
}

function renderDashboard() {
  if (!state.dashboard.length) {
    ui.dashboardGrid.innerHTML = `
      <div class="empty-dashboard">
        <h3>Build your first control</h3>
        <p>Add a macro, fader, or monitor from the Widget Kit. Use Learn From MIDI to map it from live traffic.</p>
        <div class="button-row" style="justify-content:center;margin-top:14px;">
          <button class="primary" data-nav-target="composer">Open Widget Kit</button>
        </div>
      </div>
    `;
    return;
  }

  ui.dashboardGrid.innerHTML = state.dashboard.map(widget => {
    const selected = widget.id === state.selectedWidgetId ? "selected" : "";
    const spanClass = Number(widget.span) === 12 ? "span-12" : "";
    const body = widget.type === "macro"
      ? renderMacroWidget(widget)
      : widget.type === "ccFader"
        ? renderFaderWidget(widget)
        : renderMonitorWidget(widget);

    return `
      <article class="widget-card ${escapeHtml(widget.type)} ${selected} ${spanClass}" data-widget-id="${escapeHtml(widget.id)}">
        <div class="widget-head">
          <div>
            <div class="widget-title">${escapeHtml(widget.title)}</div>
            <div class="widget-meta">${escapeHtml(widget.type)} - ${escapeHtml(widgetTargetLabel(widget))}</div>
          </div>
          <div class="widget-inline-actions">
            <button class="ghost mini" data-widget-action="select" data-widget-id="${escapeHtml(widget.id)}">Edit</button>
            <button class="ghost mini" data-widget-action="remove" data-widget-id="${escapeHtml(widget.id)}">Remove</button>
          </div>
        </div>
        ${body}
      </article>
    `;
  }).join("");
}

function renderInspector() {
  const widget = state.dashboard.find(item => item.id === state.selectedWidgetId);

  ui.selectedWidgetChip.textContent = widget ? widget.title : "No widget";
  ui.selectedWidgetChip.classList.toggle("muted", !widget);

  if (!widget) {
    ui.inspectorBody.innerHTML = `
      <div class="inspector-empty">
        Select a dashboard widget to edit its title, routing, and behavior.
      </div>
    `;
    return;
  }

  const outputOptions = [...OUTPUT_TARGET_OPTIONS, ...availableOutputs().map(output => ({
    value: output.id,
    label: portLabel(output)
  }))];

  const baseFields = `
    <div class="field-grid">
      <label>
        Title
        <input type="text" data-widget-prop="title" value="${escapeHtml(widget.title)}">
      </label>
      <label>
        Width
        <select data-widget-prop="span">
          <option value="6" ${Number(widget.span) === 6 ? "selected" : ""}>Half</option>
          <option value="12" ${Number(widget.span) === 12 ? "selected" : ""}>Full</option>
        </select>
      </label>
    </div>
    <label class="field-stack">
      Output Target
      <select data-widget-prop="targetOutputId">
        ${outputOptions.map(option => `
          <option value="${escapeHtml(option.value)}" ${widget.targetOutputId === option.value ? "selected" : ""}>${escapeHtml(option.label)}</option>
        `).join("")}
      </select>
    </label>
  `;

  let detailFields = "";

  if (widget.type === "macro") {
    detailFields = `
      <label class="field-stack">
        Button Label
        <input type="text" data-widget-prop="buttonLabel" value="${escapeHtml(widget.buttonLabel)}">
      </label>
      <label class="field-stack">
        Raw Bytes
        <textarea data-widget-prop="rawBytes">${escapeHtml(widget.rawBytes)}</textarea>
      </label>
      <label class="field-stack">
        Release Bytes
        <textarea data-widget-prop="releaseBytes">${escapeHtml(widget.releaseBytes)}</textarea>
      </label>
      <label class="field-stack">
        Pulse Length (ms)
        <input type="number" min="0" max="5000" data-widget-prop="pulseMs" value="${escapeHtml(widget.pulseMs)}">
      </label>
      <div class="button-row compact-row">
        <button class="ghost mini ${learnArm?.kind === "widget" && learnArm.widgetId === widget.id ? "learn-armed" : ""}" data-learn-widget="${escapeHtml(widget.id)}">${learnArm?.kind === "widget" && learnArm.widgetId === widget.id ? "Listening…" : "Learn From MIDI"}</button>
      </div>
    `;
  } else if (widget.type === "ccFader") {
    detailFields = `
      <div class="field-grid">
        <label>
          Channel
          <input type="number" min="${Number(state.settings.channelDisplayBase) === 0 ? 0 : 1}" max="${Number(state.settings.channelDisplayBase) === 0 ? 15 : 16}" data-widget-prop="channel" value="${escapeHtml(channelDisplayValue(widget.channel))}">
        </label>
        <label>
          Controller
          <input type="number" min="0" max="127" data-widget-prop="controller" value="${escapeHtml(widget.controller)}">
        </label>
      </div>
      <div class="field-grid">
        <label>
          Min
          <input type="number" min="0" max="127" data-widget-prop="min" value="${escapeHtml(widget.min)}">
        </label>
        <label>
          Max
          <input type="number" min="0" max="127" data-widget-prop="max" value="${escapeHtml(widget.max)}">
        </label>
        <label>
          Current
          <input type="number" min="0" max="127" data-widget-prop="value" value="${escapeHtml(widget.value)}">
        </label>
      </div>
      <div class="button-row compact-row">
        <button class="ghost mini ${learnArm?.kind === "widget" && learnArm.widgetId === widget.id ? "learn-armed" : ""}" data-learn-widget="${escapeHtml(widget.id)}">${learnArm?.kind === "widget" && learnArm.widgetId === widget.id ? "Listening…" : "Learn CC"}</button>
      </div>
    `;
  } else if (widget.type === "monitor") {
    detailFields = `
      <div class="field-grid">
        <label>
          Direction
          <select data-widget-prop="direction">
            <option value="all" ${widget.direction === "all" ? "selected" : ""}>All</option>
            <option value="in" ${widget.direction === "in" ? "selected" : ""}>Incoming</option>
            <option value="out" ${widget.direction === "out" ? "selected" : ""}>Outgoing</option>
          </select>
        </label>
        <label>
          Message Type
          <select data-widget-prop="matchType">
            <option value="all" ${widget.matchType === "all" ? "selected" : ""}>All</option>
            <option value="noteon" ${widget.matchType === "noteon" ? "selected" : ""}>Note On</option>
            <option value="noteoff" ${widget.matchType === "noteoff" ? "selected" : ""}>Note Off</option>
            <option value="controlchange" ${widget.matchType === "controlchange" ? "selected" : ""}>Control Change</option>
            <option value="programchange" ${widget.matchType === "programchange" ? "selected" : ""}>Program Change</option>
            <option value="pitchbend" ${widget.matchType === "pitchbend" ? "selected" : ""}>Pitch Bend</option>
            <option value="sysex" ${widget.matchType === "sysex" ? "selected" : ""}>SysEx</option>
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Channel
          <input type="text" data-widget-prop="channel" value="${escapeHtml(widget.channel === "any" ? "any" : channelDisplayValue(Number(widget.channel)))}" placeholder="any or ${Number(state.settings.channelDisplayBase) === 0 ? "0-15" : "1-16"}">
        </label>
        <label>
          Number
          <input type="text" data-widget-prop="number" value="${escapeHtml(widget.number)}" placeholder="any or note/cc number">
        </label>
      </div>
      <div class="button-row compact-row">
        <button class="ghost mini ${learnArm?.kind === "widget" && learnArm.widgetId === widget.id ? "learn-armed" : ""}" data-learn-widget="${escapeHtml(widget.id)}">${learnArm?.kind === "widget" && learnArm.widgetId === widget.id ? "Listening…" : "Learn Match"}</button>
      </div>
    `;
  }

  ui.inspectorBody.innerHTML = `${baseFields}${detailFields}`;
}

function filteredEvents() {
  return state.events.filter(event => {
    const directionMatch = state.eventFilter.direction === "all" || event.direction === state.eventFilter.direction;
    const typeMatch = state.eventFilter.type === "all" || event.type === state.eventFilter.type;
    const query = state.eventFilter.query.trim().toLowerCase();
    const haystack = `${formatEventSummary(event)} ${event.portName} ${formatBytes(event.bytes)} ${event.type} ${event.number != null ? alternateNoteLabelText(event.number) : ""}`.toLowerCase();
    const queryMatch = !query || haystack.includes(query);
    return directionMatch && typeMatch && queryMatch;
  });
}

function renderEventList() {
  ui.filterDirection.value = state.eventFilter.direction;
  ui.filterType.value = state.eventFilter.type;
  ui.filterSearch.value = state.eventFilter.query;

  const events = filteredEvents();

  if (!events.length) {
    const hasTraffic = state.events.length > 0;
    ui.eventList.removeAttribute("role");
    ui.eventList.innerHTML = `<div class="empty-events">${hasTraffic ? "No events match this filter. Clear search or widen Direction / Type." : "No MIDI traffic yet. Connect ports, then send or play something to fill the timeline."}</div>`;
    return;
  }

  ui.eventList.setAttribute("role", "list");
  ui.eventList.innerHTML = events.map(event => {
    const summary = formatEventSummary(event);
    return `
    <article class="event-card event-card-dense" role="listitem" data-event-id="${event.id}" aria-label="${event.direction} ${summary}">
      <div class="event-head">
        <div class="event-title">
          <span class="chip ${event.direction}">${event.direction.toUpperCase()}</span>
          <span>${summary}</span>
        </div>
        <div class="event-subline">${timestampLabel(event.timestamp)}</div>
      </div>
      <div class="event-subline">${escapeHtml(event.portName)}${event.channel ? ` / ${channelLabel(event.channel)}` : ""} · <span class="event-bytes inline">${formatBytes(event.bytes)}</span></div>
      <div class="event-actions">
        <button class="ghost mini" data-event-action="copy" data-event-id="${event.id}" aria-label="Copy bytes for ${summary}">Copy</button>
        <button class="ghost mini" data-event-action="resend" data-event-id="${event.id}" aria-label="Resend ${summary}">Resend</button>
        <button class="ghost mini" data-event-action="to-raw" data-event-id="${event.id}" aria-label="Send ${summary} to raw composer field">To Raw</button>
      </div>
    </article>
  `;
  }).join("");
}

async function copyEventBytes(eventId) {
  const event = state.events.find(item => item.id === eventId);
  if (!event) {
    return;
  }

  const text = formatRawInputBytes(event.bytes);
  await navigator.clipboard.writeText(text);
  setStatus(`Copied ${text}.`);
}

function resendEvent(eventId) {
  const event = state.events.find(item => item.id === eventId);
  if (!event) {
    return;
  }

  sendBytes(event.bytes, `resent ${formatEventSummary(event)}`);
}

function copyEventToRaw(eventId) {
  const event = state.events.find(item => item.id === eventId);
  if (!event) {
    return;
  }

  state.rawBytes = formatRawInputBytes(event.bytes);
  saveState();
  renderMessageLab();
  setActiveView("composer");
  setStatus("Event copied into raw bytes.");
}

async function exportFilteredEvents() {
  const events = filteredEvents();
  if (!events.length) {
    setStatus("Nothing to export for the current filter.", "error");
    return;
  }

  const lines = [
    "timestamp\tdirection\ttype\tsummary\tbytes\tport\tchannel",
    ...events.map(event => [
      new Date(event.timestamp).toISOString(),
      event.direction,
      event.type,
      formatEventSummary(event).replace(/\t/g, " "),
      formatRawInputBytes(event.bytes),
      event.portName.replace(/\t/g, " "),
      event.channel ? channelLabel(event.channel) : ""
    ].join("\t"))
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/tab-separated-values" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `midistudio-timeline-${Date.now()}.tsv`;
  anchor.click();
  URL.revokeObjectURL(url);
  setStatus(`Exported ${events.length} filtered events.`);
}

function renderAll() {
  renderAppChrome();
  ensureValidPortSelections();
  renderConnections();
  renderCompatibility();
  renderMessageLab();
  renderDashboard();
  renderInspector();
  renderVerifier();
  renderEventList();
  renderStats();
  renderOverviewReadiness();
}

function updateQuickField(fieldId, rawValue) {
  const definition = QUICK_MESSAGE_DEFINITIONS[state.messageLabType];
  const field = definition.fields.find(item => item.id === fieldId);
  if (!field) {
    return;
  }

  if (fieldId === "channel") {
    state.messageLabValues[state.messageLabType][fieldId] = channelInputToInternal(rawValue);
  } else {
    const parsed = Number.parseInt(rawValue, 10);
    state.messageLabValues[state.messageLabType][fieldId] = clamp(Number.isNaN(parsed) ? field.value : parsed, field.min, field.max);
  }
  saveState();
  renderMessageLab();
}

function updateQuickNotePart(part, rawValue) {
  const currentNote = Number(state.messageLabValues[state.messageLabType].note ?? 60);
  const parts = midiNoteToPickerParts(currentNote);

  if (part === "pitchClass") {
    parts.pitchClass = Number(rawValue);
  }

  if (part === "octave") {
    parts.octave = Number(rawValue);
  }

  state.messageLabValues[state.messageLabType].note = pickerPartsToMidiNote(parts.pitchClass, parts.octave);
  saveState();
  renderMessageLab();
}

function updateVerifierExpectedNote(rawValue) {
  state.verifier.expectedNote = clamp(Number.parseInt(rawValue, 10) || 0, 0, 127);
  saveState();
  renderVerifier();
}

function updateVerifierNotePart(part, rawValue) {
  const parts = midiNoteToPickerParts(state.verifier.expectedNote);

  if (part === "pitchClass") {
    parts.pitchClass = Number(rawValue);
  }

  if (part === "octave") {
    parts.octave = Number(rawValue);
  }

  state.verifier.expectedNote = pickerPartsToMidiNote(parts.pitchClass, parts.octave);
  saveState();
  renderVerifier();
}

function addWidget(type) {
  const widget = createWidget(type);
  state.dashboard.push(widget);
  state.selectedWidgetId = widget.id;
  saveState();
  renderDashboard();
  renderInspector();
  renderStats();
}

function duplicateSelectedWidget() {
  const widget = state.dashboard.find(item => item.id === state.selectedWidgetId);
  if (!widget) {
    return;
  }

  const duplicate = createWidget(widget.type, {
    ...widget,
    title: `${widget.title} Copy`
  });
  state.dashboard.push(duplicate);
  state.selectedWidgetId = duplicate.id;
  saveState();
  renderDashboard();
  renderInspector();
  renderStats();
}

function removeWidget(id) {
  state.dashboard = state.dashboard.filter(widget => widget.id !== id);
  if (state.selectedWidgetId === id) {
    state.selectedWidgetId = state.dashboard[0]?.id || "";
  }
  saveState();
  renderDashboard();
  renderInspector();
  renderStats();
}

function updateWidgetProperty(property, rawValue) {
  const widget = state.dashboard.find(item => item.id === state.selectedWidgetId);
  if (!widget) {
    return;
  }

  const numericProps = new Set(["span", "pulseMs", "channel", "controller", "min", "max", "value"]);
  if (numericProps.has(property)) {
    if (property === "channel" && widget.type !== "monitor") {
      widget[property] = channelInputToInternal(rawValue);
    } else {
      const parsed = Number.parseInt(rawValue, 10);
      widget[property] = Number.isNaN(parsed) ? widget[property] : parsed;
    }
  } else {
    widget[property] = rawValue;
  }

  if (widget.type === "ccFader") {
    widget.min = clamp(widget.min, 0, 127);
    widget.max = clamp(widget.max, widget.min, 127);
    widget.value = clamp(widget.value, widget.min, widget.max);
    widget.channel = clamp(widget.channel, 1, 16);
    widget.controller = clamp(widget.controller, 0, 127);
  }

  if (widget.type === "macro") {
    widget.pulseMs = clamp(widget.pulseMs, 0, 5000);
  }

  if (widget.type === "monitor") {
    if (property === "channel" || property === "number") {
      if (property === "channel") {
        widget[property] = rawValue.trim() === "" || rawValue.trim().toLowerCase() === "any"
          ? "any"
          : String(channelInputToInternal(rawValue));
      } else {
        widget[property] = rawValue.trim() === "" ? "any" : rawValue.trim().toLowerCase();
      }
    }
  }

  saveState();
  renderDashboard();
  renderInspector();
  renderStats();
}

function triggerMacro(widgetId) {
  const widget = state.dashboard.find(item => item.id === widgetId);
  if (!widget) {
    return;
  }

  const output = resolveWidgetOutput(widget);
  if (!output) {
    setStatus("No output available for this widget.", "error");
    return;
  }

  const bytes = parseRawBytes(widget.rawBytes);
  sendBytes(bytes, widget.title, output);

  if (widget.releaseBytes && widget.pulseMs > 0) {
    window.setTimeout(() => {
      try {
        const release = parseRawBytes(widget.releaseBytes);
        sendBytes(release, `${widget.title} release`, output);
      } catch (error) {
        setStatus(`Release bytes invalid: ${error.message}`, "error");
      }
    }, widget.pulseMs);
  }
}

function moveFader(widgetId, rawValue) {
  const widget = state.dashboard.find(item => item.id === widgetId);
  if (!widget) {
    return;
  }

  const output = resolveWidgetOutput(widget);
  if (!output) {
    setStatus("No output available for this widget.", "error");
    return;
  }

  widget.value = clamp(Number.parseInt(rawValue, 10), widget.min, widget.max);
  saveState();
  if (state.selectedWidgetId === widget.id) {
    renderInspector();
  }

  const bytes = [0xB0 + clamp(widget.channel, 1, 16) - 1, clamp(widget.controller, 0, 127), widget.value];
  sendBytes(bytes, `${widget.title} CC ${widget.controller}`, output);
}

async function copyLayout() {
  const payload = JSON.stringify({ dashboard: state.dashboard }, null, 2);
  await navigator.clipboard.writeText(payload);
  setStatus("Layout JSON copied to clipboard.");
}

function importLayout() {
  const pasted = window.prompt("Paste layout JSON");
  if (!pasted) {
    return;
  }

  try {
    const parsed = JSON.parse(pasted);
    if (!Array.isArray(parsed.dashboard)) {
      throw new Error("Missing dashboard array.");
    }
    const unknown = parsed.dashboard.find(widget => !WIDGET_TYPES.includes(widget?.type || "macro"));
    if (unknown) {
      throw new Error(`Unknown widget type: ${unknown.type}`);
    }

    state.dashboard = parsed.dashboard.map(widget => createWidget(widget.type || "macro", widget));
    state.selectedWidgetId = state.dashboard[0]?.id || "";
    saveState();
    renderDashboard();
    renderInspector();
    renderStats();
    setStatus("Layout imported.");
  } catch (error) {
    setStatus(`Could not import layout: ${error.message}`, "error");
  }
}

function resetLayout() {
  const confirmed = window.confirm("Reset the dashboard to the default layout?");
  if (!confirmed) {
    return;
  }

  const defaults = createDefaultState();
  state.dashboard = defaults.dashboard;
  state.selectedWidgetId = defaults.selectedWidgetId || defaults.dashboard[0]?.id || "";
  saveState();
  renderDashboard();
  renderInspector();
  renderStats();
  setStatus("Layout reset to defaults.");
}

function bindEvents() {
  document.addEventListener("click", event => {
    const navTarget = event.target.closest("[data-nav-target]");
    if (navTarget?.dataset.navTarget) {
      setActiveView(navTarget.dataset.navTarget);
      return;
    }

    const actionTarget = event.target.closest("[data-action]");
    if (actionTarget?.dataset.action === "connect-midi") {
      connectMidi();
      return;
    }
    if (actionTarget?.dataset.action === "panic") {
      panicAllNotesOff();
    }
  });

  ui.sidebarToggle.addEventListener("click", () => {
    setSidebarOpen(!document.body.classList.contains("sidebar-open"));
  });

  ui.sidebarBackdrop.addEventListener("click", () => {
    setSidebarOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 920) {
      setSidebarOpen(false);
    }
  });

  ui.sysexEnabled.addEventListener("change", event => {
    state.sysexEnabled = event.target.checked;
    saveState();
    setStatus("Reconnect MIDI to apply the SysEx setting.");
  });

  ui.compatibilityPreset.addEventListener("change", event => {
    applyCompatibilityPreset(event.target.value);
    saveState();
    renderCompatibility();
    renderMessageLab();
    renderDashboard();
    renderInspector();
    renderVerifier();
    renderEventList();
    renderOverviewReadiness();
  });

  ui.byteDisplayMode.addEventListener("change", event => {
    state.settings.byteDisplayMode = event.target.value;
    syncCompatibilityPreset();
    markCalibrated();
    saveState();
    renderCompatibility();
    renderMessageLab();
    renderVerifier();
    renderEventList();
    renderOverviewReadiness();
  });

  ui.noteNameProfile.addEventListener("change", event => {
    state.settings.noteNameProfile = event.target.value;
    syncCompatibilityPreset();
    markCalibrated();
    saveState();
    renderCompatibility();
    renderMessageLab();
    renderDashboard();
    renderVerifier();
    renderEventList();
    renderOverviewReadiness();
  });

  ui.channelDisplayBase.addEventListener("change", event => {
    state.settings.channelDisplayBase = Number(event.target.value);
    syncCompatibilityPreset();
    markCalibrated();
    saveState();
    renderCompatibility();
    renderMessageLab();
    renderDashboard();
    renderInspector();
    renderVerifier();
    renderEventList();
    renderOverviewReadiness();
  });

  ui.customOctaveShift.addEventListener("input", event => {
    state.settings.customOctaveShift = clamp(Number.parseInt(event.target.value, 10) || 0, -3, 3);
    syncCompatibilityPreset();
    markCalibrated();
    saveState();
    renderCompatibility();
    renderMessageLab();
    renderDashboard();
    renderVerifier();
    renderEventList();
    renderOverviewReadiness();
  });

  ui.treatNoteOnZeroAsOff.addEventListener("change", event => {
    state.settings.treatNoteOnZeroAsOff = event.target.checked;
    syncCompatibilityPreset();
    markCalibrated();
    saveState();
    setStatus("New incoming events will use the updated release interpretation.");
    renderCompatibility();
    renderOverviewReadiness();
  });

  ui.showAlternateNoteLabels.addEventListener("change", event => {
    state.settings.showAlternateNoteLabels = event.target.checked;
    syncCompatibilityPreset();
    markCalibrated();
    saveState();
    renderCompatibility();
    renderMessageLab();
    renderVerifier();
    renderEventList();
  });

  ui.connectButton.addEventListener("click", connectMidi);
  ui.refreshButton.addEventListener("click", () => {
    ensureValidPortSelections();
    attachInputListeners();
    renderAll();
  });

  ui.activeOutputSelect.addEventListener("change", event => {
    state.selectedOutputId = event.target.value;
    saveState();
    renderStats();
    renderDashboard();
    renderInspector();
  });

  ui.inputList.addEventListener("change", event => {
    const inputId = event.target.dataset.inputId;
    if (!inputId) {
      return;
    }

    state.inputSelectionTouched = true;
    if (event.target.checked) {
      state.armedInputIds = [...new Set([...state.armedInputIds, inputId])];
    } else {
      state.armedInputIds = state.armedInputIds.filter(id => id !== inputId);
    }
    saveState();
    renderConnections();
    renderStats();
  });

  ui.armAllInputs.addEventListener("click", () => {
    state.inputSelectionTouched = true;
    state.armedInputIds = availableInputs().map(input => input.id);
    saveState();
    renderConnections();
    renderStats();
  });

  ui.muteAllInputs.addEventListener("click", () => {
    state.inputSelectionTouched = true;
    state.armedInputIds = [];
    saveState();
    renderConnections();
    renderStats();
  });

  ui.messageTypeSelect.addEventListener("change", event => {
    state.messageLabType = event.target.value;
    saveState();
    renderMessageLab();
  });

  ui.messageFields.addEventListener("input", event => {
    const fieldId = event.target.dataset.messageField;
    if (!fieldId) {
      return;
    }
    updateQuickField(fieldId, event.target.value);
  });

  ui.messageFields.addEventListener("change", event => {
    const notePart = event.target.dataset.notePart;
    if (!notePart) {
      return;
    }
    updateQuickNotePart(notePart, event.target.value);
  });

  ui.sendQuick.addEventListener("click", () => {
    sendBytes(buildQuickBytes(), QUICK_MESSAGE_DEFINITIONS[state.messageLabType].label);
  });

  ui.sendQuickRelease.addEventListener("click", () => {
    sendQuickWithRelease();
  });

  ui.messagePulseMs.addEventListener("input", event => {
    state.messageLabPulseMs = clamp(Number.parseInt(event.target.value, 10) || 0, 0, 5000);
    saveState();
  });

  ui.copyQuick.addEventListener("click", () => {
    state.rawBytes = formatRawInputBytes(buildQuickBytes());
    saveState();
    renderMessageLab();
    setStatus("Quick message copied into raw bytes.");
  });

  ui.rawBytes.addEventListener("input", event => {
    state.rawBytes = event.target.value;
    saveState();
  });

  ui.sendRaw.addEventListener("click", () => {
    try {
      sendBytes(parseRawBytes(state.rawBytes), "raw MIDI");
    } catch (error) {
      setStatus(error.message, "error");
    }
  });

  document.querySelectorAll("[data-add-widget]").forEach(button => {
    button.addEventListener("click", () => addWidget(button.dataset.addWidget));
  });

  ui.duplicateWidget.addEventListener("click", duplicateSelectedWidget);
  ui.copyLayout.addEventListener("click", async () => {
    try {
      await copyLayout();
    } catch (error) {
      setStatus(`Could not copy layout: ${error.message}`, "error");
    }
  });
  ui.importLayout.addEventListener("click", importLayout);
  ui.resetLayout.addEventListener("click", resetLayout);

  ui.dashboardGrid.addEventListener("click", event => {
    const action = event.target.dataset.widgetAction;
    const widgetId = event.target.dataset.widgetId || event.target.closest("[data-widget-id]")?.dataset.widgetId;
    if (!widgetId) {
      return;
    }

    if (!action) {
      state.selectedWidgetId = widgetId;
      saveState();
      renderDashboard();
      renderInspector();
      return;
    }

    if (action === "select") {
      state.selectedWidgetId = widgetId;
      saveState();
      renderDashboard();
      renderInspector();
    } else if (action === "remove") {
      removeWidget(widgetId);
    } else if (action === "trigger-macro") {
      try {
        triggerMacro(widgetId);
      } catch (error) {
        setStatus(`Macro failed: ${error.message}`, "error");
      }
    }
  });

  ui.dashboardGrid.addEventListener("input", event => {
    if (event.target.dataset.widgetAction === "move-fader") {
      moveFader(event.target.dataset.widgetId, event.target.value);
      const card = event.target.closest(".widget-card");
      const readout = card?.querySelector(".fader-value");
      if (readout) {
        readout.textContent = event.target.value;
      }
    }
  });

  ui.inspectorBody.addEventListener("input", event => {
    const property = event.target.dataset.widgetProp;
    if (!property) {
      return;
    }
    updateWidgetProperty(property, event.target.value);
  });

  ui.filterDirection.addEventListener("change", event => {
    state.eventFilter.direction = event.target.value;
    saveState();
    renderEventList();
  });

  ui.filterType.addEventListener("change", event => {
    state.eventFilter.type = event.target.value;
    saveState();
    renderEventList();
  });

  ui.filterSearch.addEventListener("input", event => {
    state.eventFilter.query = event.target.value;
    saveState();
    renderEventList();
  });

  ui.clearEvents.addEventListener("click", () => {
    state.events = [];
    renderEventList();
    renderDashboard();
    renderVerifier();
    renderStats();
    renderOverviewReadiness();
  });

  ui.exportEvents.addEventListener("click", () => {
    exportFilteredEvents().catch(error => {
      setStatus(`Could not export timeline: ${error.message}`, "error");
    });
  });

  ui.eventList.addEventListener("click", event => {
    const action = event.target.dataset.eventAction;
    const eventId = event.target.dataset.eventId;
    if (!action || !eventId) {
      return;
    }

    if (action === "copy") {
      copyEventBytes(eventId).catch(error => {
        setStatus(`Could not copy bytes: ${error.message}`, "error");
      });
    } else if (action === "resend") {
      resendEvent(eventId);
    } else if (action === "to-raw") {
      copyEventToRaw(eventId);
    }
  });

  ui.inspectorBody.addEventListener("click", event => {
    const widgetId = event.target.dataset.learnWidget;
    if (!widgetId) {
      return;
    }

    const widget = state.dashboard.find(item => item.id === widgetId);
    if (!widget) {
      return;
    }

    if (learnArm?.kind === "widget" && learnArm.widgetId === widgetId) {
      clearLearnArm();
      return;
    }

    armLearn({
      kind: "widget",
      widgetId,
      label: widget.title
    });
  });

  window.addEventListener("keydown", event => {
    const tag = event.target?.tagName?.toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select" || event.target?.isContentEditable;
    if (typing || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key === "Escape") {
      if (learnArm) {
        clearLearnArm();
        event.preventDefault();
      }
      setSidebarOpen(false);
      return;
    }

    if (event.key === "c" || event.key === "C") {
      connectMidi();
      event.preventDefault();
      return;
    }

    if (event.key === "Enter") {
      if (state.activeView === "composer") {
        if (buildQuickReleaseBytes()) {
          sendQuickWithRelease();
        } else {
          sendBytes(buildQuickBytes(), QUICK_MESSAGE_DEFINITIONS[state.messageLabType].label);
        }
        event.preventDefault();
      }
      return;
    }

    if (event.key === "r" || event.key === "R") {
      if (state.activeView === "composer") {
        sendQuickWithRelease();
        event.preventDefault();
      }
      return;
    }

    if (event.key === "p" || event.key === "P") {
      panicAllNotesOff();
      event.preventDefault();
      return;
    }

    const viewKeys = {
      "1": "overview",
      "2": "routing",
      "3": "composer",
      "4": "dashboard",
      "5": "timeline"
    };

    if (viewKeys[event.key]) {
      setActiveView(viewKeys[event.key]);
      event.preventDefault();
    }
  });

  ui.inputVerifier.addEventListener("input", event => {
    if (event.target.id === "verifier-expected-note") {
      updateVerifierExpectedNote(event.target.value);
      return;
    }

    if (event.target.id === "verifier-expected-channel") {
      state.verifier.expectedChannel = channelInputToInternal(event.target.value);
      saveState();
      renderVerifier();
    }
  });

  ui.inputVerifier.addEventListener("change", event => {
    const notePart = event.target.dataset.verifierNotePart;
    if (notePart) {
      updateVerifierNotePart(notePart, event.target.value);
      return;
    }

    if (event.target.id === "verifier-compare-channel") {
      state.verifier.compareChannel = event.target.checked;
      saveState();
      renderVerifier();
    }
  });

  ui.inputVerifier.addEventListener("click", event => {
    if (event.target.id === "verifier-learn-next") {
      if (learnArm?.kind === "verifier") {
        clearLearnArm();
        return;
      }
      armLearn({ kind: "verifier", label: "verifier expected note" });
      return;
    }

    if (event.target.id !== "verifier-learn-last") {
      return;
    }

    const latestIncomingNote = state.events.find(item => item.direction === "in" && (item.type === "noteon" || item.type === "noteoff"));
    if (!latestIncomingNote) {
      return;
    }

    state.verifier.expectedNote = latestIncomingNote.number;
    state.verifier.expectedChannel = latestIncomingNote.channel || state.verifier.expectedChannel;
    saveState();
    renderVerifier();
    setStatus(`Verifier target updated to ${currentNoteName(latestIncomingNote.number)}.`);
  });
}

function cacheUi() {
  ui.sidebarBackdrop = document.querySelector("#sidebar-backdrop");
  ui.appSidebar = document.querySelector("#app-sidebar");
  ui.sidebarToggle = document.querySelector("#sidebar-toggle");
  ui.appViewTitle = document.querySelector("#app-view-title");
  ui.topbarStatus = document.querySelector("#topbar-status");
  ui.navButtons = [...document.querySelectorAll("[data-nav-target]")];
  ui.appViews = [...document.querySelectorAll("[data-app-view]")];
  ui.sysexEnabled = document.querySelector("#sysex-enabled");
  ui.connectButton = document.querySelector("#connect-button");
  ui.refreshButton = document.querySelector("#refresh-button");
  ui.activeOutputSelect = document.querySelector("#active-output-select");
  ui.inputList = document.querySelector("#input-list");
  ui.armAllInputs = document.querySelector("#arm-all-inputs");
  ui.muteAllInputs = document.querySelector("#mute-all-inputs");
  ui.connectionStatus = document.querySelector("#connection-status");
  ui.compatibilityPreset = document.querySelector("#compatibility-preset");
  ui.byteDisplayMode = document.querySelector("#byte-display-mode");
  ui.noteNameProfile = document.querySelector("#note-name-profile");
  ui.channelDisplayBase = document.querySelector("#channel-display-base");
  ui.customOctaveShift = document.querySelector("#custom-octave-shift");
  ui.treatNoteOnZeroAsOff = document.querySelector("#treat-note-on-zero-as-off");
  ui.showAlternateNoteLabels = document.querySelector("#show-alternate-note-labels");
  ui.messageTypeSelect = document.querySelector("#message-type-select");
  ui.messageFields = document.querySelector("#message-fields");
  ui.quickPreview = document.querySelector("#quick-preview");
  ui.rawBytes = document.querySelector("#raw-bytes");
  ui.sendQuick = document.querySelector("#send-quick");
  ui.sendQuickRelease = document.querySelector("#send-quick-release");
  ui.messagePulseMs = document.querySelector("#message-pulse-ms");
  ui.copyQuick = document.querySelector("#copy-quick");
  ui.sendRaw = document.querySelector("#send-raw");
  ui.dashboardGrid = document.querySelector("#dashboard-grid");
  ui.duplicateWidget = document.querySelector("#duplicate-widget");
  ui.copyLayout = document.querySelector("#copy-layout");
  ui.importLayout = document.querySelector("#import-layout");
  ui.resetLayout = document.querySelector("#reset-layout");
  ui.selectedWidgetChip = document.querySelector("#selected-widget-chip");
  ui.inspectorBody = document.querySelector("#inspector-body");
  ui.inputVerifier = document.querySelector("#input-verifier");
  ui.filterDirection = document.querySelector("#filter-direction");
  ui.filterType = document.querySelector("#filter-type");
  ui.filterSearch = document.querySelector("#filter-search");
  ui.clearEvents = document.querySelector("#clear-events");
  ui.exportEvents = document.querySelector("#export-events");
  ui.eventList = document.querySelector("#event-list");
  ui.overviewReadiness = document.querySelector("#overview-readiness");
  ui.overviewReadinessChip = document.querySelector("#overview-readiness-chip");
  ui.overviewConnect = document.querySelector("#overview-connect");
  ui.overviewNextStep = document.querySelector("#overview-next-step");
  ui.activationPath = document.querySelector("#activation-path");
  ui.panicButtons = [...document.querySelectorAll("[data-action='panic']")];
  ui.stats = {
    inputsActive: [...document.querySelectorAll('[data-stat="inputsActive"]')],
    activeOutput: [...document.querySelectorAll('[data-stat="activeOutput"]')],
    traffic: [...document.querySelectorAll('[data-stat="traffic"]')],
    widgetCount: [...document.querySelectorAll('[data-stat="widgetCount"]')]
  };
}

function init() {
  const requestedView = initialViewFromUrl();
  if (requestedView) {
    state.activeView = requestedView;
  }
  cacheUi();
  ensureValidActiveView();
  setSidebarOpen(false);
  syncUrlToActiveView();
  bindEvents();
  renderAll();

  if (!browserSupportsWebMidi()) {
    setStatus(
      "This browser has no Web MIDI API. Use Chrome or Edge on desktop, then try Connect again.",
      "error"
    );
    if (ui.connectionStatus) {
      ui.connectionStatus.textContent =
        "Web MIDI API missing. MidiStudio needs Chrome or Edge on desktop for reliable MIDI access.";
    }
  }

  // Stuck-note safety: silence on leave (research: pair Note On/Off; CC 123 panic).
  const silenceOnLeave = () => {
    panicAllNotesOff({ silent: true, record: false });
  };
  window.addEventListener("pagehide", silenceOnLeave);
  window.addEventListener("beforeunload", silenceOnLeave);
}

init();
