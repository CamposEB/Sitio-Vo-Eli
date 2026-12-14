var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-frIxwh/functionsWorker-0.15631514115948597.mjs
import { Writable } from "node:stream";
import { EventEmitter } from "node:events";
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
__name2(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name2(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
__name2(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");
__name2(notImplementedClass, "notImplementedClass");
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  static {
    __name2(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark2");
  }
  static {
    __name2(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  static {
    __name2(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  static {
    __name2(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  static {
    __name2(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  static {
    __name2(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  static {
    __name2(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw /* @__PURE__ */ createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;
var noop_default = Object.assign(() => {
}, { __unenv__: true });
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;
globalThis.console = console_default;
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name2(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime2"), "hrtime"), { bigint: /* @__PURE__ */ __name2(/* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint"), "bigint") });
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  static {
    __name2(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  static {
    __name2(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};
var NODE_VERSION = "22.14.0";
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "_Process");
  }
  static {
    __name2(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw /* @__PURE__ */ createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw /* @__PURE__ */ createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw /* @__PURE__ */ createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw /* @__PURE__ */ createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw /* @__PURE__ */ createNotImplementedError("process.kill");
  }
  abort() {
    throw /* @__PURE__ */ createNotImplementedError("process.abort");
  }
  dlopen() {
    throw /* @__PURE__ */ createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw /* @__PURE__ */ createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw /* @__PURE__ */ createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw /* @__PURE__ */ createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw /* @__PURE__ */ createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw /* @__PURE__ */ createNotImplementedError("process.openStdin");
  }
  assert() {
    throw /* @__PURE__ */ createNotImplementedError("process.assert");
  }
  binding() {
    throw /* @__PURE__ */ createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name2(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;
globalThis.process = process_default;
var enc = new TextEncoder();
var b64u = /* @__PURE__ */ __name2((buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64u");
var assinar = /* @__PURE__ */ __name2(async (segredo, dado) => {
  const k = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(dado)));
}, "assinar");
var iguais = /* @__PURE__ */ __name2(async (a, b) => {
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b))
  ]);
  return crypto.subtle.timingSafeEqual(x, y);
}, "iguais");
var hashAntigo = /* @__PURE__ */ __name2(async (senha) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(senha))), "hashAntigo");
var hashSenha = /* @__PURE__ */ __name2(async (senha) => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 1e5, hash: "SHA-256" },
    key,
    256
  );
  return `p2$100000$${b64u(salt)}$${b64u(bits)}`;
}, "hashSenha");
var verificarSenha = /* @__PURE__ */ __name2(async (senha, hash) => {
  if (!hash.startsWith("p2$")) return iguais(await hashAntigo(senha), hash);
  const [, iteracoes, salt, esperado] = hash.split("$");
  const rounds = Number(iteracoes);
  if (!Number.isInteger(rounds) || rounds < 1e5 || rounds > 5e5 || !salt || !esperado) return false;
  const base64Salt = salt.replace(/-/g, "+").replace(/_/g, "/");
  const bytesSalt = Uint8Array.from(
    atob(base64Salt + "=".repeat((4 - base64Salt.length % 4) % 4)),
    (c) => c.charCodeAt(0)
  );
  const key = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: bytesSalt, iterations: rounds, hash: "SHA-256" },
    key,
    256
  );
  return iguais(b64u(bits), esperado);
}, "verificarSenha");
var criarSessaoUsuario = /* @__PURE__ */ __name2(async (env2, usuario) => {
  const payload = `${Date.now() + 7 * 864e5}~${usuario}`;
  return payload + "~" + await assinar(env2.SESSION_SECRET, payload);
}, "criarSessaoUsuario");
var usuarioSessao = /* @__PURE__ */ __name2(async (req, env2) => {
  const m = /(?:^|;\s*)sessao=([^;]+)/.exec(req.headers.get("cookie") || "");
  if (!m || !env2.SESSION_SECRET) return "";
  const [exp, usuario, sig] = m[1].split("~");
  if (!exp || !usuario || !sig || Number(exp) < Date.now()) return "";
  return await iguais(sig, await assinar(env2.SESSION_SECRET, `${exp}~${usuario}`)) ? usuario : "";
}, "usuarioSessao");
var sessaoValida = /* @__PURE__ */ __name2(async (req, env2) => Boolean(await usuarioSessao(req, env2)), "sessaoValida");
var cookie = /* @__PURE__ */ __name2((v, maxAge) => `sessao=${v}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`, "cookie");
var origemOk = /* @__PURE__ */ __name2((req) => req.headers.get("origin") === new URL(req.url).origin, "origemOk");
var json = /* @__PURE__ */ __name2((obj, status = 200, extra = {}) => new Response(JSON.stringify(obj), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra }
}), "json");
async function acesso(request, env2) {
  const usuario = await usuarioSessao(request, env2);
  return usuario || "";
}
__name(acesso, "acesso");
__name2(acesso, "acesso");
var validarDia = /* @__PURE__ */ __name2((dia) => {
  if (typeof dia !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return false;
  const valor = /* @__PURE__ */ new Date(dia + "T00:00:00Z");
  return Number.isFinite(valor.getTime()) && valor.toISOString().slice(0, 10) === dia;
}, "validarDia");
async function registrar(env2, usuario, entidade, entidadeId, acao, antes, depois) {
  await env2.DB.prepare(
    "INSERT INTO historico (usuario, entidade, entidade_id, acao, antes, depois, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(
    usuario,
    entidade,
    String(entidadeId),
    acao,
    antes == null ? null : JSON.stringify(antes),
    depois == null ? null : JSON.stringify(depois),
    (/* @__PURE__ */ new Date()).toISOString()
  ).run();
}
__name(registrar, "registrar");
__name2(registrar, "registrar");
var semAcesso = /* @__PURE__ */ __name2(() => json({ erro: "N\xE3o autorizado" }, 401), "semAcesso");
var PERMITIDAS = ["whatsapp", "instagram", "aviso_texto", "aviso_ativo", "aviso_validade", "hero_frase", "historia_resumo", "regras"];
var SQL_TABELA = "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)";
async function lerTodas(env2) {
  await env2.DB.prepare(SQL_TABELA).run();
  const { results } = await env2.DB.prepare("SELECT key, value FROM settings").all();
  const mapa = {};
  for (const r of results) mapa[r.key] = r.value;
  return mapa;
}
__name(lerTodas, "lerTodas");
__name2(lerTodas, "lerTodas");
async function onRequestGet({ request, env: env2 }) {
  if (!await acesso(request, env2)) return semAcesso();
  return json({ configuracoes: await lerTodas(env2) });
}
__name(onRequestGet, "onRequestGet");
__name2(onRequestGet, "onRequestGet");
async function onRequestPost({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const chave = String(body.chave || "").trim();
  if (!PERMITIDAS.includes(chave)) return json({ erro: "Configura\xE7\xE3o n\xE3o permitida." }, 400);
  let valor = String(body.valor ?? "").slice(0, 2e3);
  if (chave === "whatsapp") {
    valor = valor.replace(/\D/g, "");
    if (valor && (valor.length < 10 || valor.length > 15)) return json({ erro: "WhatsApp inv\xE1lido. Use DDD + n\xFAmero (com 55 na frente, ex.: 5522999999999)." }, 400);
  }
  if (chave === "aviso_ativo") valor = valor === "1" ? "1" : "0";
  if (chave === "aviso_validade" && valor && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return json({ erro: "Validade do aviso inv\xE1lida." }, 400);
  }
  const antes = (await lerTodas(env2))[chave] ?? null;
  await env2.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").bind(chave, valor).run();
  await registrar(env2, usuario, "configuracao", chave, "editar", antes, valor);
  return json({ ok: true, chave, valor });
}
__name(onRequestPost, "onRequestPost");
__name2(onRequestPost, "onRequestPost");
var diaValido = /* @__PURE__ */ __name2((s) => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const valor = /* @__PURE__ */ new Date(s + "T00:00:00Z");
  return Number.isFinite(valor.getTime()) && valor.toISOString().slice(0, 10) === s;
}, "diaValido");
async function onRequestGet2({ request, env: env2 }) {
  if (!await sessaoValida(request, env2)) return json({ erro: "N\xE3o autorizado" }, 401);
  const mes = new URL(request.url).searchParams.get("mes") || "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return json({ erro: "M\xEAs inv\xE1lido" }, 400);
  const { results } = await env2.DB.prepare(
    "SELECT data, nota FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data"
  ).bind(mes + "-01", mes + "-31").all();
  const reservas = await env2.DB.prepare(
    `SELECT id, nome, inicio, fim, status, expira_em FROM reservas
     WHERE inicio <= ? AND fim >= ?
       AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))`
  ).bind(mes + "-31", mes + "-01", Date.now()).all();
  const dias = new Map(results.map((r) => [r.data, r.nota || ""]));
  for (const r of reservas.results) {
    const inicio = r.inicio < mes + "-01" ? mes + "-01" : r.inicio;
    const fim = r.fim > mes + "-31" ? mes + "-31" : r.fim;
    for (let d = /* @__PURE__ */ new Date(inicio + "T00:00:00Z"); d.toISOString().slice(0, 10) <= fim; d.setUTCDate(d.getUTCDate() + 1)) {
      dias.set(d.toISOString().slice(0, 10), `${r.nome} (${r.status})`);
    }
  }
  return json({ mes, ocupadas: [...dias].map(([data, nota]) => ({ data, nota })).sort((a, b) => a.data.localeCompare(b.data)) });
}
__name(onRequestGet2, "onRequestGet2");
__name2(onRequestGet2, "onRequestGet");
async function onRequestPost2({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  if (!await sessaoValida(request, env2)) return json({ erro: "N\xE3o autorizado" }, 401);
  let b = {};
  try {
    b = await request.json();
  } catch {
  }
  const { de, ate, acao } = b;
  const nota = String(b.nota || "").trim().slice(0, 60);
  if (!diaValido(de) || !diaValido(ate) || ate < de || !["ocupar", "liberar"].includes(acao)) {
    return json({ erro: "Dados inv\xE1lidos." }, 400);
  }
  const dias = [];
  for (let d = /* @__PURE__ */ new Date(de + "T00:00:00Z"); d.toISOString().slice(0, 10) <= ate; d.setUTCDate(d.getUTCDate() + 1)) {
    dias.push(d.toISOString().slice(0, 10));
    if (dias.length > 93) return json({ erro: "Per\xEDodo m\xE1ximo: 93 dias." }, 400);
  }
  const conflito = await env2.DB.prepare(
    `SELECT id FROM reservas WHERE inicio <= ? AND fim >= ?
     AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?)) LIMIT 1`
  ).bind(ate, de, Date.now()).first();
  if (conflito) return json({ erro: "Este per\xEDodo pertence a uma reserva. Altere ou cancele a reserva no painel." }, 409);
  const anteriores = (await env2.DB.prepare(
    "SELECT data, nota FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data"
  ).bind(de, ate).all()).results;
  const sql = acao === "ocupar" ? "INSERT OR REPLACE INTO datas_ocupadas (data, nota) VALUES (?, ?)" : "DELETE FROM datas_ocupadas WHERE data = ?";
  await env2.DB.batch(dias.map(
    (d) => env2.DB.prepare(sql).bind(...acao === "ocupar" ? [d, nota] : [d])
  ));
  await registrar(
    env2,
    await usuarioSessao(request, env2),
    "datas",
    `${de}..${ate}`,
    acao,
    anteriores,
    acao === "ocupar" ? dias.map((data) => ({ data, nota })) : []
  );
  return json({ ok: true, dias: dias.length });
}
__name(onRequestPost2, "onRequestPost2");
__name2(onRequestPost2, "onRequestPost");
var nomes = [
  "logo.webp",
  "hero.webp",
  "area-gourmet.webp",
  "piscina.webp",
  "quarto-casal.webp",
  "lago-palapas.webp",
  "casa-frente.webp",
  "churrasqueira.webp",
  "campo-casa.webp",
  "quarto-duplo.webp",
  "quarto-suite.webp",
  "sala.webp",
  "cozinha.webp",
  "sinuca.webp",
  "area-coberta.webp",
  "placa.webp",
  "paisagem.webp"
];
async function onRequestGet3({ request, env: env2 }) {
  if (!await acesso(request, env2)) return semAcesso();
  const fotos = await Promise.all(nomes.map(async (nome) => {
    const obj = await env2.MEDIA.head(`assets/${nome}`);
    return { nome, atualizado_em: obj?.uploaded?.toISOString() || null, tamanho: obj?.size || 0 };
  }));
  return json({ fotos });
}
__name(onRequestGet3, "onRequestGet3");
__name2(onRequestGet3, "onRequestGet");
async function onRequestPost3({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  const form = await request.formData();
  const nome = String(form.get("nome") || "");
  const arquivo = form.get("arquivo");
  if (!nomes.includes(nome) || !(arquivo instanceof File)) return json({ erro: "Selecione uma foto v\xE1lida." }, 400);
  if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.type) || arquivo.size < 1 || arquivo.size > 10 * 1024 * 1024) {
    return json({ erro: "Use uma imagem JPG, PNG ou WebP de at\xE9 10 MB." }, 400);
  }
  const chave = `assets/${nome}`;
  const anterior = await env2.MEDIA.get(chave);
  let backupKey = null;
  if (anterior) {
    backupKey = `historico/${crypto.randomUUID()}/${nome}`;
    await env2.MEDIA.put(backupKey, await anterior.arrayBuffer(), {
      httpMetadata: { contentType: anterior.httpMetadata?.contentType || "application/octet-stream" }
    });
  }
  await env2.MEDIA.put(chave, arquivo.stream(), {
    httpMetadata: { contentType: arquivo.type, cacheControl: "public, max-age=300" }
  });
  await registrar(env2, usuario, "foto", nome, "substituida", { existia: Boolean(anterior), backupKey }, { nome });
  return json({ ok: true, nome });
}
__name(onRequestPost3, "onRequestPost3");
__name2(onRequestPost3, "onRequestPost");
async function onRequestGet4({ request, env: env2 }) {
  if (!await acesso(request, env2)) return semAcesso();
  const { results } = await env2.DB.prepare(
    "SELECT id, usuario, entidade, entidade_id, acao, antes, depois, criado_em, desfeito_em FROM historico ORDER BY id DESC LIMIT 100"
  ).all();
  return json({ historico: results.map((r) => ({
    ...r,
    antes: r.antes ? JSON.parse(r.antes) : null,
    depois: r.depois ? JSON.parse(r.depois) : null
  })) });
}
__name(onRequestGet4, "onRequestGet4");
__name2(onRequestGet4, "onRequestGet");
async function onRequestDelete({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  if (!await acesso(request, env2)) return semAcesso();
  const r = await env2.DB.prepare("DELETE FROM historico").run();
  return json({ ok: true, apagados: r.meta?.changes ?? 0 });
}
__name(onRequestDelete, "onRequestDelete");
__name2(onRequestDelete, "onRequestDelete");
async function onRequestPost4({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const id = Number(body.id);
  if (!Number.isSafeInteger(id) || id < 1) return json({ erro: "A\xE7\xE3o inv\xE1lida." }, 400);
  const registro = await env2.DB.prepare("SELECT * FROM historico WHERE id = ?").bind(id).first();
  if (!registro || registro.desfeito_em) return json({ erro: "Esta altera\xE7\xE3o j\xE1 foi desfeita ou n\xE3o existe." }, 409);
  const antes = registro.antes ? JSON.parse(registro.antes) : null;
  const depois = registro.depois ? JSON.parse(registro.depois) : null;
  if (registro.entidade === "reserva") {
    if (registro.acao === "criada") {
      await env2.DB.prepare("DELETE FROM reservas WHERE id = ?").bind(registro.entidade_id).run();
    } else if (antes) {
      await env2.DB.prepare(
        `UPDATE reservas SET nome=?,whatsapp=?,pessoas=?,ocasiao=?,inicio=?,fim=?,valor_total=?,forma_pagamento=?,status=?,
         valor_entrada=?,valor_pago=?,vencimento_saldo=?,expira_em=?,atualizado_em=? WHERE id=?`
      ).bind(
        antes.nome,
        antes.whatsapp,
        antes.pessoas,
        antes.ocasiao,
        antes.inicio,
        antes.fim,
        antes.valor_total,
        antes.forma_pagamento,
        antes.status,
        antes.valor_entrada,
        antes.valor_pago,
        antes.vencimento_saldo,
        antes.expira_em,
        (/* @__PURE__ */ new Date()).toISOString(),
        registro.entidade_id
      ).run();
    } else return json({ erro: "N\xE3o h\xE1 dados para desfazer esta reserva." }, 400);
  } else if (registro.entidade === "precos") {
    if (!Array.isArray(antes)) return json({ erro: "N\xE3o h\xE1 dados para desfazer os pre\xE7os." }, 400);
    await env2.DB.batch([
      env2.DB.prepare("DELETE FROM precos"),
      ...antes.map((p) => env2.DB.prepare(
        "INSERT INTO precos (id,titulo,valor,descricao,data_inicio,data_fim,ordem,ativo) VALUES (?,?,?,?,?,?,?,?)"
      ).bind(p.id, p.titulo, p.valor, p.descricao, p.data_inicio, p.data_fim, p.ordem, p.ativo))
    ]);
  } else if (registro.entidade === "datas") {
    const [de, ate] = registro.entidade_id.split("..");
    if (!de || !ate) return json({ erro: "Per\xEDodo do hist\xF3rico inv\xE1lido." }, 400);
    await env2.DB.batch([
      env2.DB.prepare("DELETE FROM datas_ocupadas WHERE data >= ? AND data <= ?").bind(de, ate),
      ...Array.isArray(antes) ? antes.map((d) => env2.DB.prepare(
        "INSERT OR REPLACE INTO datas_ocupadas (data, nota) VALUES (?, ?)"
      ).bind(d.data, d.nota || "")) : []
    ]);
  } else if (registro.entidade === "usuario" && registro.acao === "criado" && depois) {
    await env2.DB.prepare("DELETE FROM usuarios WHERE usuario = ?").bind(registro.entidade_id).run();
  } else if (registro.entidade === "foto" && env2.MEDIA && depois) {
    const chave = `assets/${registro.entidade_id}`;
    if (antes?.existia && antes.backupKey) {
      const backup = await env2.MEDIA.get(antes.backupKey);
      if (!backup) return json({ erro: "A c\xF3pia anterior da foto n\xE3o foi encontrada." }, 410);
      await env2.MEDIA.put(chave, await backup.arrayBuffer(), {
        httpMetadata: { contentType: backup.httpMetadata?.contentType || "application/octet-stream" }
      });
    } else {
      await env2.MEDIA.delete(chave);
    }
  } else {
    return json({ erro: "Esta altera\xE7\xE3o n\xE3o pode ser desfeita por seguran\xE7a." }, 400);
  }
  await env2.DB.prepare("UPDATE historico SET desfeito_em = ? WHERE id = ?").bind((/* @__PURE__ */ new Date()).toISOString(), id).run();
  await registrar(env2, usuario, registro.entidade, registro.entidade_id, "desfeito", depois, antes);
  return json({ ok: true });
}
__name(onRequestPost4, "onRequestPost4");
__name2(onRequestPost4, "onRequestPost");
async function onRequestPost5({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  if (!env2.ADMIN_PASSWORD || !env2.SESSION_SECRET) {
    return json({ erro: "Senha do painel n\xE3o configurada." }, 500);
  }
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const agora = Date.now();
  const t = await env2.DB.prepare("SELECT n, ate FROM tentativas WHERE chave = ?").bind(ip).first();
  const ativa = t && t.ate > agora;
  if (ativa && t.n >= 8) return json({ erro: "Muitas tentativas. Aguarde 15 minutos." }, 429);
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const usuario = String(body.usuario || "").trim().toLowerCase();
  const senhaInformada = String(body.senha || "").slice(0, 200);
  let conta = await env2.DB.prepare("SELECT usuario, senha_hash FROM usuarios WHERE usuario = ?").bind(usuario).first();
  if (!conta && usuario === "yago") {
    const configurada = await env2.DB.prepare(
      "SELECT valor FROM configuracoes WHERE chave = ?"
    ).bind("senha_hash").first();
    const senhaBootstrapValida = configurada ? await verificarSenha(senhaInformada, configurada.valor) : await iguais(senhaInformada, env2.ADMIN_PASSWORD);
    if (senhaBootstrapValida) {
      const novaHash = await hashSenha(senhaInformada);
      await env2.DB.prepare(
        "INSERT OR IGNORE INTO usuarios (usuario, senha_hash, papel, criado_em) VALUES (?, ?, ?, ?)"
      ).bind("yago", novaHash, "admin", (/* @__PURE__ */ new Date()).toISOString()).run();
      conta = await env2.DB.prepare("SELECT usuario, senha_hash FROM usuarios WHERE usuario = ?").bind(usuario).first();
    }
  }
  if (!conta || !await verificarSenha(senhaInformada, conta.senha_hash)) {
    await env2.DB.prepare(
      "INSERT OR REPLACE INTO tentativas (chave, n, ate) VALUES (?, ?, ?)"
    ).bind(ip, ativa ? t.n + 1 : 1, ativa ? t.ate : agora + 15 * 6e4).run();
    return json({ erro: "Senha incorreta." }, 401);
  }
  await env2.DB.prepare("DELETE FROM tentativas WHERE chave = ?").bind(ip).run();
  return json({ ok: true }, 200, { "set-cookie": cookie(await criarSessaoUsuario(env2, usuario), 604800) });
}
__name(onRequestPost5, "onRequestPost5");
__name2(onRequestPost5, "onRequestPost");
async function onRequestGet5({ request, env: env2 }) {
  const usuario = await usuarioSessao(request, env2);
  return usuario ? json({ usuario }) : json({ erro: "N\xE3o autorizado" }, 401);
}
__name(onRequestGet5, "onRequestGet5");
__name2(onRequestGet5, "onRequestGet");
async function onRequestDelete2({ request }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
}
__name(onRequestDelete2, "onRequestDelete2");
__name2(onRequestDelete2, "onRequestDelete");
var SQL_TABELA2 = `CREATE TABLE IF NOT EXISTS periods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('reserved','blocked','promo','special')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','cancelled')),
  start_date TEXT NOT NULL, end_date TEXT NOT NULL,
  modality TEXT, guests INTEGER, customer_id INTEGER REFERENCES customers(id),
  label TEXT, price_cents INTEGER, discount_percent INTEGER, internal_notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)`;
var SQL_INDICE = "CREATE INDEX IF NOT EXISTS idx_periods_dates ON periods(start_date, end_date)";
var SQL_CLIENTES = `CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT, email TEXT, notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`;
var garantirTabela = /* @__PURE__ */ __name2(async (env2) => {
  await env2.DB.prepare(SQL_CLIENTES).run();
  await env2.DB.prepare(SQL_TABELA2).run();
  await env2.DB.prepare(SQL_INDICE).run();
}, "garantirTabela");
var texto = /* @__PURE__ */ __name2((v, max) => String(v ?? "").trim().slice(0, max), "texto");
function validar(body) {
  const kind = String(body.kind || "");
  if (!["reserved", "blocked", "promo", "special"].includes(kind)) return null;
  const inicio = String(body.start_date || "");
  const fim = String(body.end_date || "");
  if (!validarDia(inicio) || !validarDia(fim) || fim < inicio) return null;
  if ((/* @__PURE__ */ new Date(fim + "T00:00:00Z") - /* @__PURE__ */ new Date(inicio + "T00:00:00Z")) / 864e5 > 92) return null;
  const desconto = body.discount_percent == null || body.discount_percent === "" ? null : Number(body.discount_percent);
  if (desconto !== null && (!Number.isInteger(desconto) || desconto < 0 || desconto > 90)) return null;
  const preco = body.price_cents == null || body.price_cents === "" ? null : Number(body.price_cents);
  if (preco !== null && (!Number.isInteger(preco) || preco < 0)) return null;
  const convidados = body.guests == null || body.guests === "" ? null : Number(body.guests);
  if (convidados !== null && (!Number.isInteger(convidados) || convidados < 1 || convidados > 200)) return null;
  const status = String(body.status || "confirmed");
  if (!["pending", "confirmed", "cancelled"].includes(status)) return null;
  return {
    kind,
    inicio,
    fim,
    modality: texto(body.modality, 60) || null,
    guests: convidados,
    label: texto(body.label, 80) || null,
    price_cents: preco,
    discount_percent: desconto,
    internal_notes: texto(body.internal_notes, 500) || null,
    status
  };
}
__name(validar, "validar");
__name2(validar, "validar");
async function onRequestGet6({ request, env: env2 }) {
  if (!await acesso(request, env2)) return semAcesso();
  await garantirTabela(env2);
  const { results } = await env2.DB.prepare(
    "SELECT * FROM periods ORDER BY start_date DESC, id DESC LIMIT 200"
  ).all();
  return json({ periodos: results });
}
__name(onRequestGet6, "onRequestGet6");
__name2(onRequestGet6, "onRequestGet");
async function onRequestPost6({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  await garantirTabela(env2);
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const p = validar(body);
  if (!p) return json({ erro: "Dados inv\xE1lidos. Confira tipo, datas e desconto (0\u201390%)." }, 400);
  const r = await env2.DB.prepare(
    `INSERT INTO periods (kind, status, start_date, end_date, modality, guests, label, price_cents, discount_percent, internal_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(p.kind, p.status, p.inicio, p.fim, p.modality, p.guests, p.label, p.price_cents, p.discount_percent, p.internal_notes).run();
  await registrar(env2, usuario, "periodo", r.meta.last_row_id, "criar", null, p);
  return json({ ok: true, id: r.meta.last_row_id });
}
__name(onRequestPost6, "onRequestPost6");
__name2(onRequestPost6, "onRequestPost");
async function onRequestDelete3({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  await garantirTabela(env2);
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return json({ erro: "ID inv\xE1lido." }, 400);
  const antes = await env2.DB.prepare("SELECT * FROM periods WHERE id = ?").bind(id).first();
  await env2.DB.prepare("DELETE FROM periods WHERE id = ?").bind(id).run();
  await registrar(env2, usuario, "periodo", id, "excluir", antes || null, null);
  return json({ ok: true });
}
__name(onRequestDelete3, "onRequestDelete3");
__name2(onRequestDelete3, "onRequestDelete");
var ler = /* @__PURE__ */ __name2((r) => ({
  id: r.id,
  titulo: r.titulo,
  valor: r.valor,
  descricao: r.descricao,
  data_inicio: r.data_inicio,
  data_fim: r.data_fim,
  ordem: r.ordem,
  ativo: r.ativo
}), "ler");
async function onRequestGet7({ request, env: env2 }) {
  if (!await acesso(request, env2)) return semAcesso();
  const { results } = await env2.DB.prepare("SELECT * FROM precos ORDER BY ordem, titulo").all();
  return json({ precos: results });
}
__name(onRequestGet7, "onRequestGet7");
__name2(onRequestGet7, "onRequestGet");
async function onRequestPut({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  if (!Array.isArray(body.precos) || body.precos.length > 30) return json({ erro: "Lista de pre\xE7os inv\xE1lida." }, 400);
  const novos = [];
  for (const [i, p] of body.precos.entries()) {
    const item = {
      id: String(p.id || crypto.randomUUID()).slice(0, 80),
      titulo: String(p.titulo || "").trim().slice(0, 80),
      valor: Number(p.valor),
      descricao: String(p.descricao || "").trim().slice(0, 300),
      data_inicio: p.data_inicio || null,
      data_fim: p.data_fim || null,
      ordem: i + 1,
      ativo: p.ativo === false ? 0 : 1
    };
    if (!item.titulo || !Number.isInteger(item.valor) || item.valor < 0 || item.data_inicio && !validarDia(item.data_inicio) || item.data_fim && !validarDia(item.data_fim) || item.data_inicio && item.data_fim && item.data_fim < item.data_inicio) {
      return json({ erro: "Preencha t\xEDtulos, valores e per\xEDodos v\xE1lidos." }, 400);
    }
    novos.push(item);
  }
  const anteriores = (await env2.DB.prepare("SELECT * FROM precos ORDER BY ordem, titulo").all()).results.map(ler);
  await env2.DB.batch([
    env2.DB.prepare("DELETE FROM precos"),
    ...novos.map((p) => env2.DB.prepare(
      "INSERT INTO precos (id,titulo,valor,descricao,data_inicio,data_fim,ordem,ativo) VALUES (?,?,?,?,?,?,?,?)"
    ).bind(p.id, p.titulo, p.valor, p.descricao, p.data_inicio, p.data_fim, p.ordem, p.ativo))
  ]);
  await registrar(env2, usuario, "precos", "todos", "atualizados", anteriores, novos);
  return json({ ok: true, precos: novos });
}
__name(onRequestPut, "onRequestPut");
__name2(onRequestPut, "onRequestPut");
var campos = ["nome", "whatsapp", "pessoas", "ocasiao", "inicio", "fim", "valor_total", "forma_pagamento", "status", "valor_entrada", "valor_pago", "vencimento_saldo"];
var hoje = /* @__PURE__ */ __name2(() => (/* @__PURE__ */ new Date()).toISOString(), "hoje");
var texto2 = /* @__PURE__ */ __name2((v, max) => String(v || "").trim().slice(0, max), "texto");
var csv = /* @__PURE__ */ __name2((v) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}, "csv");
function validar2(body) {
  const b = {};
  for (const nome of campos) b[nome] = body[nome];
  b.nome = texto2(b.nome, 100);
  b.whatsapp = String(b.whatsapp || "").replace(/\D/g, "").slice(0, 15);
  b.pessoas = Number(b.pessoas);
  b.ocasiao = texto2(b.ocasiao, 160);
  b.forma_pagamento = texto2(b.forma_pagamento, 50);
  b.status = String(b.status || "pre-reserva");
  b.valor_total = Number(b.valor_total);
  b.valor_entrada = Number(b.valor_entrada ?? 105e3);
  b.valor_pago = Number(b.valor_pago ?? 0);
  if (b.vencimento_saldo && !validarDia(b.vencimento_saldo)) return null;
  if (b.nome.length < 2 || b.whatsapp.length < 10 || b.whatsapp.length > 15 || !Number.isInteger(b.pessoas) || b.pessoas < 1 || b.pessoas > 60 || !validarDia(b.inicio) || !validarDia(b.fim) || b.fim < b.inicio || (/* @__PURE__ */ new Date(b.fim + "T00:00:00Z") - /* @__PURE__ */ new Date(b.inicio + "T00:00:00Z")) / 864e5 > 92 || !Number.isInteger(b.valor_total) || b.valor_total < 0 || !Number.isInteger(b.valor_entrada) || b.valor_entrada < 0 || !Number.isInteger(b.valor_pago) || b.valor_pago < 0 || b.valor_pago > b.valor_total || !["pre-reserva", "confirmada", "cancelada"].includes(b.status) || !b.forma_pagamento || !b.vencimento_saldo) return null;
  return b;
}
__name(validar2, "validar2");
__name2(validar2, "validar");
async function verificarDisponibilidade(env2, b, ignorarId = "") {
  const conflito = await env2.DB.prepare(
    `SELECT id FROM reservas
     WHERE id != ? AND inicio <= ? AND fim >= ?
       AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))
     LIMIT 1`
  ).bind(ignorarId, b.fim, b.inicio, Date.now()).first();
  if (conflito) return false;
  const manual = await env2.DB.prepare(
    "SELECT data FROM datas_ocupadas WHERE data >= ? AND data <= ? LIMIT 1"
  ).bind(b.inicio, b.fim).first();
  return !manual;
}
__name(verificarDisponibilidade, "verificarDisponibilidade");
__name2(verificarDisponibilidade, "verificarDisponibilidade");
async function todas(env2) {
  return (await env2.DB.prepare("SELECT * FROM reservas ORDER BY inicio DESC, criado_em DESC").all()).results;
}
__name(todas, "todas");
__name2(todas, "todas");
async function onRequestGet8({ request, env: env2 }) {
  if (!await acesso(request, env2)) return semAcesso();
  const url = new URL(request.url);
  if (url.searchParams.get("export") === "csv") {
    const linhas = [["Nome", "WhatsApp", "Pessoas", "Ocasi\xE3o", "Entrada", "Sa\xEDda", "Valor combinado", "Forma de pagamento", "Status", "Entrada prevista", "Pago", "Saldo", "Vencimento saldo"]];
    for (const r of await todas(env2)) {
      linhas.push([r.nome, r.whatsapp, r.pessoas, r.ocasiao, r.inicio, r.fim, (r.valor_total / 100).toFixed(2), r.forma_pagamento, r.status, (r.valor_entrada / 100).toFixed(2), (r.valor_pago / 100).toFixed(2), ((r.valor_total - r.valor_pago) / 100).toFixed(2), r.vencimento_saldo]);
    }
    const conteudo = "\uFEFF" + linhas.map((linha) => linha.map(csv).join(";")).join("\r\n");
    return new Response(conteudo, { headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="reservas-sitio-vo-eli.csv"',
      "cache-control": "no-store"
    } });
  }
  const mes = url.searchParams.get("mes") || "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return json({ erro: "M\xEAs inv\xE1lido." }, 400);
  const primeiro = mes + "-01";
  const ultimo = mes + "-31";
  const reservas = await env2.DB.prepare(
    `SELECT *, CASE WHEN status = 'pre-reserva' AND expira_em <= ? THEN 'expirada' ELSE status END AS status_atual
     FROM reservas WHERE inicio <= ? AND fim >= ? ORDER BY inicio, criado_em`
  ).bind(Date.now(), ultimo, primeiro).all();
  const ano = mes.slice(0, 4);
  const financeiro = await env2.DB.prepare(
    `SELECT COUNT(*) AS quantidade, COALESCE(SUM(valor_total), 0) AS receita,
      COALESCE(SUM(valor_pago), 0) AS recebido,
      COALESCE(SUM(valor_total - valor_pago), 0) AS a_receber
     FROM reservas WHERE status = 'confirmada' AND substr(inicio, 1, 4) = ? AND substr(inicio, 6, 2) = ?`
  ).bind(ano, mes.slice(5, 7)).first();
  const anual = await env2.DB.prepare(
    `SELECT COUNT(*) AS quantidade, COALESCE(SUM(valor_total), 0) AS receita,
      COALESCE(SUM(valor_pago), 0) AS recebido,
      COALESCE(SUM(valor_total - valor_pago), 0) AS a_receber
     FROM reservas WHERE status = 'confirmada' AND substr(inicio, 1, 4) = ?`
  ).bind(ano).first();
  const alertas = await env2.DB.prepare(
    `SELECT id, nome, whatsapp, valor_total, valor_pago, vencimento_saldo FROM reservas
     WHERE status = 'confirmada' AND valor_pago < valor_total
       AND vencimento_saldo <= ? ORDER BY vencimento_saldo`
  ).bind(new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)).all();
  return json({ reservas: reservas.results, financeiro, anual, alertas: alertas.results });
}
__name(onRequestGet8, "onRequestGet8");
__name2(onRequestGet8, "onRequestGet");
async function onRequestPost7({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const b = validar2(body);
  if (!b) return json({ erro: "Confira os dados da reserva. Valores monet\xE1rios devem ser enviados em centavos." }, 400);
  if (b.status !== "cancelada" && !await verificarDisponibilidade(env2, b)) {
    return json({ erro: "Este per\xEDodo n\xE3o est\xE1 dispon\xEDvel." }, 409);
  }
  const id = crypto.randomUUID();
  const agora = Date.now();
  const expira = b.status === "pre-reserva" ? agora + 48 * 60 * 60 * 1e3 : null;
  const registro = { ...b, id, expira_em: expira, criado_em: hoje(), atualizado_em: hoje() };
  await env2.DB.prepare(
    `INSERT INTO reservas
     (id,nome,whatsapp,pessoas,ocasiao,inicio,fim,valor_total,forma_pagamento,status,valor_entrada,valor_pago,vencimento_saldo,expira_em,criado_em,atualizado_em)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    registro.id,
    registro.nome,
    registro.whatsapp,
    registro.pessoas,
    registro.ocasiao,
    registro.inicio,
    registro.fim,
    registro.valor_total,
    registro.forma_pagamento,
    registro.status,
    registro.valor_entrada,
    registro.valor_pago,
    registro.vencimento_saldo,
    registro.expira_em,
    registro.criado_em,
    registro.atualizado_em
  ).run();
  await registrar(env2, usuario, "reserva", id, "criada", null, registro);
  return json({ ok: true, reserva: registro }, 201);
}
__name(onRequestPost7, "onRequestPost7");
__name2(onRequestPost7, "onRequestPost");
async function onRequestPut2({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const id = texto2(body.id, 80);
  const antes = await env2.DB.prepare("SELECT * FROM reservas WHERE id = ?").bind(id).first();
  if (!antes) return json({ erro: "Reserva n\xE3o encontrada." }, 404);
  const b = validar2({ ...antes, ...body });
  if (!b) return json({ erro: "Confira os dados da reserva. Valores monet\xE1rios devem ser enviados em centavos." }, 400);
  if (b.status !== "cancelada" && !await verificarDisponibilidade(env2, b, id)) {
    return json({ erro: "Este per\xEDodo n\xE3o est\xE1 dispon\xEDvel." }, 409);
  }
  const expira = b.status === "pre-reserva" ? antes.status === "pre-reserva" && antes.expira_em > Date.now() ? antes.expira_em : Date.now() + 48 * 60 * 60 * 1e3 : null;
  const depois = { ...b, id, expira_em: expira, criado_em: antes.criado_em, atualizado_em: hoje() };
  await env2.DB.prepare(
    `UPDATE reservas SET nome=?,whatsapp=?,pessoas=?,ocasiao=?,inicio=?,fim=?,valor_total=?,forma_pagamento=?,status=?,
     valor_entrada=?,valor_pago=?,vencimento_saldo=?,expira_em=?,atualizado_em=? WHERE id=?`
  ).bind(
    depois.nome,
    depois.whatsapp,
    depois.pessoas,
    depois.ocasiao,
    depois.inicio,
    depois.fim,
    depois.valor_total,
    depois.forma_pagamento,
    depois.status,
    depois.valor_entrada,
    depois.valor_pago,
    depois.vencimento_saldo,
    depois.expira_em,
    depois.atualizado_em,
    id
  ).run();
  await registrar(env2, usuario, "reserva", id, "atualizada", antes, depois);
  return json({ ok: true, reserva: depois });
}
__name(onRequestPut2, "onRequestPut2");
__name2(onRequestPut2, "onRequestPut");
async function onRequestPost8({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  if (!await sessaoValida(request, env2)) return json({ erro: "N\xE3o autorizado" }, 401);
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const atual = String(body.atual || "").slice(0, 200);
  const nova = String(body.nova || "").slice(0, 200);
  if (nova.length < 6) return json({ erro: "A nova senha deve ter pelo menos 6 caracteres." }, 400);
  const usuario = await usuarioSessao(request, env2);
  const conta = await env2.DB.prepare(
    "SELECT senha_hash FROM usuarios WHERE usuario = ?"
  ).bind(usuario).first();
  if (!conta || !await verificarSenha(atual, conta.senha_hash)) {
    return json({ erro: "Senha atual incorreta." }, 401);
  }
  await env2.DB.prepare("UPDATE usuarios SET senha_hash = ? WHERE usuario = ?").bind(await hashSenha(nova), usuario).run();
  await env2.DB.prepare(
    "INSERT INTO historico (usuario, entidade, entidade_id, acao, antes, depois, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(usuario, "usuario", usuario, "senha_alterada", null, null, (/* @__PURE__ */ new Date()).toISOString()).run();
  return json({ ok: true });
}
__name(onRequestPost8, "onRequestPost8");
__name2(onRequestPost8, "onRequestPost");
async function onRequestGet9({ request, env: env2 }) {
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  if (usuario !== "yago") return json({ erro: "Somente Yago pode gerenciar os acessos." }, 403);
  const { results } = await env2.DB.prepare(
    "SELECT usuario, papel, criado_em FROM usuarios ORDER BY usuario"
  ).all();
  return json({ usuarios: results });
}
__name(onRequestGet9, "onRequestGet9");
__name2(onRequestGet9, "onRequestGet");
async function onRequestPost9({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  if (usuario !== "yago") return json({ erro: "Somente Yago pode gerenciar os acessos." }, 403);
  let body = {};
  try {
    body = await request.json();
  } catch {
  }
  const nome = String(body.usuario || "").trim().toLowerCase();
  const senha = String(body.senha || "");
  if (!/^[a-z0-9._-]{3,30}$/.test(nome) || nome === "yago" || senha.length < 8 || senha.length > 200) {
    return json({ erro: "Informe um usu\xE1rio v\xE1lido e uma senha de pelo menos 8 caracteres." }, 400);
  }
  const existe = await env2.DB.prepare("SELECT usuario FROM usuarios WHERE usuario = ?").bind(nome).first();
  if (existe) return json({ erro: "Esse usu\xE1rio j\xE1 existe." }, 409);
  const conta = { usuario: nome, papel: "admin", criado_em: (/* @__PURE__ */ new Date()).toISOString() };
  await env2.DB.prepare(
    "INSERT INTO usuarios (usuario,senha_hash,papel,criado_em) VALUES (?,?,?,?)"
  ).bind(nome, await hashSenha(senha), conta.papel, conta.criado_em).run();
  await registrar(env2, usuario, "usuario", nome, "criado", null, conta);
  return json({ ok: true, usuario: conta }, 201);
}
__name(onRequestPost9, "onRequestPost9");
__name2(onRequestPost9, "onRequestPost");
async function onRequestDelete4({ request, env: env2 }) {
  if (!origemOk(request)) return json({ erro: "Origem inv\xE1lida." }, 403);
  const usuario = await acesso(request, env2);
  if (!usuario) return semAcesso();
  if (usuario !== "yago") return json({ erro: "Somente Yago pode gerenciar os acessos." }, 403);
  const nome = new URL(request.url).searchParams.get("usuario") || "";
  if (!nome || nome === "yago") return json({ erro: "N\xE3o \xE9 poss\xEDvel remover este usu\xE1rio." }, 400);
  const conta = await env2.DB.prepare(
    "SELECT usuario, papel, criado_em FROM usuarios WHERE usuario = ?"
  ).bind(nome).first();
  if (!conta) return json({ erro: "Usu\xE1rio n\xE3o encontrado." }, 404);
  await env2.DB.prepare("DELETE FROM usuarios WHERE usuario = ?").bind(nome).run();
  await registrar(env2, usuario, "usuario", nome, "removido", conta, null);
  return json({ ok: true });
}
__name(onRequestDelete4, "onRequestDelete4");
__name2(onRequestDelete4, "onRequestDelete");
var diaValido2 = /* @__PURE__ */ __name2((s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && (/* @__PURE__ */ new Date(s + "T00:00:00Z")).toISOString().slice(0, 10) === s, "diaValido");
var isoUTC = /* @__PURE__ */ __name2((d) => d.toISOString().slice(0, 10), "isoUTC");
var somarDias = /* @__PURE__ */ __name2((iso, n) => {
  const d = /* @__PURE__ */ new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return isoUTC(d);
}, "somarDias");
function expandir(mapa, inicio, fim, aplicar) {
  let d = inicio;
  for (let i = 0; d <= fim && i < 400; i++) {
    const atual = mapa.get(d) || { date: d, status: "livre", modality: null, promo: null, special: null };
    aplicar(atual);
    mapa.set(d, atual);
    d = somarDias(d, 1);
  }
}
__name(expandir, "expandir");
__name2(expandir, "expandir");
async function onRequestGet10({ request, env: env2 }) {
  const url = new URL(request.url);
  const mes = url.searchParams.get("mes") || "";
  let from = url.searchParams.get("from") || "";
  let to = url.searchParams.get("to") || "";
  if (!from && !to && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    from = mes + "-01";
    to = mes + "-31";
  }
  if (!diaValido2(from) || !diaValido2(to) || to < from) {
    return json({ erro: "Per\xEDodo inv\xE1lido. Use ?from=AAAA-MM-DD&to=AAAA-MM-DD ou ?mes=AAAA-MM." }, 400);
  }
  if ((/* @__PURE__ */ new Date(to + "T00:00:00Z") - /* @__PURE__ */ new Date(from + "T00:00:00Z")) / 864e5 > 366) {
    return json({ erro: "Per\xEDodo m\xE1ximo: 366 dias." }, 400);
  }
  const mapa = /* @__PURE__ */ new Map();
  let apiOk = true;
  try {
    const manuais = await env2.DB.prepare(
      "SELECT data FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data"
    ).bind(from, to).all();
    for (const r of manuais.results) {
      mapa.set(r.data, { date: r.data, status: "bloqueado", modality: null, promo: null, special: null });
    }
    const reservas = await env2.DB.prepare(
      `SELECT inicio, fim FROM reservas
       WHERE inicio <= ? AND fim >= ?
         AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))`
    ).bind(to, from, Date.now()).all();
    for (const reserva of reservas.results) {
      const ini = reserva.inicio < from ? from : reserva.inicio;
      const fim = reserva.fim > to ? to : reserva.fim;
      expandir(mapa, ini, fim, (dia) => {
        dia.status = "reservado";
      });
    }
  } catch {
    apiOk = false;
  }
  try {
    const periodos = await env2.DB.prepare(
      `SELECT kind, status, start_date, end_date, modality, label, discount_percent
       FROM periods
       WHERE start_date <= ? AND end_date >= ? AND status != 'cancelled'`
    ).bind(to, from).all();
    for (const p of periodos.results) {
      const ini = p.start_date < from ? from : p.start_date;
      const fim = p.end_date > to ? to : p.end_date;
      expandir(mapa, ini, fim, (dia) => {
        if (p.kind === "reserved") dia.status = "reservado";
        else if (p.kind === "blocked") dia.status = "bloqueado";
        else if (p.kind === "promo") dia.promo = { label: p.label || "Promo\xE7\xE3o", discountPercent: p.discount_percent ?? null };
        else if (p.kind === "special") dia.special = { label: p.label || "Data especial" };
        if (p.modality) dia.modality = p.modality;
      });
    }
  } catch {
  }
  const days = [];
  for (let d = from, i = 0; d <= to && i < 400; d = somarDias(d, 1), i++) {
    days.push(mapa.get(d) || { date: d, status: "livre", modality: null, promo: null, special: null });
  }
  const ocupadas = days.filter((d) => d.status !== "livre").map((d) => d.date);
  return json(
    { from, to, mes: mes || from.slice(0, 7), ocupadas, days, apiOk },
    200,
    { "cache-control": apiOk ? "public, max-age=45" : "no-store" }
  );
}
__name(onRequestGet10, "onRequestGet10");
__name2(onRequestGet10, "onRequestGet");
async function onRequestGet11({ env: env2 }) {
  const { results } = await env2.DB.prepare(
    "SELECT id, titulo, valor, descricao, data_inicio, data_fim, ordem FROM precos WHERE ativo = 1 ORDER BY ordem, titulo"
  ).all();
  return json({ precos: results }, 200, { "cache-control": "public, max-age=60" });
}
__name(onRequestGet11, "onRequestGet11");
__name2(onRequestGet11, "onRequestGet");
var PADRAO = {
  whatsapp: "5522992585524",
  instagram: "@sitiovoelievoniltinha",
  hero_frase: "O s\xEDtio inteiro s\xF3 para o seu grupo, com piscinas, lago natural e churrasqueira, em Areia Branca, Maca\xE9 \u2013 RJ.",
  historia_resumo: ""
};
async function lerSettings(env2) {
  const mapa = {};
  try {
    const { results } = await env2.DB.prepare("SELECT key, value FROM settings").all();
    for (const r of results) mapa[r.key] = r.value;
  } catch {
  }
  return mapa;
}
__name(lerSettings, "lerSettings");
__name2(lerSettings, "lerSettings");
async function onRequestGet12({ env: env2 }) {
  const s = await lerSettings(env2);
  const hoje2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const avisoTexto = (s.aviso_texto || "").trim();
  const avisoAtivo = s.aviso_ativo === "1" && avisoTexto.length > 0;
  const validade = s.aviso_validade || "";
  const aviso = avisoAtivo && (!validade || validade >= hoje2) ? { texto: avisoTexto, ativo: true, validade: validade || null } : null;
  const whatsapp = (s.whatsapp || PADRAO.whatsapp).replace(/\D/g, "") || PADRAO.whatsapp;
  return json({
    whatsapp,
    instagram: s.instagram || PADRAO.instagram,
    aviso,
    heroFrase: s.hero_frase || PADRAO.hero_frase,
    historiaResumo: s.historia_resumo || PADRAO.historia_resumo
  }, 200, { "cache-control": "public, max-age=45" });
}
__name(onRequestGet12, "onRequestGet12");
__name2(onRequestGet12, "onRequestGet");
async function onRequest({ request, env: env2, next }) {
  const caminho = new URL(request.url).pathname;
  if (caminho.endsWith("/api/admin/login")) return next();
  if (!await sessaoValida(request, env2)) {
    return json({ erro: "N\xE3o autorizado" }, 401);
  }
  return next();
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
async function onRequestGet13({ params, env: env2, next }) {
  const nome = String(params.filename || "");
  if (!/^[a-zA-Z0-9._-]+$/.test(nome)) return new Response("Not found", { status: 404 });
  const objeto = await env2.MEDIA.get(`assets/${nome}`);
  if (!objeto) return next();
  const headers = new Headers();
  objeto.writeHttpMetadata(headers);
  headers.set("etag", objeto.httpEtag);
  headers.set("cache-control", objeto.httpMetadata?.cacheControl || "public, max-age=300");
  return new Response(objeto.body, { headers });
}
__name(onRequestGet13, "onRequestGet13");
__name2(onRequestGet13, "onRequestGet");
var routes = [
  {
    routePath: "/api/admin/configuracoes",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/admin/configuracoes",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/admin/datas",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/admin/datas",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/admin/fotos",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/admin/fotos",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/admin/historico",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete]
  },
  {
    routePath: "/api/admin/historico",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/admin/historico",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/admin/login",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete2]
  },
  {
    routePath: "/api/admin/login",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet5]
  },
  {
    routePath: "/api/admin/login",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  },
  {
    routePath: "/api/admin/periodos",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete3]
  },
  {
    routePath: "/api/admin/periodos",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet6]
  },
  {
    routePath: "/api/admin/periodos",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost6]
  },
  {
    routePath: "/api/admin/precos",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet7]
  },
  {
    routePath: "/api/admin/precos",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut]
  },
  {
    routePath: "/api/admin/reservas",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet8]
  },
  {
    routePath: "/api/admin/reservas",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost7]
  },
  {
    routePath: "/api/admin/reservas",
    mountPath: "/api/admin",
    method: "PUT",
    middlewares: [],
    modules: [onRequestPut2]
  },
  {
    routePath: "/api/admin/senha",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost8]
  },
  {
    routePath: "/api/admin/usuarios",
    mountPath: "/api/admin",
    method: "DELETE",
    middlewares: [],
    modules: [onRequestDelete4]
  },
  {
    routePath: "/api/admin/usuarios",
    mountPath: "/api/admin",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet9]
  },
  {
    routePath: "/api/admin/usuarios",
    mountPath: "/api/admin",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost9]
  },
  {
    routePath: "/api/disponibilidade",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet10]
  },
  {
    routePath: "/api/precos",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet11]
  },
  {
    routePath: "/api/site",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet12]
  },
  {
    routePath: "/api/admin",
    mountPath: "/api/admin",
    method: "",
    middlewares: [onRequest],
    modules: []
  },
  {
    routePath: "/assets/:filename",
    mountPath: "/assets",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet13]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count3 = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count3--;
          if (count3 === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count3++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count3)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env2, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context2 = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env: env2,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context2);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error3) {
      if (isFailOpen) {
        const response = await env2["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error3;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError(e);
    const body = JSON.stringify(error3);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env2, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// C:/Users/Lucas/AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// C:/Users/Lucas/AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env2, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env2);
  } catch (e) {
    const error3 = reduceError2(e);
    const body = JSON.stringify(error3);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-NjD5jR/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// C:/Users/Lucas/AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env2, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env2, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env2, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env2, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-NjD5jR/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env2, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env2, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env2, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env2, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env2, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env2, ctx) => {
      this.env = env2;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.15631514115948597.js.map
