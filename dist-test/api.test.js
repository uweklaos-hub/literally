// test/api.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

// node_modules/hono/dist/request/constants.js
var GET_MATCH_RESULT = /* @__PURE__ */ Symbol();

// node_modules/hono/dist/utils/buffer.js
var bufferToFormData = (arrayBuffer, contentType) => {
  return new Response(arrayBuffer, { headers: { "Content-Type": contentType.replace(/^[^;]+/, (mediaType) => mediaType.toLowerCase()) } }).formData();
};

// node_modules/hono/dist/utils/body.js
var MAX_NESTED_OBJECTS = 1e4;
var isRawRequest = (request) => "headers" in request;
var parseBody = async (request, options = /* @__PURE__ */ Object.create(null)) => {
  const { all = false, dot = false } = options;
  const mediaType = (isRawRequest(request) ? request.headers : request.raw.headers).get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (mediaType === "multipart/form-data" || mediaType === "application/x-www-form-urlencoded") return parseFormData(request, {
    all,
    dot
  });
  return {};
};
async function parseFormData(request, options) {
  if (!isRawRequest(request) && request.bodyCache.formData) return convertFormDataToBodyData(await request.bodyCache.formData, options);
  const headers = isRawRequest(request) ? request.headers : request.raw.headers;
  const arrayBuffer = await request.arrayBuffer();
  const formDataPromise = bufferToFormData(arrayBuffer, headers.get("Content-Type") || "");
  if (!isRawRequest(request)) request.bodyCache.formData = formDataPromise;
  const formData = await formDataPromise;
  if (formData) return convertFormDataToBodyData(formData, options);
  return {};
}
function convertFormDataToBodyData(formData, options) {
  const form = /* @__PURE__ */ Object.create(null);
  const nestingState = { count: 0 };
  formData.forEach((value, key) => {
    if (!(options.all || key.endsWith("[]"))) form[key] = value;
    else handleParsingAllValues(form, key, value);
  });
  if (options.dot) Object.entries(form).forEach(([key, value]) => {
    if (key.includes(".")) {
      handleParsingNestedValues(form, key, value, nestingState);
      delete form[key];
    }
  });
  return form;
}
var handleParsingAllValues = (form, key, value) => {
  if (form[key] !== void 0) {
    if (Array.isArray(form[key])) form[key].push(value);
    else form[key] = [form[key], value];
  } else if (!key.endsWith("[]")) form[key] = value;
  else form[key] = [value];
};
var handleParsingNestedValues = (form, key, value, state2) => {
  if (/(?:^|\.)__proto__\./.test(key)) return;
  let nestedForm = form;
  const keys = key.split(".", 34);
  if (keys.length > 33) throwNestingLimitExceeded();
  keys.forEach((key2, index) => {
    if (index === keys.length - 1) nestedForm[key2] = value;
    else {
      if (!nestedForm[key2] || typeof nestedForm[key2] !== "object" || Array.isArray(nestedForm[key2]) || nestedForm[key2] instanceof File) {
        if (state2.count++ >= MAX_NESTED_OBJECTS) throwNestingLimitExceeded();
        nestedForm[key2] = /* @__PURE__ */ Object.create(null);
      }
      nestedForm = nestedForm[key2];
    }
  });
};
var throwNestingLimitExceeded = () => {
  throw new Error("Nesting limit exceeded");
};

// node_modules/hono/dist/utils/url.js
var splitPath = (path) => {
  const paths = path.split("/");
  if (paths[0] === "") paths.shift();
  return paths;
};
var splitRoutingPath = (routePath) => {
  const { groups, path } = extractGroupsFromPath(routePath);
  const paths = splitPath(path);
  return replaceGroupMarks(paths, groups);
};
var extractGroupsFromPath = (path) => {
  const groups = [];
  path = path.replace(/\{[^}]+\}/g, (match2, index) => {
    const mark = `@${index}`;
    groups.push([mark, match2]);
    return mark;
  });
  return {
    groups,
    path
  };
};
var replaceGroupMarks = (paths, groups) => {
  for (let i = groups.length - 1; i >= 0; i--) {
    const [mark] = groups[i];
    for (let j = paths.length - 1; j >= 0; j--) if (paths[j].includes(mark)) {
      paths[j] = paths[j].replace(mark, groups[i][1]);
      break;
    }
  }
  return paths;
};
var patternCache = {};
var getPattern = (label, next) => {
  if (label === "*") return "*";
  const match2 = label.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
  if (match2) {
    const cacheKey = `${label}#${next}`;
    if (!patternCache[cacheKey]) {
      if (match2[2]) patternCache[cacheKey] = next && next[0] !== ":" && next[0] !== "*" ? [
        cacheKey,
        match2[1],
        new RegExp(`^${match2[2]}(?=/${next})`)
      ] : [
        label,
        match2[1],
        new RegExp(`^${match2[2]}$`)
      ];
      else patternCache[cacheKey] = [
        label,
        match2[1],
        true
      ];
    }
    return patternCache[cacheKey];
  }
  return null;
};
var tryDecode = (str, decoder) => {
  try {
    return decoder(str);
  } catch {
    return str.replace(/(?:%[0-9A-Fa-f]{2})+/g, (match2) => {
      try {
        return decoder(match2);
      } catch {
        return match2;
      }
    });
  }
};
var tryDecodeURI = (str) => tryDecode(str, decodeURI);
var getPath = (request) => {
  const url = request.url;
  const start = url.indexOf("/", url.indexOf(":") + 4);
  let i = start;
  for (; i < url.length; i++) {
    const charCode = url.charCodeAt(i);
    if (charCode === 37) {
      const queryIndex = url.indexOf("?", i);
      const hashIndex = url.indexOf("#", i);
      const end = queryIndex === -1 ? hashIndex === -1 ? void 0 : hashIndex : hashIndex === -1 ? queryIndex : Math.min(queryIndex, hashIndex);
      const path = url.slice(start, end);
      return tryDecodeURI(path.includes("%25") ? path.replace(/%25/g, "%2525") : path);
    } else if (charCode === 63 || charCode === 35) break;
  }
  return url.slice(start, i);
};
var getPathNoStrict = (request) => {
  const result = getPath(request);
  return result.length > 1 && result.at(-1) === "/" ? result.slice(0, -1) : result;
};
var stripPathPrefix = (rawPath, decodedPath, prefixLength) => {
  if (rawPath.at(-1) === "/" && decodedPath.at(-1) !== "/") rawPath = rawPath.slice(0, -1);
  let index = 0;
  for (let i = decodedPath.indexOf("/"); i !== -1 && i < prefixLength; i = decodedPath.indexOf("/", i + 1)) {
    index = rawPath.indexOf("/", index + 1);
    if (index === -1) return "/";
  }
  return rawPath.slice(index) || "/";
};
var mergePath = (base, sub, ...rest) => {
  if (rest.length) sub = mergePath(sub, ...rest);
  return `${base?.[0] === "/" ? "" : "/"}${base}${sub === "/" ? "" : `${base?.at(-1) === "/" ? "" : "/"}${sub?.[0] === "/" ? sub.slice(1) : sub}`}`;
};
var checkOptionalParameter = (path) => {
  if (path.charCodeAt(path.length - 1) !== 63 || !path.includes(":")) return null;
  const segments = path.split("/");
  const results = [];
  let basePath = "";
  segments.forEach((segment) => {
    if (segment !== "" && !/\:/.test(segment)) basePath += "/" + segment;
    else if (/\:/.test(segment)) {
      if (segment.charCodeAt(segment.length - 1) === 63) {
        if (results.length === 0 && basePath === "") results.push("/");
        else results.push(basePath);
        const optionalSegment = segment.slice(0, -1);
        basePath += "/" + optionalSegment;
        results.push(basePath);
      } else basePath += "/" + segment;
    }
  });
  return results.filter((v, i, a) => a.indexOf(v) === i);
};
var tryDecodeURIComponent = (str) => str.indexOf("%") !== -1 ? tryDecode(str, decodeURIComponent_) : str;
var _decodeURI = (value) => {
  if (value.indexOf("+") !== -1) value = value.replace(/\+/g, " ");
  return tryDecodeURIComponent(value);
};
var _getQueryParam = (url, key, multiple) => {
  const hashIndex = url.indexOf("#", 8);
  if (hashIndex !== -1) url = url.slice(0, hashIndex);
  let encoded;
  if (!multiple && key && !/[%+&=]/.test(key)) {
    const queryIndex = url.indexOf("?", 8);
    let keyIndex2 = queryIndex;
    if (keyIndex2 === -1) return;
    if (!url.startsWith(key, keyIndex2 + 1)) keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
    while (keyIndex2 !== -1) {
      const trailingKeyCode = url.charCodeAt(keyIndex2 + key.length + 1);
      if (trailingKeyCode === 61 || trailingKeyCode === 38 || isNaN(trailingKeyCode)) {
        if (keyIndex2 > queryIndex && /(?:^|&)[^=&]*[%+]/.test(url.slice(queryIndex + 1, keyIndex2))) break;
        if (trailingKeyCode === 61) {
          const valueIndex = keyIndex2 + key.length + 2;
          const endIndex = url.indexOf("&", valueIndex);
          return _decodeURI(url.slice(valueIndex, endIndex === -1 ? void 0 : endIndex));
        }
        return "";
      }
      keyIndex2 = url.indexOf(`&${key}`, keyIndex2 + 1);
    }
    encoded = /[%+]/.test(url);
    if (!encoded) return;
  }
  const results = /* @__PURE__ */ Object.create(null);
  encoded ??= /[%+]/.test(url);
  let keyIndex = url.indexOf("?", 8);
  while (keyIndex !== -1) {
    const nextKeyIndex = url.indexOf("&", keyIndex + 1);
    let valueIndex = url.indexOf("=", keyIndex);
    if (valueIndex > nextKeyIndex && nextKeyIndex !== -1) valueIndex = -1;
    let name = url.slice(keyIndex + 1, valueIndex === -1 ? nextKeyIndex === -1 ? void 0 : nextKeyIndex : valueIndex);
    if (encoded) name = _decodeURI(name);
    keyIndex = nextKeyIndex;
    if (name === "") continue;
    let value;
    if (valueIndex === -1) value = "";
    else {
      value = url.slice(valueIndex + 1, nextKeyIndex === -1 ? void 0 : nextKeyIndex);
      if (encoded) value = _decodeURI(value);
    }
    if (multiple) {
      if (!(results[name] && Array.isArray(results[name]))) results[name] = [];
      results[name].push(value);
    } else results[name] ??= value;
  }
  return key ? results[key] : results;
};
var getQueryParam = _getQueryParam;
var getQueryParams = (url, key) => {
  return _getQueryParam(url, key, true);
};
var decodeURIComponent_ = decodeURIComponent;

// node_modules/hono/dist/request.js
var HonoRequest = class {
  /**
  * `.raw` can get the raw Request object.
  *
  * @see {@link https://hono.dev/docs/api/request#raw}
  *
  * @example
  * ```ts
  * // For Cloudflare Workers
  * app.post('/', async (c) => {
  *   const metadata = c.req.raw.cf?.hostMetadata?
  *   ...
  * })
  * ```
  */
  raw;
  #validatedData;
  #matchResult;
  routeIndex = 0;
  /**
  * `.path` can get the pathname of the request.
  *
  * @see {@link https://hono.dev/docs/api/request#path}
  *
  * @example
  * ```ts
  * app.get('/about/me', (c) => {
  *   const pathname = c.req.path // `/about/me`
  * })
  * ```
  */
  path;
  bodyCache = {};
  constructor(request, path = "/", matchResult = [[]]) {
    this.raw = request;
    this.path = path;
    this.#matchResult = matchResult;
  }
  param(key) {
    return key ? this.#getDecodedParam(key) : this.#getAllDecodedParams();
  }
  #getDecodedParam(key) {
    const paramKey = this.#matchResult[0][this.routeIndex]?.[1][key];
    const param = this.#getParamValue(paramKey);
    return param && tryDecodeURIComponent(param);
  }
  #getAllDecodedParams() {
    const decoded = {};
    const keys = Object.keys(this.#matchResult[0][this.routeIndex]?.[1] ?? {});
    for (const key of keys) {
      const value = this.#getParamValue(this.#matchResult[0][this.routeIndex][1][key]);
      if (value !== void 0) decoded[key] = tryDecodeURIComponent(value);
    }
    return decoded;
  }
  #getParamValue(paramKey) {
    return this.#matchResult[1] ? this.#matchResult[1][paramKey] : paramKey;
  }
  query(key) {
    return getQueryParam(this.url, key);
  }
  queries(key) {
    return getQueryParams(this.url, key);
  }
  header(name) {
    if (name) return this.raw.headers.get(name) ?? void 0;
    const headerData = /* @__PURE__ */ Object.create(null);
    this.raw.headers.forEach((value, key) => {
      headerData[key] = value;
    });
    return headerData;
  }
  async parseBody(options) {
    return parseBody(this, options);
  }
  #cachedBody = (key) => {
    const { bodyCache, raw: raw2 } = this;
    const cachedBody = bodyCache[key];
    if (cachedBody) return cachedBody;
    for (const anyCachedKey in bodyCache) return bodyCache[anyCachedKey].then((body) => {
      if (anyCachedKey === "json") body = JSON.stringify(body);
      const contentType = anyCachedKey === "formData" ? void 0 : raw2.headers.get("content-type");
      return new Response(body, { headers: contentType ? { "Content-Type": contentType } : void 0 })[key]();
    });
    return bodyCache[key] = raw2[key]();
  };
  /**
  * `.json()` can parse Request body of type `application/json`
  *
  * @see {@link https://hono.dev/docs/api/request#json}
  *
  * @example
  * ```ts
  * app.post('/entry', async (c) => {
  *   const body = await c.req.json()
  * })
  * ```
  */
  json() {
    return this.#cachedBody("text").then((text) => JSON.parse(text));
  }
  /**
  * `.text()` can parse Request body of type `text/plain`
  *
  * @see {@link https://hono.dev/docs/api/request#text}
  *
  * @example
  * ```ts
  * app.post('/entry', async (c) => {
  *   const body = await c.req.text()
  * })
  * ```
  */
  text() {
    return this.#cachedBody("text");
  }
  /**
  * `.arrayBuffer()` parse Request body as an `ArrayBuffer`
  *
  * @see {@link https://hono.dev/docs/api/request#arraybuffer}
  *
  * @example
  * ```ts
  * app.post('/entry', async (c) => {
  *   const body = await c.req.arrayBuffer()
  * })
  * ```
  */
  arrayBuffer() {
    return this.#cachedBody("arrayBuffer");
  }
  /**
  * `.bytes()` parses the request body as a `Uint8Array`.
  *
  * @see {@link https://hono.dev/docs/api/request#bytes}
  *
  * @example
  * ```ts
  * app.post('/entry', async (c) => {
  *   const body = await c.req.bytes()
  * })
  * ```
  */
  bytes() {
    return this.#cachedBody("arrayBuffer").then((buffer) => new Uint8Array(buffer));
  }
  /**
  * Parses the request body as a `Blob`.
  * @example
  * ```ts
  * app.post('/entry', async (c) => {
  *   const body = await c.req.blob();
  * });
  * ```
  * @see https://hono.dev/docs/api/request#blob
  */
  blob() {
    return this.#cachedBody("blob");
  }
  /**
  * Parses the request body as `FormData`.
  * @example
  * ```ts
  * app.post('/entry', async (c) => {
  *   const body = await c.req.formData();
  * });
  * ```
  * @see https://hono.dev/docs/api/request#formdata
  */
  formData() {
    return this.#cachedBody("formData");
  }
  /**
  * Adds validated data to the request.
  *
  * @param target - The target of the validation.
  * @param data - The validated data to add.
  */
  addValidatedData(target, data) {
    (this.#validatedData ??= {})[target] = data;
  }
  valid(target) {
    return this.#validatedData?.[target];
  }
  /**
  * `.url` can get the request url strings.
  *
  * @see {@link https://hono.dev/docs/api/request#url}
  *
  * @example
  * ```ts
  * app.get('/about/me', (c) => {
  *   const url = c.req.url // `http://localhost:8787/about/me`
  *   ...
  * })
  * ```
  */
  get url() {
    return this.raw.url;
  }
  /**
  * `.method` can get the method name of the request.
  *
  * @see {@link https://hono.dev/docs/api/request#method}
  *
  * @example
  * ```ts
  * app.get('/about/me', (c) => {
  *   const method = c.req.method // `GET`
  * })
  * ```
  */
  get method() {
    return this.raw.method;
  }
  get [GET_MATCH_RESULT]() {
    return this.#matchResult;
  }
  /**
  * `.matchedRoutes` can return a matched route in the handler
  *
  * @deprecated
  *
  * Use matchedRoutes helper defined in "hono/route" instead.
  *
  * @see {@link https://hono.dev/docs/api/request#matchedroutes}
  *
  * @example
  * ```ts
  * app.use('*', async function logger(c, next) {
  *   await next()
  *   c.req.matchedRoutes.forEach(({ handler, method, path }, i) => {
  *     const name = handler.name || (handler.length < 2 ? '[handler]' : '[middleware]')
  *     console.log(
  *       method,
  *       ' ',
  *       path,
  *       ' '.repeat(Math.max(10 - path.length, 0)),
  *       name,
  *       i === c.req.routeIndex ? '<- respond from here' : ''
  *     )
  *   })
  * })
  * ```
  */
  get matchedRoutes() {
    return this.#matchResult[0].map(([[, route]]) => route);
  }
  /**
  * `.routePath` can retrieve the path registered within the handler
  *
  * @deprecated
  *
  * Use routePath helper defined in "hono/route" instead.
  *
  * @see {@link https://hono.dev/docs/api/request#routepath}
  *
  * @example
  * ```ts
  * app.get('/posts/:id', (c) => {
  *   return c.json({ path: c.req.routePath })
  * })
  * ```
  */
  get routePath() {
    return this.#matchResult[0].map(([[, route]]) => route)[this.routeIndex].path;
  }
};

// node_modules/hono/dist/utils/html.js
var HtmlEscapedCallbackPhase = {
  Stringify: 1,
  BeforeStream: 2,
  Stream: 3
};
var raw = (value, callbacks) => {
  const escapedString = new String(value);
  escapedString.isEscaped = true;
  escapedString.callbacks = callbacks;
  return escapedString;
};
var resolveCallback = async (str, phase, preserveCallbacks, context2, buffer) => {
  if (typeof str === "object" && !(str instanceof String)) {
    if (!(str instanceof Promise)) str = str.toString();
    if (str instanceof Promise) str = await str;
  }
  const callbacks = str.callbacks;
  if (!callbacks?.length) return Promise.resolve(str);
  if (buffer) buffer[0] += str;
  else buffer = [str];
  const resStr = Promise.all(callbacks.map((c) => c({
    phase,
    buffer,
    context: context2
  }))).then((res) => Promise.all(res.filter(Boolean).map((str2) => resolveCallback(str2, phase, false, context2, buffer))).then(() => buffer[0]));
  if (preserveCallbacks) return raw(await resStr, callbacks);
  else return resStr;
};

// node_modules/hono/dist/context.js
var TEXT_PLAIN = "text/plain; charset=UTF-8";
var setDefaultContentType = (contentType, headers) => {
  return {
    "Content-Type": contentType,
    ...headers
  };
};
var createResponseInstance = (body, init) => new Response(body, init);
var Context = class {
  #rawRequest;
  #req;
  /**
  * `.env` can get bindings (environment variables, secrets, KV namespaces, D1 database, R2 bucket etc.) in Cloudflare Workers.
  *
  * @see {@link https://hono.dev/docs/api/context#env}
  *
  * @example
  * ```ts
  * // Environment object for Cloudflare Workers
  * app.get('*', async c => {
  *   const counter = c.env.COUNTER
  * })
  * ```
  */
  env = {};
  #var;
  finalized = false;
  /**
  * `.error` can get the error object from the middleware if the Handler throws an error.
  *
  * @see {@link https://hono.dev/docs/api/context#error}
  *
  * @example
  * ```ts
  * app.use('*', async (c, next) => {
  *   await next()
  *   if (c.error) {
  *     // do something...
  *   }
  * })
  * ```
  */
  error;
  #status;
  #executionCtx;
  #res;
  #layout;
  #renderer;
  #notFoundHandler;
  #preparedHeaders;
  #matchResult;
  #path;
  /**
  * Creates an instance of the Context class.
  *
  * @param req - The Request object.
  * @param options - Optional configuration options for the context.
  */
  constructor(req, options) {
    this.#rawRequest = req;
    if (options) {
      this.#executionCtx = options.executionCtx;
      this.env = options.env;
      this.#notFoundHandler = options.notFoundHandler;
      this.#path = options.path;
      this.#matchResult = options.matchResult;
    }
  }
  /**
  * `.req` is the instance of {@link HonoRequest}.
  */
  get req() {
    this.#req ??= new HonoRequest(this.#rawRequest, this.#path, this.#matchResult);
    return this.#req;
  }
  /**
  * @see {@link https://hono.dev/docs/api/context#event}
  * The FetchEvent associated with the current request.
  *
  * @throws Will throw an error if the context does not have a FetchEvent.
  */
  get event() {
    if (this.#executionCtx && "respondWith" in this.#executionCtx) return this.#executionCtx;
    else throw Error("This context has no FetchEvent");
  }
  /**
  * @see {@link https://hono.dev/docs/api/context#executionctx}
  * The ExecutionContext associated with the current request.
  *
  * @throws Will throw an error if the context does not have an ExecutionContext.
  */
  get executionCtx() {
    if (this.#executionCtx) return this.#executionCtx;
    else throw Error("This context has no ExecutionContext");
  }
  /**
  * @see {@link https://hono.dev/docs/api/context#res}
  * The Response object for the current request.
  */
  get res() {
    return this.#res ||= createResponseInstance(null, { headers: this.#preparedHeaders ??= new Headers() });
  }
  /**
  * Sets the Response object for the current request.
  *
  * @param _res - The Response object to set.
  */
  set res(_res) {
    if (this.#res && _res) {
      _res = createResponseInstance(_res.body, _res);
      for (const [k, v] of this.#res.headers.entries()) {
        if (k === "content-type") continue;
        if (k === "set-cookie") {
          const cookies = this.#res.headers.getSetCookie();
          _res.headers.delete("set-cookie");
          for (const cookie of cookies) _res.headers.append("set-cookie", cookie);
        } else _res.headers.set(k, v);
      }
    }
    this.#res = _res;
    this.finalized = true;
  }
  /**
  * `.render()` can create a response within a layout.
  *
  * @see {@link https://hono.dev/docs/api/context#render-setrenderer}
  *
  * @example
  * ```ts
  * app.get('/', (c) => {
  *   return c.render('Hello!')
  * })
  * ```
  */
  render = (...args) => {
    this.#renderer ??= (content) => this.html(content);
    return this.#renderer(...args);
  };
  /**
  * Sets the layout for the response.
  *
  * @param layout - The layout to set.
  * @returns The layout function.
  */
  setLayout = (layout) => this.#layout = layout;
  /**
  * Gets the current layout for the response.
  *
  * @returns The current layout function.
  */
  getLayout = () => this.#layout;
  /**
  * `.setRenderer()` can set the layout in the custom middleware.
  *
  * @see {@link https://hono.dev/docs/api/context#render-setrenderer}
  *
  * @example
  * ```tsx
  * app.use('*', async (c, next) => {
  *   c.setRenderer((content) => {
  *     return c.html(
  *       <html>
  *         <body>
  *           <p>{content}</p>
  *         </body>
  *       </html>
  *     )
  *   })
  *   await next()
  * })
  * ```
  */
  setRenderer = (renderer) => {
    this.#renderer = renderer;
  };
  /**
  * `.header()` can set headers.
  *
  * @see {@link https://hono.dev/docs/api/context#header}
  *
  * @example
  * ```ts
  * app.get('/welcome', (c) => {
  *   // Set headers
  *   c.header('X-Message', 'Hello!')
  *   c.header('Content-Type', 'text/plain')
  *
  *   // Append multiple headers using the append option (e.g. Vary)
  *   c.header('Vary', 'Accept-Encoding', { append: true })
  *   c.header('Vary', 'User-Agent', { append: true })
  *
  *   return c.body('Thank you for coming')
  * })
  * ```
  */
  header = (name, value, options) => {
    if (this.finalized && !this.#res.bodyUsed) this.#res = createResponseInstance(this.#res.body, this.#res);
    const headers = this.#res ? this.#res.headers : this.#preparedHeaders ??= new Headers();
    if (value === void 0) headers.delete(name);
    else if (options?.append) headers.append(name, value);
    else headers.set(name, value);
  };
  status = (status) => {
    this.#status = status;
  };
  /**
  * `.set()` can set the value specified by the key.
  *
  * @see {@link https://hono.dev/docs/api/context#set-get}
  *
  * @example
  * ```ts
  * app.use('*', async (c, next) => {
  *   c.set('message', 'Hono is hot!!')
  *   await next()
  * })
  * ```
  */
  set = (key, value) => {
    this.#var ??= /* @__PURE__ */ new Map();
    this.#var.set(key, value);
  };
  /**
  * `.get()` can use the value specified by the key.
  *
  * @see {@link https://hono.dev/docs/api/context#set-get}
  *
  * @example
  * ```ts
  * app.get('/', (c) => {
  *   const message = c.get('message')
  *   return c.text(`The message is "${message}"`)
  * })
  * ```
  */
  get = (key) => {
    return this.#var ? this.#var.get(key) : void 0;
  };
  /**
  * `.var` can access the value of a variable.
  *
  * @see {@link https://hono.dev/docs/api/context#var}
  *
  * @example
  * ```ts
  * const result = c.var.client.oneMethod()
  * ```
  */
  get var() {
    if (!this.#var) return {};
    return Object.fromEntries(this.#var);
  }
  #newResponse(data, arg, headers) {
    let responseHeaders = this.#res ? new Headers(this.#res.headers) : this.#preparedHeaders;
    if (typeof arg === "object" && arg.headers) {
      responseHeaders ??= new Headers();
      for (const [key, value] of new Headers(arg.headers)) if (key === "set-cookie") responseHeaders.append(key, value);
      else responseHeaders.set(key, value);
    }
    if (headers) {
      if (!responseHeaders) {
        let count = 0;
        for (const k in headers) if (++count > 1 || typeof headers[k] !== "string") {
          responseHeaders = new Headers();
          break;
        }
      }
      if (responseHeaders) for (const k in headers) {
        const v = headers[k];
        if (typeof v === "string") responseHeaders.set(k, v);
        else {
          responseHeaders.delete(k);
          for (const v2 of v) responseHeaders.append(k, v2);
        }
      }
    }
    const status = typeof arg === "number" ? arg : arg?.status ?? this.#status;
    return createResponseInstance(data, {
      status,
      headers: responseHeaders ?? headers
    });
  }
  newResponse = (...args) => this.#newResponse(...args);
  /**
  * `.body()` can return the HTTP response.
  * You can set headers with `.header()` and set HTTP status code with `.status`.
  * This can also be set in `.text()`, `.json()` and so on.
  *
  * @see {@link https://hono.dev/docs/api/context#body}
  *
  * @example
  * ```ts
  * app.get('/welcome', (c) => {
  *   // Set headers
  *   c.header('X-Message', 'Hello!')
  *   c.header('Content-Type', 'text/plain')
  *   // Set HTTP status code
  *   c.status(201)
  *
  *   // Return the response body
  *   return c.body('Thank you for coming')
  * })
  * ```
  */
  body = (data, arg, headers) => this.#newResponse(data, arg, headers);
  /**
  * `.text()` can render text as `Content-Type:text/plain`.
  *
  * @see {@link https://hono.dev/docs/api/context#text}
  *
  * @example
  * ```ts
  * app.get('/say', (c) => {
  *   return c.text('Hello!')
  * })
  * ```
  */
  text = (text, arg, headers) => {
    return !this.#preparedHeaders && !this.#status && !arg && !headers && !this.finalized ? new Response(text) : this.#newResponse(text, arg, setDefaultContentType(TEXT_PLAIN, headers));
  };
  /**
  * `.json()` can render JSON as `Content-Type:application/json`.
  *
  * @see {@link https://hono.dev/docs/api/context#json}
  *
  * @example
  * ```ts
  * app.get('/api', (c) => {
  *   return c.json({ message: 'Hello!' })
  * })
  * ```
  */
  json = (object, arg, headers) => {
    return this.#newResponse(JSON.stringify(object), arg, setDefaultContentType("application/json", headers));
  };
  html = (html, arg, headers) => {
    const res = (html2) => this.#newResponse(html2, arg, setDefaultContentType("text/html; charset=UTF-8", headers));
    return typeof html === "object" ? resolveCallback(html, HtmlEscapedCallbackPhase.Stringify, false, {}).then(res) : res(html);
  };
  /**
  * `.redirect()` can Redirect, default status code is 302.
  *
  * @see {@link https://hono.dev/docs/api/context#redirect}
  *
  * @example
  * ```ts
  * app.get('/redirect', (c) => {
  *   return c.redirect('/')
  * })
  * app.get('/redirect-permanently', (c) => {
  *   return c.redirect('/', 301)
  * })
  * ```
  */
  redirect = (location, status) => {
    const locationString = String(location);
    this.header("Location", !/[^\x00-\xFF]/.test(locationString) ? locationString : encodeURI(locationString));
    return this.newResponse(null, status ?? 302);
  };
  /**
  * `.notFound()` can return the Not Found Response.
  *
  * @see {@link https://hono.dev/docs/api/context#notfound}
  *
  * @example
  * ```ts
  * app.get('/notfound', (c) => {
  *   return c.notFound()
  * })
  * ```
  */
  notFound = () => {
    this.#notFoundHandler ??= () => createResponseInstance();
    return this.#notFoundHandler(this);
  };
};

// node_modules/hono/dist/compose.js
var compose = (middleware, onError, onNotFound) => {
  return (context2, next) => {
    let index = -1;
    return dispatch(0);
    async function dispatch(i) {
      if (i <= index) throw new Error("next() called multiple times");
      index = i;
      let res;
      let isError = false;
      let handler;
      if (middleware[i]) {
        handler = middleware[i][0][0];
        context2.req.routeIndex = i;
      } else handler = i === middleware.length && next || void 0;
      if (handler) try {
        res = await handler(context2, () => dispatch(i + 1));
      } catch (err) {
        if (err instanceof Error && onError) {
          context2.error = err;
          res = await onError(err, context2);
          isError = true;
        } else throw err;
      }
      else if (context2.finalized === false && onNotFound) res = await onNotFound(context2);
      if (res && (context2.finalized === false || isError)) context2.res = res;
      return context2;
    }
  };
};

// node_modules/hono/dist/router.js
var METHODS = [
  "get",
  "post",
  "put",
  "delete",
  "options",
  "patch",
  "query"
];
var MESSAGE_MATCHER_IS_ALREADY_BUILT = "Can not add a route since the matcher is already built.";
var UnsupportedPathError = class extends Error {
};

// node_modules/hono/dist/utils/constants.js
var COMPOSED_HANDLER = "__COMPOSED_HANDLER";

// node_modules/hono/dist/utils/mount.js
var getPathPrefixLength = (c, pathPrefix, routePath) => {
  if (!/[:*]/.test(pathPrefix)) return pathPrefix.length;
  const path = c.req.path;
  const matchResult = c.req[GET_MATCH_RESULT];
  const paramNames = /* @__PURE__ */ new Set();
  let length = 0;
  for (const part of splitRoutingPath(pathPrefix)) {
    const pattern = getPattern(part);
    if (pattern && pattern !== "*") {
      const name = pattern[1];
      if (paramNames.has(name)) throw new Error(`mount(): Duplicate path parameter "${name}" in "${routePath}".`);
      paramNames.add(name);
    }
    if (pattern && pattern !== "*" && pattern[2] !== true) {
      const value = matchResult.length === 2 ? matchResult[1][matchResult[0][c.req.routeIndex][1][pattern[1]]] : matchResult[0][c.req.routeIndex][1][pattern[1]];
      length += value.length + 1;
    } else if (pattern || part.endsWith("*")) {
      const end = path.indexOf("/", length + 1);
      length = end === -1 ? path.length : end;
    } else length += part.length + 1;
  }
  return length;
};
var createMountedRequest = (c, pathPrefix, routePath) => {
  if (/[^/]\*$/.test(routePath)) throw new Error(`mount(): Wildcard must follow "/" in "${routePath}".`);
  const url = new URL(c.req.raw.url);
  url.pathname = stripPathPrefix(url.pathname, c.req.path, getPathPrefixLength(c, pathPrefix, routePath));
  return new Request(url, c.req.raw);
};

// node_modules/hono/dist/hono-base.js
var notFoundHandler = (c) => {
  return c.text("404 Not Found", 404);
};
var errorHandler = (err, c) => {
  if ("getResponse" in err) {
    const res = err.getResponse();
    return c.newResponse(res.body, res);
  }
  console.error(err);
  return c.text("Internal Server Error", 500);
};
var Hono = class Hono2 {
  get;
  post;
  put;
  delete;
  options;
  patch;
  query;
  all;
  on;
  use;
  router;
  getPath;
  _basePath = "/";
  #path = "/";
  routes = [];
  constructor(options = {}) {
    [...METHODS, "all"].forEach((method) => {
      this[method] = (args1, ...args) => {
        const methodName = method.toUpperCase();
        if (typeof args1 === "string") this.#path = args1;
        else this.#addRoute(methodName, this.#path, args1);
        args.forEach((handler) => {
          this.#addRoute(methodName, this.#path, handler);
        });
        return this;
      };
    });
    this.on = (method, path, ...handlers) => {
      for (const p of [path].flat()) {
        this.#path = p;
        for (const m of [method].flat()) {
          const methodName = m.toUpperCase();
          for (const handler of handlers) this.#addRoute(methodName, this.#path, handler);
        }
      }
      return this;
    };
    this.use = (arg1, ...handlers) => {
      if (typeof arg1 === "string") this.#path = arg1;
      else {
        this.#path = "*";
        handlers.unshift(arg1);
      }
      handlers.forEach((handler) => {
        this.#addRoute("ALL", this.#path, handler);
      });
      return this;
    };
    const { strict, ...optionsWithoutStrict } = options;
    Object.assign(this, optionsWithoutStrict);
    this.getPath = strict ?? true ? options.getPath ?? getPath : getPathNoStrict;
  }
  #clone() {
    const clone = new Hono2({
      router: this.router,
      getPath: this.getPath
    });
    clone.errorHandler = this.errorHandler;
    clone.#notFoundHandler = this.#notFoundHandler;
    clone.routes = this.routes;
    return clone;
  }
  #notFoundHandler = notFoundHandler;
  errorHandler = errorHandler;
  /**
  * `.route()` allows grouping other Hono instance in routes.
  *
  * @see {@link https://hono.dev/docs/api/routing#grouping}
  *
  * @param {string} path - base Path
  * @param {Hono} app - other Hono instance
  * @returns {Hono} routed Hono instance
  *
  * @example
  * ```ts
  * const app = new Hono()
  * const app2 = new Hono()
  *
  * app2.get("/user", (c) => c.text("user"))
  * app.route("/api", app2) // GET /api/user
  * ```
  */
  route(path, app2) {
    const subApp = this.basePath(path);
    app2.routes.map((r) => {
      let handler;
      if (app2.errorHandler === errorHandler) handler = r.handler;
      else {
        handler = async (c, next) => (await compose([], app2.errorHandler)(c, () => r.handler(c, next))).res;
        handler[COMPOSED_HANDLER] = r.handler;
      }
      subApp.#addRoute(r.method, r.path, handler, r.basePath);
    });
    return this;
  }
  /**
  * `.basePath()` allows base paths to be specified.
  *
  * @see {@link https://hono.dev/docs/api/routing#base-path}
  *
  * @param {string} path - base Path
  * @returns {Hono} changed Hono instance
  *
  * @example
  * ```ts
  * const api = new Hono().basePath('/api')
  * ```
  */
  basePath(path) {
    const subApp = this.#clone();
    subApp._basePath = mergePath(this._basePath, path);
    return subApp;
  }
  /**
  * `.onError()` handles an error and returns a customized Response.
  *
  * @see {@link https://hono.dev/docs/api/hono#error-handling}
  *
  * @param {ErrorHandler} handler - request Handler for error
  * @returns {Hono} changed Hono instance
  *
  * @example
  * ```ts
  * app.onError((err, c) => {
  *   console.error(`${err}`)
  *   return c.text('Custom Error Message', 500)
  * })
  * ```
  */
  onError = (handler) => {
    this.errorHandler = handler;
    return this;
  };
  /**
  * `.notFound()` allows you to customize a Not Found Response.
  *
  * @see {@link https://hono.dev/docs/api/hono#not-found}
  *
  * @param {NotFoundHandler} handler - request handler for not-found
  * @returns {Hono} changed Hono instance
  *
  * @example
  * ```ts
  * app.notFound((c) => {
  *   return c.text('Custom 404 Message', 404)
  * })
  * ```
  */
  notFound = (handler) => {
    this.#notFoundHandler = handler;
    return this;
  };
  /**
  * `.mount()` allows you to mount applications built with other frameworks into your Hono application.
  *
  * @deprecated Use `mount()` from `hono/mount` instead. `.mount()` will be removed in v5.
  *
  * @see {@link https://hono.dev/docs/api/hono#mount}
  *
  * @param {string} path - base Path
  * @param {Function} applicationHandler - other Request Handler
  * @param {MountOptions} [options] - options of `.mount()`
  * @returns {Hono} mounted Hono instance
  *
  * @example
  * ```ts
  * import { Router as IttyRouter } from 'itty-router'
  * import { Hono } from 'hono'
  * // Create itty-router application
  * const ittyRouter = IttyRouter()
  * // GET /itty-router/hello
  * ittyRouter.get('/hello', () => new Response('Hello from itty-router'))
  *
  * const app = new Hono()
  * app.mount('/itty-router', ittyRouter.handle)
  * ```
  *
  * @example
  * ```ts
  * const app = new Hono()
  * // Send the request to another application without modification.
  * app.mount('/app', anotherApp, {
  *   replaceRequest: (req) => req,
  * })
  * ```
  */
  mount(path, applicationHandler, options) {
    let replaceRequest;
    let optionHandler;
    if (options) {
      if (typeof options === "function") optionHandler = options;
      else {
        optionHandler = options.optionHandler;
        if (options.replaceRequest === false) replaceRequest = (request) => request;
        else replaceRequest = options.replaceRequest;
      }
    }
    const getOptions = optionHandler ? (c) => {
      const options2 = optionHandler(c);
      return Array.isArray(options2) ? options2 : [options2];
    } : (c) => {
      let executionContext = void 0;
      try {
        executionContext = c.executionCtx;
      } catch {
      }
      return [c.env, executionContext];
    };
    const mergedPath = mergePath(this._basePath, path);
    const defaultReplaceRequest = (c) => createMountedRequest(c, mergedPath.replace(/\/$/, ""), mergePath(mergedPath, "*"));
    const handler = async (c, next) => {
      const res = await applicationHandler(replaceRequest ? replaceRequest(c.req.raw) : defaultReplaceRequest(c), ...getOptions(c));
      if (res) return res;
      await next();
    };
    this.#addRoute("ALL", mergePath(path, "*"), handler);
    return this;
  }
  #addRoute(method, path, handler, baseRoutePath) {
    path = mergePath(this._basePath, path);
    const r = {
      basePath: baseRoutePath !== void 0 ? mergePath(this._basePath, baseRoutePath) : this._basePath,
      path,
      method,
      handler
    };
    this.router.add(method, path, [handler, r]);
    this.routes.push(r);
  }
  #handleError(err, c) {
    if (err instanceof Error) return this.errorHandler(err, c);
    throw err;
  }
  #dispatch(request, executionCtx, env, method) {
    if (method === "HEAD") return (async () => new Response(null, await this.#dispatch(request, executionCtx, env, "GET")))();
    const path = this.getPath(request, { env });
    const matchResult = this.router.match(method, path);
    const c = new Context(request, {
      path,
      matchResult,
      env,
      executionCtx,
      notFoundHandler: this.#notFoundHandler
    });
    if (matchResult[0].length === 1) {
      let res;
      try {
        res = matchResult[0][0][0][0](c, async () => {
          c.res = await this.#notFoundHandler(c);
        });
      } catch (err) {
        return this.#handleError(err, c);
      }
      return res instanceof Promise ? res.then((resolved) => resolved || (c.finalized ? c.res : this.#notFoundHandler(c))).catch((err) => this.#handleError(err, c)) : res ?? this.#notFoundHandler(c);
    }
    const composed = compose(matchResult[0], this.errorHandler, this.#notFoundHandler);
    return (async () => {
      try {
        const context2 = await composed(c);
        if (!context2.finalized) throw new Error("Context is not finalized. Did you forget to return a Response object or `await next()`?");
        return context2.res;
      } catch (err) {
        return this.#handleError(err, c);
      }
    })();
  }
  /**
  * `.fetch()` will be entry point of your app.
  *
  * @see {@link https://hono.dev/docs/api/hono#fetch}
  *
  * @param {Request} request - request Object of request
  * @param {Env} env - env Object
  * @param {ExecutionContext} executionCtx - context of execution
  * @returns {Response | Promise<Response>} response of request
  *
  */
  fetch = (request, ...rest) => {
    return this.#dispatch(request, rest[1], rest[0], request.method);
  };
  /**
  * `.request()` is a useful method for testing.
  * You can pass a URL or pathname to send a GET request.
  * app will return a Response object.
  * ```ts
  * test('GET /hello is ok', async () => {
  *   const res = await app.request('/hello')
  *   expect(res.status).toBe(200)
  * })
  * ```
  * @see https://hono.dev/docs/api/hono#request
  */
  request = (input, requestInit, Env, executionCtx) => {
    if (input instanceof Request) return this.fetch(requestInit ? new Request(input, requestInit) : input, Env, executionCtx);
    input = input.toString();
    return this.fetch(new Request(/^https?:\/\//.test(input) ? input : `http://localhost${mergePath("/", input)}`, requestInit), Env, executionCtx);
  };
  /**
  * `.fire()` automatically adds a global fetch event listener.
  * This can be useful for environments that adhere to the Service Worker API, such as non-ES module Cloudflare Workers.
  * @deprecated
  * Use `fire` from `hono/service-worker` instead.
  * ```ts
  * import { Hono } from 'hono'
  * import { fire } from 'hono/service-worker'
  *
  * const app = new Hono()
  * // ...
  * fire(app)
  * ```
  * @see https://hono.dev/docs/api/hono#fire
  * @see https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
  * @see https://developers.cloudflare.com/workers/reference/migrate-to-module-workers/
  */
  fire = () => {
    addEventListener("fetch", (event) => {
      event.respondWith(this.#dispatch(event.request, event, void 0, event.request.method));
    });
  };
};

// node_modules/hono/dist/router/utils.js
var createNullObject = () => /* @__PURE__ */ Object.create(null);

// node_modules/hono/dist/router/reg-exp-router/matcher.js
var emptyParam = [];
function match(method, path) {
  const matchers = this.buildAllMatchers();
  const match2 = ((method2, path2) => {
    const matcher = matchers[method2] || matchers["ALL"];
    const staticMatch = matcher[2][path2];
    if (staticMatch) return staticMatch;
    const match3 = path2.match(matcher[0]);
    if (!match3) return [[], emptyParam];
    const index = match3.indexOf("", 1);
    return [matcher[1][index], match3];
  });
  this.match = match2;
  return match2(method, path);
}

// node_modules/hono/dist/router/reg-exp-router/node.js
var LABEL_REG_EXP_STR = "[^/]+";
var ONLY_WILDCARD_REG_EXP_STR = "[^]*";
var TAIL_WILDCARD_REG_EXP_STR = "(?:|/[^]*)";
var PATH_ERROR = /* @__PURE__ */ Symbol();
var regExpMetaChars = /* @__PURE__ */ new Set(".\\+*[^]$()");
function compareKey(a, b) {
  if (a.length === 1) return b.length === 1 ? a < b ? -1 : 1 : -1;
  if (b.length === 1) return 1;
  if (a === "[^]*" || a === "(?:|/[^]*)") return b === "[^]*" ? -1 : 1;
  else if (b === "[^]*" || b === "(?:|/[^]*)") return -1;
  if (a === "[^/]+") return 1;
  else if (b === "[^/]+") return -1;
  return a.length === b.length ? a < b ? -1 : 1 : b.length - a.length;
}
var Node = class Node2 {
  #index;
  #varIndex;
  #children = createNullObject();
  insert(tokens, index, paramMap, context2, keys) {
    let node = this;
    for (let i = 0, len = tokens.length; i < len; i++) {
      const token = tokens[i];
      const pattern = token.length === 1 ? token === "*" ? i === len - 1 ? [
        "",
        "",
        ONLY_WILDCARD_REG_EXP_STR
      ] : [
        "",
        "",
        LABEL_REG_EXP_STR
      ] : null : token === "/*" ? [
        "",
        "",
        TAIL_WILDCARD_REG_EXP_STR
      ] : token.match(/^\:([^\{\}]+)(?:\{(.+)\})?$/);
      let nextNode;
      if (pattern) {
        const name = pattern[1];
        let regexpStr = pattern[2] || "[^/]+";
        if (name && pattern[2]) {
          if (new RegExp(regexpStr).test("")) throw PATH_ERROR;
          regexpStr = regexpStr.replace(/^\((?!\?:)(?=[^)]+\)$)/, "(?:");
          if (/\((?!\?:)/.test(regexpStr)) throw PATH_ERROR;
          if (regexpStr.length === 1 && regExpMetaChars.has(regexpStr)) throw PATH_ERROR;
        }
        keys.push(regexpStr);
        nextNode = node.#children[regexpStr];
        if (!nextNode) {
          if (regexpStr !== "[^]*" && regexpStr !== "(?:|/[^]*)") {
            for (const k in node.#children) if ((regexpStr.length > 1 || k.length > 1) && k !== "[^]*" && k !== "(?:|/[^]*)") throw PATH_ERROR;
          }
          nextNode = node.#children[regexpStr] = new Node2();
        }
        if (name !== "") {
          nextNode.#varIndex ??= context2.varIndex++;
          paramMap.push([name, nextNode.#varIndex]);
        }
      } else {
        keys.push(token);
        nextNode = node.#children[token];
        if (!nextNode) {
          for (const k in node.#children) if (k.length > 1 && k !== "[^]*" && k !== "(?:|/[^]*)") throw PATH_ERROR;
          nextNode = node.#children[token] = new Node2();
        }
      }
      node = nextNode;
    }
    if (node.#index !== void 0) throw PATH_ERROR;
    node.#index = index;
  }
  buildRegExpStr() {
    const strList = Object.keys(this.#children).sort(compareKey).map((k) => {
      const c = this.#children[k];
      const childStr = c.buildRegExpStr();
      return childStr === "" ? "" : (typeof c.#varIndex === "number" ? `(${k})@${c.#varIndex}` : regExpMetaChars.has(k) ? `\\${k}` : k) + childStr;
    }).filter(Boolean);
    if (typeof this.#index === "number" && this.#index !== -1) strList.unshift(`#${this.#index}`);
    if (strList.length === 0) return "";
    if (strList.length === 1) return strList[0];
    return "(?:" + strList.join("|") + ")";
  }
};

// node_modules/hono/dist/router/reg-exp-router/trie.js
var Trie = class {
  #context = { varIndex: 0 };
  #root = new Node();
  #index = 0;
  paths = createNullObject();
  insert(path, isStatic) {
    const keys = [];
    if (isStatic) {
      this.#root.insert(path.split(""), -1, [], this.#context, keys);
      this.paths[path] = [
        -1,
        [],
        keys
      ];
      return;
    }
    const paramAssoc = [];
    const groups = [];
    let markedPath = path;
    for (let i = 0; ; ) {
      let replaced = false;
      markedPath = markedPath.replace(/\{(?:\{[\d,]+\}|[^}])+\}/g, (m) => {
        const mark = `@\\${i}`;
        groups[i] = [mark, m];
        i++;
        replaced = true;
        return mark;
      });
      if (!replaced) break;
    }
    const tokens = markedPath.match(/(?::[^\/]+)|(?:\/\*$)|./gs) || [];
    for (let i = groups.length - 1; i >= 0; i--) {
      const [mark] = groups[i];
      for (let j = tokens.length - 1; j >= 0; j--) if (tokens[j].indexOf(mark) !== -1) {
        tokens[j] = tokens[j].replace(mark, groups[i][1]);
        break;
      }
    }
    this.#root.insert(tokens, this.#index, paramAssoc, this.#context, keys);
    this.paths[path] = [
      this.#index++,
      paramAssoc,
      keys
    ];
  }
  buildRegExp() {
    let regexp = this.#root.buildRegExpStr();
    if (regexp === "") return [
      /^$/,
      [],
      []
    ];
    let captureIndex = 0;
    const indexReplacementMap = [];
    const paramReplacementMap = [];
    regexp = regexp.replace(/#(\d+)|@(\d+)|\.\*\$/g, (_, handlerIndex, paramIndex) => {
      if (handlerIndex !== void 0) {
        indexReplacementMap[++captureIndex] = Number(handlerIndex);
        return "$()";
      }
      if (paramIndex !== void 0) {
        paramReplacementMap[Number(paramIndex)] = ++captureIndex;
        return "";
      }
      return "";
    });
    return [
      new RegExp(`^${regexp}`),
      indexReplacementMap,
      paramReplacementMap
    ];
  }
};

// node_modules/hono/dist/router/reg-exp-router/router.js
function endsWithWildcard(keys) {
  const tail = keys[keys.length - 1];
  return tail === "[^]*" || tail === "(?:|/[^]*)";
}
function covers(wildcard, target) {
  const last = wildcard.length - 1;
  for (let i = 0; i < last; i++) if (wildcard[i] !== target[i]) return false;
  return wildcard[last] === "[^]*" || target.length === last || target[last] === "/";
}
var RegExpRouter = class {
  name = "RegExpRouter";
  #handlers;
  #tries;
  constructor() {
    this.#handlers = { ["ALL"]: [] };
    this.#tries = { ["ALL"]: new Trie() };
  }
  #insertPath(method, path) {
    try {
      this.#tries[method].insert(path, !/\*|\/:/.test(path));
    } catch (e) {
      throw e === PATH_ERROR ? new UnsupportedPathError(path) : e;
    }
  }
  add(method, path, handler) {
    const handlers = this.#handlers;
    if (!handlers) throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
    const tries = this.#tries;
    if (!handlers[method]) {
      tries[method] = new Trie();
      handlers[method] = [...handlers["ALL"]];
      for (const p in tries["ALL"].paths) this.#insertPath(method, p);
    }
    if (path === "/*") path = "*";
    const methods = method === "ALL" ? Object.keys(handlers) : [method];
    const paths = checkOptionalParameter(path) || [path];
    for (const path2 of paths) for (const m of methods) {
      if (!tries[m].paths[path2]) this.#insertPath(m, path2);
      handlers[m].push([handler, path2]);
    }
  }
  match = match;
  buildAllMatchers() {
    const matchers = createNullObject();
    for (const method of Object.keys(this.#handlers)) matchers[method] = this.#buildMatcher(method);
    this.#handlers = this.#tries = void 0;
    return matchers;
  }
  #buildMatcher(method) {
    const handlers = this.#handlers[method];
    const trie = this.#tries[method];
    const staticMap = createNullObject();
    const handlerData = [];
    const [regexp, indexReplacementMap, paramReplacementMap] = trie.buildRegExp();
    const own = createNullObject();
    const entries = handlers.map(([h2, p], i) => {
      (own[p] ??= []).push(i);
      return [h2, trie.paths[p][1].reduceRight((map, [key, varIndex]) => {
        map[key] = paramReplacementMap[varIndex];
        return map;
      }, createNullObject())];
    });
    const wildcards = Object.keys(own).filter((p) => endsWithWildcard(trie.paths[p][2]));
    for (const path in trie.paths) {
      const [index, , keys] = trie.paths[path];
      const indexes = [...own[path]];
      for (const p of wildcards) if (p !== path && covers(trie.paths[p][2], keys)) indexes.push(...own[p]);
      const data = indexes.sort((a, b) => a - b).map((i) => entries[i]);
      if (index === -1) {
        const last = Math.max(-1, ...data.flatMap(([, map]) => Object.values(map)));
        staticMap[path] = [data, last === -1 ? emptyParam : path.match(regexp).slice(0, last + 1)];
      } else handlerData[index] = data;
    }
    return [
      regexp,
      indexReplacementMap.map((i) => handlerData[i]),
      staticMap
    ];
  }
};

// node_modules/hono/dist/router/smart-router/router.js
var SmartRouter = class {
  name = "SmartRouter";
  #routers = [];
  #routes = [];
  constructor(init) {
    this.#routers = init.routers;
  }
  add(method, path, handler) {
    if (!this.#routes) throw new Error(MESSAGE_MATCHER_IS_ALREADY_BUILT);
    this.#routes.push([
      method,
      path,
      handler
    ]);
  }
  match(method, path) {
    if (!this.#routes) throw new Error("Fatal error");
    const routers = this.#routers;
    const routes = this.#routes;
    const len = routers.length;
    let i = 0;
    let res;
    for (; i < len; i++) {
      const router = routers[i];
      try {
        for (let i2 = 0, len2 = routes.length; i2 < len2; i2++) router.add(...routes[i2]);
        res = router.match(method, path);
      } catch (e) {
        if (e instanceof UnsupportedPathError) continue;
        throw e;
      }
      this.match = router.match.bind(router);
      this.#routers = [router];
      this.#routes = void 0;
      break;
    }
    if (i === len) throw new Error("Fatal error");
    this.name = `SmartRouter + ${this.activeRouter.name}`;
    return res;
  }
  get activeRouter() {
    if (this.#routes || this.#routers.length !== 1) throw new Error("No active router has been determined yet.");
    return this.#routers[0];
  }
};

// node_modules/hono/dist/router/trie-router/node.js
var emptyParams = createNullObject();
var order = 0;
var Node3 = class Node4 {
  #methods = [];
  #children = createNullObject();
  #patterns = [];
  #pattern;
  #params = emptyParams;
  insert(method, path, handler) {
    let curNode = this;
    const parts = splitRoutingPath(path);
    const possibleKeys = /* @__PURE__ */ new Set();
    let i = 0;
    for (const p of parts) {
      const nextP = parts[++i];
      const pattern = getPattern(p, nextP) || (nextP === void 0 && p && p.indexOf("*") === p.length - 1 ? p : null);
      const isParam = Array.isArray(pattern);
      const key = isParam ? pattern[0] : pattern || p;
      const child = curNode.#children[key] ||= new Node4();
      if (pattern && !child.#pattern) {
        child.#pattern = pattern;
        curNode.#patterns.push(child);
      }
      curNode = child;
      if (isParam) possibleKeys.add(pattern[1]);
    }
    curNode.#methods.push({ [method]: {
      handler,
      possibleKeys: [...possibleKeys],
      score: ++order
    } });
  }
  #pushHandlerSets(handlerSets, node, method, nodeParams, params) {
    for (let i = 0, len = node.#methods.length; i < len; i++) {
      const m = node.#methods[i];
      const handlerSet = m[method] || m["ALL"];
      if (handlerSet) {
        handlerSet.params = createNullObject();
        handlerSets.push(handlerSet);
        for (let i2 = 0, len2 = handlerSet.possibleKeys.length; i2 < len2; i2++) {
          const key = handlerSet.possibleKeys[i2];
          handlerSet.params[key] = params?.[key] && !i2 ? params[key] : nodeParams[key] ?? params?.[key];
        }
      }
    }
  }
  search(method, path) {
    const handlerSets = [];
    this.#params = emptyParams;
    let curNodes = [this];
    const parts = splitPath(path);
    const curNodesQueue = [];
    const len = parts.length;
    let partOffsets = null;
    for (let i = 0; i < len; i++) {
      const part = parts[i];
      const isLast = i === len - 1;
      const tempNodes = [];
      for (let j = 0, len2 = curNodes.length; j < len2; j++) {
        const node = curNodes[j];
        const nextNode = node.#children[part];
        if (nextNode) {
          nextNode.#params = node.#params;
          if (isLast) {
            if (nextNode.#children["*"]) this.#pushHandlerSets(handlerSets, nextNode.#children["*"], method, node.#params);
            this.#pushHandlerSets(handlerSets, nextNode, method, node.#params);
          } else tempNodes.push(nextNode);
        }
        for (const child of node.#patterns) {
          const pattern = child.#pattern;
          const params = node.#params === emptyParams ? {} : { ...node.#params };
          if (typeof pattern === "string") {
            if (pattern === "*" || part.startsWith(pattern.slice(0, -1))) {
              this.#pushHandlerSets(handlerSets, child, method, node.#params);
              if (pattern === "*") {
                child.#params = params;
                tempNodes.push(child);
              }
            }
            continue;
          }
          const [, name, matcher] = pattern;
          if (!part && matcher === true) continue;
          if (matcher !== true) {
            if (!partOffsets) {
              partOffsets = [];
              let offset = path[0] === "/" ? 1 : 0;
              for (let p = 0; p < len; p++) {
                partOffsets[p] = offset;
                offset += parts[p].length + 1;
              }
            }
            const restPathString = path.slice(partOffsets[i]);
            const m = matcher.exec(restPathString);
            if (m) {
              if (!Object.hasOwn(params, name)) params[name] = m[0];
              this.#pushHandlerSets(handlerSets, child, method, node.#params, params);
              if (m[0].length === restPathString.length && child.#children["*"]) this.#pushHandlerSets(handlerSets, child.#children["*"], method, node.#params, params);
              for (const _ in child.#children) {
                child.#params = params;
                const componentCount = m[0].match(/\//g)?.length ?? 0;
                (curNodesQueue[componentCount] ||= []).push(child);
                break;
              }
              continue;
            }
          }
          if (matcher === true || matcher.test(part)) {
            if (!Object.hasOwn(params, name)) params[name] = part;
            if (isLast) {
              this.#pushHandlerSets(handlerSets, child, method, params, node.#params);
              if (child.#children["*"]) this.#pushHandlerSets(handlerSets, child.#children["*"], method, params, node.#params);
            } else {
              child.#params = params;
              tempNodes.push(child);
            }
          }
        }
      }
      const shifted = curNodesQueue.shift();
      curNodes = shifted ? tempNodes.concat(shifted) : tempNodes;
    }
    if (handlerSets[1]) handlerSets.sort((a, b) => {
      return a.score - b.score;
    });
    return [handlerSets.map(({ handler, params }) => [handler, params])];
  }
};

// node_modules/hono/dist/router/trie-router/router.js
var TrieRouter = class {
  name = "TrieRouter";
  #node = new Node3();
  add(method, path, handler) {
    for (const result of checkOptionalParameter(path) || [path]) this.#node.insert(method, result, handler);
  }
  match(method, path) {
    return this.#node.search(method, path);
  }
};

// node_modules/hono/dist/hono.js
var Hono3 = class extends Hono {
  /**
  * Creates an instance of the Hono class.
  *
  * @param options - Optional configuration options for the Hono instance.
  */
  constructor(options = {}) {
    super(options);
    this.router = options.router ?? new SmartRouter({ routers: [new RegExpRouter(), new TrieRouter()] });
  }
};

// test/mocks/server.ts
var kv = /* @__PURE__ */ new Map();
var zs = /* @__PURE__ */ new Map();
var h = (k) => {
  let m = kv.get(k);
  if (!m) {
    m = /* @__PURE__ */ new Map();
    kv.set(k, m);
  }
  return m;
};
var z = (k) => {
  let m = zs.get(k);
  if (!m) {
    m = /* @__PURE__ */ new Map();
    zs.set(k, m);
  }
  return m;
};
var sorted = (k) => [...z(k).entries()].map(([member, score]) => ({ member, score })).sort((a, b) => a.score - b.score || a.member.localeCompare(b.member));
var redis = {
  async hGet(k, f) {
    return h(k).get(f);
  },
  async hSet(k, fv) {
    for (const [f, v] of Object.entries(fv)) h(k).set(f, v);
    return Object.keys(fv).length;
  },
  async hGetAll(k) {
    return Object.fromEntries(h(k));
  },
  async hDel(k, fs) {
    let n = 0;
    for (const f of fs) if (h(k).delete(f)) n++;
    return n;
  },
  async hIncrBy(k, f, v) {
    const n = Number(h(k).get(f) ?? 0) + v;
    h(k).set(f, String(n));
    return n;
  },
  async zAdd(k, ...ms) {
    for (const m of ms) z(k).set(m.member, m.score);
    return ms.length;
  },
  async zIncrBy(k, m, v) {
    const n = (z(k).get(m) ?? 0) + v;
    z(k).set(m, n);
    return n;
  },
  async zCard(k) {
    return z(k).size;
  },
  async zRem(k, ms) {
    let n = 0;
    for (const m of ms) if (z(k).delete(m)) n++;
    return n;
  },
  async zRank(k, m) {
    const i = sorted(k).findIndex((e) => e.member === m);
    return i === -1 ? void 0 : i;
  },
  async zRange(k, start, stop, opts) {
    let arr = sorted(k);
    if (opts?.reverse) arr = arr.reverse();
    const end = stop < 0 ? arr.length + stop + 1 : stop + 1;
    return arr.slice(start, end);
  },
  _reset() {
    kv.clear();
    zs.clear();
  }
};
var state = { failUser: false, user: "tester", comments: [], posts: [] };
var context = { postId: "t3_demo", subredditName: "LiterallyGame", postData: { day: 1 } };
var reddit = {
  async getCurrentUsername() {
    return state.user ?? void 0;
  },
  async submitComment(o) {
    if (state.failUser && o.runAs === "USER") throw new Error("not approved");
    state.comments.push(o);
    return { id: "t1_x" };
  },
  async submitCustomPost(o) {
    state.posts.push(o);
    return { id: `t3_p${state.posts.length}` };
  }
};

// src/shared/idioms.ts
var IDIOMS = [
  { id: "de-bahnhof", literal: "I only understand train station.", original: "Ich verstehe nur Bahnhof.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "I don't understand a thing", equivalent: "It's all Greek to me" },
  { id: "fr-lapin", literal: "To put down a rabbit.", original: "Poser un lapin.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To stand someone up", equivalent: "To stand someone up" },
  { id: "ja-neko", literal: "I'd even borrow a cat's paws.", original: "\u732B\u306E\u624B\u3082\u501F\u308A\u305F\u3044", romanized: "Neko no te mo karitai", language: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", meaning: "To be extremely busy", equivalent: "Up to my neck in work" },
  { id: "it-lupo", literal: "In the mouth of the wolf.", original: "In bocca al lupo!", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "Good luck!", equivalent: "Break a leg!" },
  { id: "ru-lapsha", literal: "To hang noodles on someone's ears.", original: "\u0412\u0435\u0448\u0430\u0442\u044C \u043B\u0430\u043F\u0448\u0443 \u043D\u0430 \u0443\u0448\u0438", romanized: "Veshat' lapshu na ushi", language: "Russian", flag: "\u{1F1F7}\u{1F1FA}", meaning: "To lie to someone / to fool them", equivalent: "To pull someone's leg" },
  { id: "es-pan", literal: "To be eaten bread.", original: "Ser pan comido.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To be very easy", equivalent: "A piece of cake" },
  { id: "de-schwein", literal: "To have pig.", original: "Schwein haben.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "To be lucky", equivalent: "To get a lucky break" },
  { id: "nl-aap", literal: "Now the monkey comes out of the sleeve.", original: "Nu komt de aap uit de mouw.", language: "Dutch", flag: "\u{1F1F3}\u{1F1F1}", meaning: "The truth finally comes out", equivalent: "To let the cat out of the bag" },
  { id: "zh-niu", literal: "Playing the lute to a cow.", original: "\u5BF9\u725B\u5F39\u7434", romanized: "Du\xEC ni\xFA t\xE1n q\xEDn", language: "Mandarin Chinese", flag: "\u{1F1E8}\u{1F1F3}", meaning: "Wasting words on someone who cannot appreciate them", equivalent: "To cast pearls before swine" },
  { id: "sv-rakmacka", literal: "To slide in on a shrimp sandwich.", original: "Att glida in p\xE5 en r\xE4kmacka.", language: "Swedish", flag: "\u{1F1F8}\u{1F1EA}", meaning: "To get ahead without having to work for it", equivalent: "Born with a silver spoon in your mouth" },
  { id: "pt-pato", literal: "To pay the duck.", original: "Pagar o pato.", language: "Portuguese", flag: "\u{1F1E7}\u{1F1F7}", meaning: "To take the blame for something you didn't do", equivalent: "To take the fall" },
  { id: "fr-cafard", literal: "To have the cockroach.", original: "Avoir le cafard.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To feel down / depressed", equivalent: "To have the blues" },
  { id: "pl-cyrk", literal: "Not my circus, not my monkeys.", original: "Nie m\xF3j cyrk, nie moje ma\u0142py.", language: "Polish", flag: "\u{1F1F5}\u{1F1F1}", meaning: "Not my problem", equivalent: "Not my business" },
  { id: "ja-saru", literal: "Even monkeys fall from trees.", original: "\u733F\u3082\u6728\u304B\u3089\u843D\u3061\u308B", romanized: "Saru mo ki kara ochiru", language: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", meaning: "Even experts make mistakes", equivalent: "Even Homer nods" },
  { id: "es-cabra", literal: "To be like a goat.", original: "Estar como una cabra.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To be a bit crazy", equivalent: "Mad as a hatter" },
  { id: "tl-poste", literal: "Counting lamp posts.", original: "Nagbibilang ng poste.", language: "Tagalog", flag: "\u{1F1F5}\u{1F1ED}", meaning: "To be unemployed", equivalent: "To be out of work" },
  { id: "de-teufel", literal: "To paint the devil on the wall.", original: "Den Teufel an die Wand malen.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "To imagine the worst possible outcome", equivalent: "To tempt fate" },
  { id: "it-verde", literal: "To be at the green.", original: "Essere al verde.", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "To be broke", equivalent: "Flat broke" },
  { id: "ru-rak", literal: "When the crayfish whistles on the mountain.", original: "\u041A\u043E\u0433\u0434\u0430 \u0440\u0430\u043A \u043D\u0430 \u0433\u043E\u0440\u0435 \u0441\u0432\u0438\u0441\u0442\u043D\u0435\u0442", romanized: "Kogda rak na gore svistnet", language: "Russian", flag: "\u{1F1F7}\u{1F1FA}", meaning: "Never", equivalent: "When pigs fly" },
  { id: "fr-carottes", literal: "The carrots are cooked.", original: "Les carottes sont cuites.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "It's over, nothing more can be done", equivalent: "The jig is up" },
  { id: "ko-tteok", literal: "A rice cake in a painting.", original: "\uADF8\uB9BC\uC758 \uB5A1", romanized: "Geurim-ui tteok", language: "Korean", flag: "\u{1F1F0}\u{1F1F7}", meaning: "Something you want but can never have", equivalent: "Pie in the sky" },
  { id: "nl-deur", literal: "To fall into the house with the door.", original: "Met de deur in huis vallen.", language: "Dutch", flag: "\u{1F1F3}\u{1F1F1}", meaning: "To get straight to the point", equivalent: "To cut to the chase" },
  { id: "es-pelos", literal: "To have no hairs on the tongue.", original: "No tener pelos en la lengua.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To speak bluntly", equivalent: "Not to mince words" },
  { id: "fi-nuolaista", literal: "Don't lick it before it drops.", original: "Ei pid\xE4 nuolaista ennen kuin tipahtaa.", language: "Finnish", flag: "\u{1F1EB}\u{1F1EE}", meaning: "Don't celebrate before success is certain", equivalent: "Don't count your chickens before they hatch" },
  { id: "zh-she", literal: "Drawing legs on a snake.", original: "\u753B\u86C7\u6DFB\u8DB3", romanized: "Hu\xE0 sh\xE9 ti\u0101n z\xFA", language: "Mandarin Chinese", flag: "\u{1F1E8}\u{1F1F3}", meaning: "Ruining something by adding what it doesn\u2019t need", equivalent: "To gild the lily" },
  { id: "sv-ko", literal: "There's no cow on the ice.", original: "Det \xE4r ingen ko p\xE5 isen.", language: "Swedish", flag: "\u{1F1F8}\u{1F1EA}", meaning: "There's no need to worry", equivalent: "No sweat" },
  { id: "de-keks", literal: "To go on someone's cookie.", original: "Jemandem auf den Keks gehen.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "To annoy someone", equivalent: "To get on someone's nerves" },
  { id: "fr-yeux", literal: "To cost the eyes of the head.", original: "Co\xFBter les yeux de la t\xEAte.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To be extremely expensive", equivalent: "To cost an arm and a leg" },
  { id: "tr-armut", literal: "Pear, ripen and fall into my mouth.", original: "Armut pi\u015F, a\u011Fz\u0131ma d\xFC\u015F.", language: "Turkish", flag: "\u{1F1F9}\u{1F1F7}", meaning: "Wanting results without making any effort", equivalent: "Waiting for things to fall into your lap" },
  { id: "it-piccioni", literal: "To catch two pigeons with one bean.", original: "Prendere due piccioni con una fava.", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "To achieve two things with one action", equivalent: "To kill two birds with one stone" },
  { id: "ja-dango", literal: "Dumplings over flowers.", original: "\u82B1\u3088\u308A\u56E3\u5B50", romanized: "Hana yori dango", language: "Japanese", flag: "\u{1F1EF}\u{1F1F5}", meaning: "Preferring practical things to beautiful ones", equivalent: "Substance over style" },
  { id: "pl-palec", literal: "To suck it out of your finger.", original: "Wyssa\u0107 z palca.", language: "Polish", flag: "\u{1F1F5}\u{1F1F1}", meaning: "To make something up", equivalent: "To pull it out of thin air" },
  { id: "es-casa", literal: "To throw the house out of the window.", original: "Tirar la casa por la ventana.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To spend money lavishly, usually on a celebration", equivalent: "To splash out" },
  { id: "nl-appeltje", literal: "I have a little apple to peel with you.", original: "Ik heb nog een appeltje met je te schillen.", language: "Dutch", flag: "\u{1F1F3}\u{1F1F1}", meaning: "I have a grievance to settle with you", equivalent: "I have a bone to pick with you" },
  { id: "tl-sibuyas", literal: "Onion-skinned.", original: "Balat-sibuyas.", language: "Tagalog", flag: "\u{1F1F5}\u{1F1ED}", meaning: "Overly sensitive, easily hurt", equivalent: "Thin-skinned" },
  { id: "de-baer", literal: "That is where the bear dances.", original: "Da steppt der B\xE4r.", language: "German", flag: "\u{1F1E9}\u{1F1EA}", meaning: "This is where the party is", equivalent: "The place is jumping" },
  { id: "hi-aangan", literal: "Can't dance, so blames the crooked courtyard.", original: "\u0928\u093E\u091A \u0928 \u091C\u093E\u0928\u0947 \u0906\u0901\u0917\u0928 \u091F\u0947\u0922\u093C\u093E", romanized: "Naach na jaane aangan tedha", language: "Hindi", flag: "\u{1F1EE}\u{1F1F3}", meaning: "Blaming circumstances for your own lack of skill", equivalent: "A bad workman blames his tools" },
  { id: "fr-chat", literal: "To have a cat in the throat.", original: "Avoir un chat dans la gorge.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To have a hoarse voice", equivalent: "To have a frog in your throat" },
  { id: "sv-ugglor", literal: "To suspect owls in the bog.", original: "Att ana ugglor i mossen.", language: "Swedish", flag: "\u{1F1F8}\u{1F1EA}", meaning: "To sense that something is wrong", equivalent: "To smell a rat" },
  { id: "el-thalassa", literal: "I made it sea.", original: "\u03A4\u03B1 \u03AD\u03BA\u03B1\u03BD\u03B1 \u03B8\u03AC\u03BB\u03B1\u03C3\u03C3\u03B1.", romanized: "Ta \xE9kana th\xE1lassa", language: "Greek", flag: "\u{1F1EC}\u{1F1F7}", meaning: "I made a complete mess of it", equivalent: "I botched it" },
  { id: "es-calabazas", literal: "To give pumpkins.", original: "Dar calabazas.", language: "Spanish", flag: "\u{1F1EA}\u{1F1F8}", meaning: "To turn someone down romantically", equivalent: "To give someone the brush-off" },
  { id: "fi-lumiukko", literal: "To be outside like a snowman.", original: "Olla ulkona kuin lumiukko.", language: "Finnish", flag: "\u{1F1EB}\u{1F1EE}", meaning: "To be clueless about what's going on", equivalent: "Out of the loop" },
  { id: "pt-jaca", literal: "To stick your foot in the jackfruit.", original: "Enfiar o p\xE9 na jaca.", language: "Portuguese", flag: "\u{1F1E7}\u{1F1F7}", meaning: "To overindulge, especially in drinking", equivalent: "To go overboard" },
  { id: "it-pasta", literal: "To have your hands in the dough.", original: "Avere le mani in pasta.", language: "Italian", flag: "\u{1F1EE}\u{1F1F9}", meaning: "To be involved in something / to have inside connections", equivalent: "To have a finger in the pie" },
  { id: "fr-sel", literal: "To add your grain of salt.", original: "Mettre son grain de sel.", language: "French", flag: "\u{1F1EB}\u{1F1F7}", meaning: "To butt in with an unasked-for opinion", equivalent: "To put your two cents in" }
];
var LAUNCH_DAY_UTC = Date.UTC(2026, 11, 1);
var IDIOMS_PER_DAY = 3;
var OPTIONS_PER_IDIOM = 4;
var MAX_POINTS = 3;

// src/shared/game.ts
var DAY_MS = 24 * 60 * 60 * 1e3;
var dayNumberFor = (now) => Math.max(1, Math.floor((now - LAUNCH_DAY_UTC) / DAY_MS) + 1);
var seededRandom = (seed) => {
  let h2 = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h2 = Math.imul(h2 ^ seed.charCodeAt(i), 3432918353);
    h2 = h2 << 13 | h2 >>> 19;
  }
  return () => {
    h2 = Math.imul(h2 ^ h2 >>> 16, 2246822507);
    h2 = Math.imul(h2 ^ h2 >>> 13, 3266489909);
    h2 ^= h2 >>> 16;
    return (h2 >>> 0) / 4294967296;
  };
};
var shuffle = (items, seed) => {
  const out = [...items];
  const rnd = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a === void 0 || b === void 0) continue;
    out[i] = b;
    out[j] = a;
  }
  return out;
};
var buildPool = (extra) => [...IDIOMS, ...extra];
var idiomsForDay = (day, pool) => {
  const out = [];
  if (pool.length === 0) return out;
  for (let k = 0; k < IDIOMS_PER_DAY; k++) {
    const idx = ((day - 1) * IDIOMS_PER_DAY + k) % pool.length;
    const idiom = pool[idx];
    if (idiom) out.push(idiom);
  }
  return out;
};
var optionsFor = (idiom, pool, day) => {
  const decoyPool = pool.filter((o) => o.id !== idiom.id && o.meaning !== idiom.meaning).map((o) => o.meaning);
  const decoys = shuffle([...new Set(decoyPool)], `decoy:${day}:${idiom.id}`).slice(
    0,
    OPTIONS_PER_IDIOM - 1
  );
  return shuffle([idiom.meaning, ...decoys], `order:${day}:${idiom.id}`);
};
var pointsFor = (wrong, solved) => solved ? Math.max(0, MAX_POINTS - wrong) : 0;
var emojiFor = (wrong, solved) => {
  if (!solved) return "\u{1F7E5}";
  if (wrong === 0) return "\u{1F7E9}";
  if (wrong === 1) return "\u{1F7E8}";
  return "\u{1F7E7}";
};
var MAX_WRONG = OPTIONS_PER_IDIOM - 1;
var nextStreak = (prev, day) => {
  if (prev.last === day) return prev;
  const current = prev.last === day - 1 ? prev.current + 1 : 1;
  return { last: day, current, best: Math.max(prev.best, current) };
};

// src/server/core/store.ts
var emptyProgress = () => ({
  wrong: {},
  solved: {},
  failed: {},
  finished: false,
  score: 0
});
var parse = (raw2, fallback) => {
  if (!raw2) return fallback;
  try {
    const v = JSON.parse(raw2);
    return v;
  } catch {
    return fallback;
  }
};
var getExtraIdioms = async () => {
  const ids = await redis.zRange("extra:ids", 0, -1);
  if (ids.length === 0) return [];
  const all = await redis.hGetAll("extra:data");
  return ids.map((e) => parse(all[e.member], null)).filter((i) => i !== null);
};
var addPending = async (idiom) => {
  await redis.hSet("ugc:data", { [idiom.id]: JSON.stringify(idiom) });
  await redis.zAdd("ugc:queue", { member: idiom.id, score: Date.now() });
};
var nextPending = async () => {
  const first = await redis.zRange("ugc:queue", 0, 0);
  const head = first[0];
  if (!head) return null;
  const raw2 = await redis.hGet("ugc:data", head.member);
  const idiom = parse(raw2, null);
  const remaining = await redis.zCard("ugc:queue");
  if (!idiom) {
    await redis.zRem("ugc:queue", [head.member]);
    return nextPending();
  }
  return { idiom, remaining };
};
var resolvePending = async (id, approve) => {
  const raw2 = await redis.hGet("ugc:data", id);
  const idiom = parse(raw2, null);
  await redis.zRem("ugc:queue", [id]);
  await redis.hDel("ugc:data", [id]);
  if (approve && idiom) {
    await redis.hSet("extra:data", { [id]: JSON.stringify(idiom) });
    await redis.zAdd("extra:ids", { member: id, score: Date.now() });
  }
  return idiom;
};
var getProgress = async (day, user) => parse(await redis.hGet(`prog:${day}`, user), emptyProgress());
var saveProgress = async (day, user, p) => {
  await redis.hSet(`prog:${day}`, { [user]: JSON.stringify(p) });
};
var getStreak = async (user, day) => {
  const s = parse(await redis.hGet("streak", user), {
    last: 0,
    current: 0,
    best: 0,
    played: 0
  });
  const current = s.last >= day - 1 ? s.current : 0;
  return { current, best: s.best, played: s.played };
};
var recordFinish = async (day, user, score) => {
  await redis.zAdd(`lb:${day}`, { member: user, score });
  await redis.zIncrBy("lb:all", user, score);
  await redis.hIncrBy(`dist:${day}`, String(score), 1);
  const prev = parse(await redis.hGet("streak", user), {
    last: 0,
    current: 0,
    best: 0,
    played: 0
  });
  const next = nextStreak(prev, day);
  await redis.hSet("streak", {
    [user]: JSON.stringify({ ...next, played: prev.played + (prev.last === day ? 0 : 1) })
  });
};
var top = async (key, n) => {
  const rows = await redis.zRange(key, 0, n - 1, { by: "rank", reverse: true });
  return rows.map((r) => ({ username: r.member, score: r.score }));
};
var getStats = async (day, user, maxScore) => {
  const dist = await redis.hGetAll(`dist:${day}`);
  const distribution = [];
  let players = 0;
  let total = 0;
  for (let s = 0; s <= maxScore; s++) {
    const n = Number(dist[String(s)] ?? 0);
    distribution.push(n);
    players += n;
    total += n * s;
  }
  const stats = {
    players,
    distribution,
    average: players ? Math.round(total / players * 10) / 10 : 0,
    top: await top(`lb:${day}`, 10),
    allTimeTop: await top("lb:all", 10)
  };
  if (user) {
    const rank = await redis.zRank(`lb:${day}`, user);
    if (rank !== void 0) {
      const count = await redis.zCard(`lb:${day}`);
      stats.myRankToday = count - rank;
    }
  }
  return stats;
};
var markShared = async (day, user) => {
  await redis.hSet(`shared:${day}`, { [user]: "1" });
};
var hasShared = async (day, user) => await redis.hGet(`shared:${day}`, user) === "1";
var recordDayPost = async (day, postId) => {
  await redis.hSet("days", { [String(day)]: postId });
};
var getDayPost = async (day) => redis.hGet("days", String(day));

// src/server/core/play.ts
var MAX_DAY_SCORE = IDIOMS_PER_DAY * MAX_POINTS;
var loadPuzzle = async (day) => {
  const pool = buildPool(await getExtraIdioms());
  return { pool, idioms: idiomsForDay(day, pool) };
};
var toPublic = (idiom, pool, day, p) => {
  const wrong = p.wrong[idiom.id] ?? [];
  const solved = p.solved[idiom.id] === true;
  const failed = p.failed[idiom.id] === true;
  const finished = solved || failed;
  const out = {
    id: idiom.id,
    literal: idiom.literal,
    options: optionsFor(idiom, pool, day),
    wrong,
    solved,
    failed
  };
  if (finished || wrong.length >= 1) {
    out.language = idiom.language;
    out.flag = idiom.flag;
  }
  if (finished || wrong.length >= 2) {
    out.original = idiom.original;
    if (idiom.romanized) out.romanized = idiom.romanized;
  }
  if (finished) {
    out.meaning = idiom.meaning;
    if (idiom.equivalent) out.equivalent = idiom.equivalent;
    if (idiom.author) out.author = idiom.author;
  }
  return out;
};
var scoreOf = (idioms, p) => idioms.reduce(
  (sum, i) => sum + pointsFor((p.wrong[i.id] ?? []).length, p.solved[i.id] === true),
  0
);
var emojiOf = (idioms, p) => idioms.map(
  (i) => p.solved[i.id] || p.failed[i.id] ? emojiFor((p.wrong[i.id] ?? []).length, p.solved[i.id] === true) : "\u2B1C"
).join("");
var buildState = async (day, user) => {
  const { pool, idioms } = await loadPuzzle(day);
  const p = user ? await getProgress(day, user) : emptyProgress();
  return {
    type: "state",
    day,
    username: user,
    idioms: idioms.map((i) => toPublic(i, pool, day, p)),
    done: p.finished,
    score: scoreOf(idioms, p),
    emoji: emojiOf(idioms, p),
    streak: user ? await getStreak(user, day) : { current: 0, best: 0, played: 0 },
    stats: p.finished ? await getStats(day, user, MAX_DAY_SCORE) : null,
    shared: user ? await hasShared(day, user) : false
  };
};
var applyGuess = (idioms, p, idiomId, option) => {
  const idiom = idioms.find((i) => i.id === idiomId);
  if (!idiom) return { error: "Unknown idiom" };
  if (p.solved[idiomId] || p.failed[idiomId]) return { error: "Already finished" };
  const tried = p.wrong[idiomId] ?? [];
  if (tried.includes(option)) return { error: "Already tried" };
  if (option === idiom.meaning) {
    p.solved[idiomId] = true;
  } else {
    tried.push(option);
    p.wrong[idiomId] = tried;
    if (tried.length >= MAX_WRONG) p.failed[idiomId] = true;
  }
  p.finished = idioms.every((i) => p.solved[i.id] || p.failed[i.id]);
  p.score = scoreOf(idioms, p);
  return { correct: option === idiom.meaning };
};
var guess = async (day, user, idiomId, option) => {
  const { idioms } = await loadPuzzle(day);
  const p = await getProgress(day, user);
  const wasFinished = p.finished;
  const outcome = applyGuess(idioms, p, idiomId, option);
  if ("error" in outcome) return outcome;
  await saveProgress(day, user, p);
  if (p.finished && !wasFinished) await recordFinish(day, user, p.score);
  return outcome;
};

// src/server/core/flags.ts
var FLAGS = {
  german: "\u{1F1E9}\u{1F1EA}",
  french: "\u{1F1EB}\u{1F1F7}",
  spanish: "\u{1F1EA}\u{1F1F8}",
  italian: "\u{1F1EE}\u{1F1F9}",
  portuguese: "\u{1F1F5}\u{1F1F9}",
  dutch: "\u{1F1F3}\u{1F1F1}",
  swedish: "\u{1F1F8}\u{1F1EA}",
  norwegian: "\u{1F1F3}\u{1F1F4}",
  danish: "\u{1F1E9}\u{1F1F0}",
  finnish: "\u{1F1EB}\u{1F1EE}",
  icelandic: "\u{1F1EE}\u{1F1F8}",
  estonian: "\u{1F1EA}\u{1F1EA}",
  latvian: "\u{1F1F1}\u{1F1FB}",
  lithuanian: "\u{1F1F1}\u{1F1F9}",
  polish: "\u{1F1F5}\u{1F1F1}",
  czech: "\u{1F1E8}\u{1F1FF}",
  slovak: "\u{1F1F8}\u{1F1F0}",
  hungarian: "\u{1F1ED}\u{1F1FA}",
  romanian: "\u{1F1F7}\u{1F1F4}",
  bulgarian: "\u{1F1E7}\u{1F1EC}",
  greek: "\u{1F1EC}\u{1F1F7}",
  turkish: "\u{1F1F9}\u{1F1F7}",
  russian: "\u{1F1F7}\u{1F1FA}",
  ukrainian: "\u{1F1FA}\u{1F1E6}",
  croatian: "\u{1F1ED}\u{1F1F7}",
  serbian: "\u{1F1F7}\u{1F1F8}",
  slovenian: "\u{1F1F8}\u{1F1EE}",
  irish: "\u{1F1EE}\u{1F1EA}",
  welsh: "\u{1F3F4}",
  japanese: "\u{1F1EF}\u{1F1F5}",
  korean: "\u{1F1F0}\u{1F1F7}",
  chinese: "\u{1F1E8}\u{1F1F3}",
  mandarin: "\u{1F1E8}\u{1F1F3}",
  cantonese: "\u{1F1ED}\u{1F1F0}",
  vietnamese: "\u{1F1FB}\u{1F1F3}",
  thai: "\u{1F1F9}\u{1F1ED}",
  indonesian: "\u{1F1EE}\u{1F1E9}",
  malay: "\u{1F1F2}\u{1F1FE}",
  tagalog: "\u{1F1F5}\u{1F1ED}",
  filipino: "\u{1F1F5}\u{1F1ED}",
  hindi: "\u{1F1EE}\u{1F1F3}",
  bengali: "\u{1F1E7}\u{1F1E9}",
  urdu: "\u{1F1F5}\u{1F1F0}",
  arabic: "\u{1F1F8}\u{1F1E6}",
  hebrew: "\u{1F1EE}\u{1F1F1}",
  persian: "\u{1F1EE}\u{1F1F7}",
  farsi: "\u{1F1EE}\u{1F1F7}",
  swahili: "\u{1F1F0}\u{1F1EA}",
  afrikaans: "\u{1F1FF}\u{1F1E6}",
  english: "\u{1F1EC}\u{1F1E7}"
};
var flagFor = (language) => {
  const key = language.toLowerCase().split(/[\s(/,-]/)[0] ?? "";
  return FLAGS[key] ?? "\u{1F30D}";
};

// src/server/routes/api.ts
var api = new Hono3();
var currentDay = () => {
  const d = context.postData?.["day"];
  return typeof d === "number" && d > 0 ? d : dayNumberFor(Date.now());
};
var currentUser = async () => await reddit.getCurrentUsername() ?? null;
var fail = (message) => ({ status: "error", message });
api.get("/state", async (c) => {
  try {
    const state2 = await buildState(currentDay(), await currentUser());
    return c.json(state2);
  } catch (error) {
    console.error("state failed", error);
    return c.json(fail("Could not load the puzzle"), 500);
  }
});
api.post("/guess", async (c) => {
  const user = await currentUser();
  if (!user) return c.json(fail("Log in to play"), 401);
  const body = await c.req.json();
  if (typeof body.idiomId !== "string" || typeof body.option !== "string") {
    return c.json(fail("Bad request"), 400);
  }
  const day = currentDay();
  const outcome = await guess(day, user, body.idiomId, body.option);
  if ("error" in outcome) return c.json(fail(outcome.error), 400);
  const state2 = await buildState(day, user);
  return c.json({ ...state2, correct: outcome.correct });
});
api.post("/share", async (c) => {
  const user = await currentUser();
  const { postId } = context;
  if (!user || !postId) return c.json({ ok: false, message: "Log in to share" }, 401);
  const day = currentDay();
  const state2 = await buildState(day, user);
  if (!state2.done) return c.json({ ok: false, message: "Finish the puzzle first" }, 400);
  if (state2.shared) return c.json({ ok: false, message: "Already shared today" }, 400);
  const streak = state2.streak.current > 1 ? ` \xB7 \u{1F525} ${state2.streak.current}-day streak` : "";
  const text = [
    `Literally #${day}: ${state2.emoji} ${state2.score}/${state2.idioms.length * 3}${streak}`,
    "",
    "Spoiler-free result. Favourite idiom today? \u{1F447}"
  ].join("\n");
  try {
    await reddit.submitComment({ id: postId, text, runAs: "USER" });
  } catch (error) {
    console.error("share as user failed, falling back to app account", error);
    try {
      await reddit.submitComment({ id: postId, text: `u/${user} \xB7 ${text}`, runAs: "APP" });
    } catch (error2) {
      console.error("share failed", error2);
      return c.json({ ok: false, message: "Could not post the comment" }, 500);
    }
  }
  await markShared(day, user);
  return c.json({ ok: true, message: "Result posted as a comment" });
});
var clean = (v, max) => typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "";
api.post("/submit-idiom", async (c) => {
  const user = await currentUser();
  if (!user) return c.json(fail("Log in to submit an idiom"), 401);
  const body = await c.req.json();
  const literal = clean(body.literal, 140);
  const original = clean(body.original, 140);
  const language = clean(body.language, 40);
  const meaning = clean(body.meaning, 120);
  const equivalent = clean(body.equivalent, 120);
  if (!literal || !original || !language || !meaning) {
    return c.json(fail("Please fill in all required fields"), 400);
  }
  const id = `ugc-${Date.now().toString(36)}-${user.toLowerCase()}`;
  await addPending({
    id,
    literal,
    original,
    language,
    flag: flagFor(language),
    meaning,
    ...equivalent ? { equivalent } : {},
    author: user
  });
  return c.json({ ok: true, message: "Thanks! The moderators will review your idiom." });
});

// src/server/core/post.ts
var titleFor = (day) => `Literally #${day}: three foreign idioms, translated word for word. Can you guess what they mean?`;
var createDailyPost = async (opts = {}) => {
  const day = opts.day ?? dayNumberFor(Date.now());
  if (!opts.force) {
    const existing = await getDayPost(day);
    if (existing) return { id: existing, day, created: false };
  }
  const post2 = await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: titleFor(day),
    postData: { day },
    textFallback: {
      text: `Literally #${day} is an interactive daily idiom game. Open it on the Reddit app or new Reddit to play.`
    }
  });
  await recordDayPost(day, post2.id);
  return { id: post2.id, day, created: true };
};

// src/server/routes/menu.ts
var menu = new Hono3();
menu.post("/post-create", async (c) => {
  try {
    const post2 = await createDailyPost({ force: true });
    return c.json(
      { navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post2.id}` },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json({ showToast: "Failed to create post" }, 400);
  }
});
menu.post("/review", async (c) => {
  const next = await nextPending();
  if (!next) return c.json({ showToast: "No idioms waiting for review \u{1F389}" }, 200);
  const { idiom, remaining } = next;
  return c.json(
    {
      showForm: {
        name: "reviewForm",
        form: {
          title: `Review idiom (${remaining} waiting)`,
          description: [
            `${idiom.flag} ${idiom.language} \xB7 by u/${idiom.author ?? "unknown"}`,
            `Original: ${idiom.original}`,
            `Literal: ${idiom.literal}`,
            `Meaning: ${idiom.meaning}`,
            idiom.equivalent ? `English equivalent: ${idiom.equivalent}` : ""
          ].filter(Boolean).join("\n"),
          fields: [
            { name: "id", label: "Idiom ID", type: "string", defaultValue: idiom.id, disabled: true },
            {
              name: "decision",
              label: "Decision",
              type: "select",
              options: [
                { label: "Approve: add to the puzzle pool", value: "approve" },
                { label: "Reject", value: "reject" }
              ],
              defaultValue: ["approve"],
              required: true
            }
          ],
          acceptLabel: "Save"
        }
      }
    },
    200
  );
});

// src/server/routes/forms.ts
var forms = new Hono3();
forms.post("/review-submit", async (c) => {
  const { id, decision } = await c.req.json();
  if (!id) return c.json({ showToast: "Nothing to review" }, 200);
  const approve = decision?.[0] === "approve";
  const idiom = await resolvePending(id, approve);
  return c.json(
    {
      showToast: idiom ? `${approve ? "Approved" : "Rejected"}: ${idiom.literal}` : "Idiom not found"
    },
    200
  );
});

// src/server/routes/scheduler.ts
var scheduler = new Hono3();
scheduler.post("/daily-post", async (c) => {
  try {
    const post2 = await createDailyPost();
    console.log(`daily-post: #${post2.day} ${post2.created ? "created" : "already existed"} (${post2.id})`);
    return c.json({ status: "ok" }, 200);
  } catch (error) {
    console.error("daily-post failed", error);
    return c.json({ status: "error" }, 500);
  }
});

// test/api.test.ts
var app = new Hono3();
app.route("/api", api);
app.route("/internal/menu", menu);
app.route("/internal/form", forms);
app.route("/internal/scheduler", scheduler);
var get = async (p) => (await app.request(p)).json();
var post = async (p, b) => {
  const r = await app.request(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  return { status: r.status, body: await r.json() };
};
test("full day: play, hints, finish, leaderboard, share, streak", async () => {
  redis._reset();
  state.user = "alice";
  context.postData = { day: 1 };
  const s0 = await get("/api/state");
  assert.equal(s0.day, 1);
  assert.equal(s0.idioms.length, 3);
  const i0 = s0.idioms[0];
  assert.equal(i0.language, void 0, "language hidden before a wrong guess");
  assert.equal(i0.meaning, void 0, "answer never sent before finishing");
  let solvedState;
  for (const opt of i0.options) {
    const r = await post("/api/guess", { idiomId: i0.id, option: opt });
    const g = r.body;
    if (g.correct) {
      solvedState = g;
      break;
    }
    assert.ok(g.idioms[0].language, "language unlocked after a wrong guess");
  }
  assert.ok(solvedState?.idioms[0].meaning);
  for (const k of [1, 2]) {
    const cur = (await get("/api/state")).idioms[k];
    for (const opt of cur.options) {
      const g = (await post("/api/guess", { idiomId: cur.id, option: opt })).body;
      if (g.correct || g.idioms[k].failed) break;
    }
  }
  const done = await get("/api/state");
  assert.equal(done.done, true);
  assert.equal(done.stats?.players, 1);
  assert.equal(done.stats?.top[0]?.username, "alice");
  assert.equal(done.streak.current, 1);
  const sh = await post("/api/share", {});
  assert.equal(sh.status, 200);
  assert.match(state.comments[0].text, /Literally #1: .* \d\/9/);
  assert.equal(state.comments[0].runAs, "USER");
  assert.equal((await post("/api/share", {})).status, 400, "only once per day");
  state.user = "bob";
  const b = await get("/api/state");
  assert.equal(b.done, false);
  assert.equal(b.stats, null, "no spoilers before finishing");
});
test("anonymous users cannot guess", async () => {
  redis._reset();
  state.user = null;
  const s = await get("/api/state");
  const r = await post("/api/guess", { idiomId: s.idioms[0].id, option: s.idioms[0].options[0] });
  assert.equal(r.status, 401);
});
test("community idioms: submit, review, approve, enter the pool", async () => {
  redis._reset();
  state.user = "carol";
  const r = await post("/api/submit-idiom", { language: "Estonian", original: "Kass on kuu peal", literal: "The cat is on the moon", meaning: "Something test-only", equivalent: "" });
  assert.equal(r.status, 200);
  const review = (await post("/internal/menu/review", {})).body;
  const id = review.showForm.form.fields[0].defaultValue;
  assert.match(id, /^ugc-/);
  const res = (await post("/internal/form/review-submit", { id, decision: ["approve"] })).body;
  assert.match(res.showToast, /Approved/);
  const empty = (await post("/internal/menu/review", {})).body;
  assert.match(empty.showToast, /No idioms/);
  const extra = await redis.hGetAll("extra:data");
  const saved = JSON.parse(Object.values(extra)[0]);
  assert.equal(saved.flag, "\u{1F1EA}\u{1F1EA}");
  assert.equal(saved.author, "carol");
});
test("daily scheduler posts once per day", async () => {
  redis._reset();
  state.posts.length = 0;
  await post("/internal/scheduler/daily-post", {});
  await post("/internal/scheduler/daily-post", {});
  assert.equal(state.posts.length, 1);
});
test("share falls back to the app account when posting as the user is not allowed", async () => {
  redis._reset();
  state.user = "dave";
  state.failUser = true;
  state.comments.length = 0;
  context.postData = { day: 3 };
  const s = await get("/api/state");
  for (const [k, i] of s.idioms.entries()) {
    for (const opt of i.options) {
      const g = (await post("/api/guess", { idiomId: i.id, option: opt })).body;
      if (g.correct || g.idioms[k].failed) break;
    }
  }
  const r = await post("/api/share", {});
  assert.equal(r.status, 200);
  assert.equal(state.comments[0].runAs, "APP");
  assert.match(state.comments[0].text, /^u\/dave · Literally #3/);
  state.failUser = false;
});
