var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// 1.Frontend/node_modules/react/cjs/react.production.min.js
var require_react_production_min = __commonJS({
  "1.Frontend/node_modules/react/cjs/react.production.min.js"(exports2) {
    "use strict";
    var l = Symbol.for("react.element");
    var n = Symbol.for("react.portal");
    var p = Symbol.for("react.fragment");
    var q = Symbol.for("react.strict_mode");
    var r = Symbol.for("react.profiler");
    var t = Symbol.for("react.provider");
    var u = Symbol.for("react.context");
    var v = Symbol.for("react.forward_ref");
    var w = Symbol.for("react.suspense");
    var x = Symbol.for("react.memo");
    var y = Symbol.for("react.lazy");
    var z = Symbol.iterator;
    function A(a) {
      if (null === a || "object" !== typeof a) return null;
      a = z && a[z] || a["@@iterator"];
      return "function" === typeof a ? a : null;
    }
    var B = { isMounted: function() {
      return false;
    }, enqueueForceUpdate: function() {
    }, enqueueReplaceState: function() {
    }, enqueueSetState: function() {
    } };
    var C = Object.assign;
    var D = {};
    function E(a, b, e) {
      this.props = a;
      this.context = b;
      this.refs = D;
      this.updater = e || B;
    }
    E.prototype.isReactComponent = {};
    E.prototype.setState = function(a, b) {
      if ("object" !== typeof a && "function" !== typeof a && null != a) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
      this.updater.enqueueSetState(this, a, b, "setState");
    };
    E.prototype.forceUpdate = function(a) {
      this.updater.enqueueForceUpdate(this, a, "forceUpdate");
    };
    function F() {
    }
    F.prototype = E.prototype;
    function G(a, b, e) {
      this.props = a;
      this.context = b;
      this.refs = D;
      this.updater = e || B;
    }
    var H = G.prototype = new F();
    H.constructor = G;
    C(H, E.prototype);
    H.isPureReactComponent = true;
    var I = Array.isArray;
    var J = Object.prototype.hasOwnProperty;
    var K = { current: null };
    var L = { key: true, ref: true, __self: true, __source: true };
    function M(a, b, e) {
      var d, c = {}, k = null, h = null;
      if (null != b) for (d in void 0 !== b.ref && (h = b.ref), void 0 !== b.key && (k = "" + b.key), b) J.call(b, d) && !L.hasOwnProperty(d) && (c[d] = b[d]);
      var g = arguments.length - 2;
      if (1 === g) c.children = e;
      else if (1 < g) {
        for (var f = Array(g), m = 0; m < g; m++) f[m] = arguments[m + 2];
        c.children = f;
      }
      if (a && a.defaultProps) for (d in g = a.defaultProps, g) void 0 === c[d] && (c[d] = g[d]);
      return { $$typeof: l, type: a, key: k, ref: h, props: c, _owner: K.current };
    }
    function N(a, b) {
      return { $$typeof: l, type: a.type, key: b, ref: a.ref, props: a.props, _owner: a._owner };
    }
    function O(a) {
      return "object" === typeof a && null !== a && a.$$typeof === l;
    }
    function escape(a) {
      var b = { "=": "=0", ":": "=2" };
      return "$" + a.replace(/[=:]/g, function(a2) {
        return b[a2];
      });
    }
    var P = /\/+/g;
    function Q(a, b) {
      return "object" === typeof a && null !== a && null != a.key ? escape("" + a.key) : b.toString(36);
    }
    function R(a, b, e, d, c) {
      var k = typeof a;
      if ("undefined" === k || "boolean" === k) a = null;
      var h = false;
      if (null === a) h = true;
      else switch (k) {
        case "string":
        case "number":
          h = true;
          break;
        case "object":
          switch (a.$$typeof) {
            case l:
            case n:
              h = true;
          }
      }
      if (h) return h = a, c = c(h), a = "" === d ? "." + Q(h, 0) : d, I(c) ? (e = "", null != a && (e = a.replace(P, "$&/") + "/"), R(c, b, e, "", function(a2) {
        return a2;
      })) : null != c && (O(c) && (c = N(c, e + (!c.key || h && h.key === c.key ? "" : ("" + c.key).replace(P, "$&/") + "/") + a)), b.push(c)), 1;
      h = 0;
      d = "" === d ? "." : d + ":";
      if (I(a)) for (var g = 0; g < a.length; g++) {
        k = a[g];
        var f = d + Q(k, g);
        h += R(k, b, e, f, c);
      }
      else if (f = A(a), "function" === typeof f) for (a = f.call(a), g = 0; !(k = a.next()).done; ) k = k.value, f = d + Q(k, g++), h += R(k, b, e, f, c);
      else if ("object" === k) throw b = String(a), Error("Objects are not valid as a React child (found: " + ("[object Object]" === b ? "object with keys {" + Object.keys(a).join(", ") + "}" : b) + "). If you meant to render a collection of children, use an array instead.");
      return h;
    }
    function S(a, b, e) {
      if (null == a) return a;
      var d = [], c = 0;
      R(a, d, "", "", function(a2) {
        return b.call(e, a2, c++);
      });
      return d;
    }
    function T(a) {
      if (-1 === a._status) {
        var b = a._result;
        b = b();
        b.then(function(b2) {
          if (0 === a._status || -1 === a._status) a._status = 1, a._result = b2;
        }, function(b2) {
          if (0 === a._status || -1 === a._status) a._status = 2, a._result = b2;
        });
        -1 === a._status && (a._status = 0, a._result = b);
      }
      if (1 === a._status) return a._result.default;
      throw a._result;
    }
    var U = { current: null };
    var V = { transition: null };
    var W = { ReactCurrentDispatcher: U, ReactCurrentBatchConfig: V, ReactCurrentOwner: K };
    function X() {
      throw Error("act(...) is not supported in production builds of React.");
    }
    exports2.Children = { map: S, forEach: function(a, b, e) {
      S(a, function() {
        b.apply(this, arguments);
      }, e);
    }, count: function(a) {
      var b = 0;
      S(a, function() {
        b++;
      });
      return b;
    }, toArray: function(a) {
      return S(a, function(a2) {
        return a2;
      }) || [];
    }, only: function(a) {
      if (!O(a)) throw Error("React.Children.only expected to receive a single React element child.");
      return a;
    } };
    exports2.Component = E;
    exports2.Fragment = p;
    exports2.Profiler = r;
    exports2.PureComponent = G;
    exports2.StrictMode = q;
    exports2.Suspense = w;
    exports2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = W;
    exports2.act = X;
    exports2.cloneElement = function(a, b, e) {
      if (null === a || void 0 === a) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + a + ".");
      var d = C({}, a.props), c = a.key, k = a.ref, h = a._owner;
      if (null != b) {
        void 0 !== b.ref && (k = b.ref, h = K.current);
        void 0 !== b.key && (c = "" + b.key);
        if (a.type && a.type.defaultProps) var g = a.type.defaultProps;
        for (f in b) J.call(b, f) && !L.hasOwnProperty(f) && (d[f] = void 0 === b[f] && void 0 !== g ? g[f] : b[f]);
      }
      var f = arguments.length - 2;
      if (1 === f) d.children = e;
      else if (1 < f) {
        g = Array(f);
        for (var m = 0; m < f; m++) g[m] = arguments[m + 2];
        d.children = g;
      }
      return { $$typeof: l, type: a.type, key: c, ref: k, props: d, _owner: h };
    };
    exports2.createContext = function(a) {
      a = { $$typeof: u, _currentValue: a, _currentValue2: a, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null };
      a.Provider = { $$typeof: t, _context: a };
      return a.Consumer = a;
    };
    exports2.createElement = M;
    exports2.createFactory = function(a) {
      var b = M.bind(null, a);
      b.type = a;
      return b;
    };
    exports2.createRef = function() {
      return { current: null };
    };
    exports2.forwardRef = function(a) {
      return { $$typeof: v, render: a };
    };
    exports2.isValidElement = O;
    exports2.lazy = function(a) {
      return { $$typeof: y, _payload: { _status: -1, _result: a }, _init: T };
    };
    exports2.memo = function(a, b) {
      return { $$typeof: x, type: a, compare: void 0 === b ? null : b };
    };
    exports2.startTransition = function(a) {
      var b = V.transition;
      V.transition = {};
      try {
        a();
      } finally {
        V.transition = b;
      }
    };
    exports2.unstable_act = X;
    exports2.useCallback = function(a, b) {
      return U.current.useCallback(a, b);
    };
    exports2.useContext = function(a) {
      return U.current.useContext(a);
    };
    exports2.useDebugValue = function() {
    };
    exports2.useDeferredValue = function(a) {
      return U.current.useDeferredValue(a);
    };
    exports2.useEffect = function(a, b) {
      return U.current.useEffect(a, b);
    };
    exports2.useId = function() {
      return U.current.useId();
    };
    exports2.useImperativeHandle = function(a, b, e) {
      return U.current.useImperativeHandle(a, b, e);
    };
    exports2.useInsertionEffect = function(a, b) {
      return U.current.useInsertionEffect(a, b);
    };
    exports2.useLayoutEffect = function(a, b) {
      return U.current.useLayoutEffect(a, b);
    };
    exports2.useMemo = function(a, b) {
      return U.current.useMemo(a, b);
    };
    exports2.useReducer = function(a, b, e) {
      return U.current.useReducer(a, b, e);
    };
    exports2.useRef = function(a) {
      return U.current.useRef(a);
    };
    exports2.useState = function(a) {
      return U.current.useState(a);
    };
    exports2.useSyncExternalStore = function(a, b, e) {
      return U.current.useSyncExternalStore(a, b, e);
    };
    exports2.useTransition = function() {
      return U.current.useTransition();
    };
    exports2.version = "18.3.1";
  }
});

// 1.Frontend/node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "1.Frontend/node_modules/react/cjs/react.development.js"(exports2, module2) {
    "use strict";
    if (process.env.NODE_ENV !== "production") {
      (function() {
        "use strict";
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ !== "undefined" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart === "function") {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(new Error());
        }
        var ReactVersion = "18.3.1";
        var REACT_ELEMENT_TYPE = Symbol.for("react.element");
        var REACT_PORTAL_TYPE = Symbol.for("react.portal");
        var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
        var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
        var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
        var REACT_PROVIDER_TYPE = Symbol.for("react.provider");
        var REACT_CONTEXT_TYPE = Symbol.for("react.context");
        var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
        var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
        var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
        var REACT_MEMO_TYPE = Symbol.for("react.memo");
        var REACT_LAZY_TYPE = Symbol.for("react.lazy");
        var REACT_OFFSCREEN_TYPE = Symbol.for("react.offscreen");
        var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
        var FAUX_ITERATOR_SYMBOL = "@@iterator";
        function getIteratorFn(maybeIterable) {
          if (maybeIterable === null || typeof maybeIterable !== "object") {
            return null;
          }
          var maybeIterator = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable[FAUX_ITERATOR_SYMBOL];
          if (typeof maybeIterator === "function") {
            return maybeIterator;
          }
          return null;
        }
        var ReactCurrentDispatcher = {
          /**
           * @internal
           * @type {ReactComponent}
           */
          current: null
        };
        var ReactCurrentBatchConfig = {
          transition: null
        };
        var ReactCurrentActQueue = {
          current: null,
          // Used to reproduce behavior of `batchedUpdates` in legacy mode.
          isBatchingLegacy: false,
          didScheduleLegacyUpdate: false
        };
        var ReactCurrentOwner = {
          /**
           * @internal
           * @type {ReactComponent}
           */
          current: null
        };
        var ReactDebugCurrentFrame = {};
        var currentExtraStackFrame = null;
        function setExtraStackFrame(stack) {
          {
            currentExtraStackFrame = stack;
          }
        }
        {
          ReactDebugCurrentFrame.setExtraStackFrame = function(stack) {
            {
              currentExtraStackFrame = stack;
            }
          };
          ReactDebugCurrentFrame.getCurrentStack = null;
          ReactDebugCurrentFrame.getStackAddendum = function() {
            var stack = "";
            if (currentExtraStackFrame) {
              stack += currentExtraStackFrame;
            }
            var impl = ReactDebugCurrentFrame.getCurrentStack;
            if (impl) {
              stack += impl() || "";
            }
            return stack;
          };
        }
        var enableScopeAPI = false;
        var enableCacheElement = false;
        var enableTransitionTracing = false;
        var enableLegacyHidden = false;
        var enableDebugTracing = false;
        var ReactSharedInternals = {
          ReactCurrentDispatcher,
          ReactCurrentBatchConfig,
          ReactCurrentOwner
        };
        {
          ReactSharedInternals.ReactDebugCurrentFrame = ReactDebugCurrentFrame;
          ReactSharedInternals.ReactCurrentActQueue = ReactCurrentActQueue;
        }
        function warn(format) {
          {
            {
              for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
                args[_key - 1] = arguments[_key];
              }
              printWarning("warn", format, args);
            }
          }
        }
        function error(format) {
          {
            {
              for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
                args[_key2 - 1] = arguments[_key2];
              }
              printWarning("error", format, args);
            }
          }
        }
        function printWarning(level, format, args) {
          {
            var ReactDebugCurrentFrame2 = ReactSharedInternals.ReactDebugCurrentFrame;
            var stack = ReactDebugCurrentFrame2.getStackAddendum();
            if (stack !== "") {
              format += "%s";
              args = args.concat([stack]);
            }
            var argsWithFormat = args.map(function(item) {
              return String(item);
            });
            argsWithFormat.unshift("Warning: " + format);
            Function.prototype.apply.call(console[level], console, argsWithFormat);
          }
        }
        var didWarnStateUpdateForUnmountedComponent = {};
        function warnNoop(publicInstance, callerName) {
          {
            var _constructor = publicInstance.constructor;
            var componentName = _constructor && (_constructor.displayName || _constructor.name) || "ReactClass";
            var warningKey = componentName + "." + callerName;
            if (didWarnStateUpdateForUnmountedComponent[warningKey]) {
              return;
            }
            error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, componentName);
            didWarnStateUpdateForUnmountedComponent[warningKey] = true;
          }
        }
        var ReactNoopUpdateQueue = {
          /**
           * Checks whether or not this composite component is mounted.
           * @param {ReactClass} publicInstance The instance we want to test.
           * @return {boolean} True if mounted, false otherwise.
           * @protected
           * @final
           */
          isMounted: function(publicInstance) {
            return false;
          },
          /**
           * Forces an update. This should only be invoked when it is known with
           * certainty that we are **not** in a DOM transaction.
           *
           * You may want to call this when you know that some deeper aspect of the
           * component's state has changed but `setState` was not called.
           *
           * This will not invoke `shouldComponentUpdate`, but it will invoke
           * `componentWillUpdate` and `componentDidUpdate`.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {?function} callback Called after component is updated.
           * @param {?string} callerName name of the calling function in the public API.
           * @internal
           */
          enqueueForceUpdate: function(publicInstance, callback, callerName) {
            warnNoop(publicInstance, "forceUpdate");
          },
          /**
           * Replaces all of the state. Always use this or `setState` to mutate state.
           * You should treat `this.state` as immutable.
           *
           * There is no guarantee that `this.state` will be immediately updated, so
           * accessing `this.state` after calling this method may return the old value.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {object} completeState Next state.
           * @param {?function} callback Called after component is updated.
           * @param {?string} callerName name of the calling function in the public API.
           * @internal
           */
          enqueueReplaceState: function(publicInstance, completeState, callback, callerName) {
            warnNoop(publicInstance, "replaceState");
          },
          /**
           * Sets a subset of the state. This only exists because _pendingState is
           * internal. This provides a merging strategy that is not available to deep
           * properties which is confusing. TODO: Expose pendingState or don't use it
           * during the merge.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {object} partialState Next partial state to be merged with state.
           * @param {?function} callback Called after component is updated.
           * @param {?string} Name of the calling function in the public API.
           * @internal
           */
          enqueueSetState: function(publicInstance, partialState, callback, callerName) {
            warnNoop(publicInstance, "setState");
          }
        };
        var assign = Object.assign;
        var emptyObject = {};
        {
          Object.freeze(emptyObject);
        }
        function Component(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        Component.prototype.isReactComponent = {};
        Component.prototype.setState = function(partialState, callback) {
          if (typeof partialState !== "object" && typeof partialState !== "function" && partialState != null) {
            throw new Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
          }
          this.updater.enqueueSetState(this, partialState, callback, "setState");
        };
        Component.prototype.forceUpdate = function(callback) {
          this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
        };
        {
          var deprecatedAPIs = {
            isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
            replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
          };
          var defineDeprecationWarning = function(methodName, info) {
            Object.defineProperty(Component.prototype, methodName, {
              get: function() {
                warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
                return void 0;
              }
            });
          };
          for (var fnName in deprecatedAPIs) {
            if (deprecatedAPIs.hasOwnProperty(fnName)) {
              defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
            }
          }
        }
        function ComponentDummy() {
        }
        ComponentDummy.prototype = Component.prototype;
        function PureComponent(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
        pureComponentPrototype.constructor = PureComponent;
        assign(pureComponentPrototype, Component.prototype);
        pureComponentPrototype.isPureReactComponent = true;
        function createRef() {
          var refObject = {
            current: null
          };
          {
            Object.seal(refObject);
          }
          return refObject;
        }
        var isArrayImpl = Array.isArray;
        function isArray(a) {
          return isArrayImpl(a);
        }
        function typeName(value) {
          {
            var hasToStringTag = typeof Symbol === "function" && Symbol.toStringTag;
            var type = hasToStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            return type;
          }
        }
        function willCoercionThrow(value) {
          {
            try {
              testStringCoercion(value);
              return false;
            } catch (e) {
              return true;
            }
          }
        }
        function testStringCoercion(value) {
          return "" + value;
        }
        function checkKeyStringCoercion(value) {
          {
            if (willCoercionThrow(value)) {
              error("The provided key is an unsupported type %s. This value must be coerced to a string before before using it here.", typeName(value));
              return testStringCoercion(value);
            }
          }
        }
        function getWrappedName(outerType, innerType, wrapperName) {
          var displayName = outerType.displayName;
          if (displayName) {
            return displayName;
          }
          var functionName = innerType.displayName || innerType.name || "";
          return functionName !== "" ? wrapperName + "(" + functionName + ")" : wrapperName;
        }
        function getContextName(type) {
          return type.displayName || "Context";
        }
        function getComponentNameFromType(type) {
          if (type == null) {
            return null;
          }
          {
            if (typeof type.tag === "number") {
              error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue.");
            }
          }
          if (typeof type === "function") {
            return type.displayName || type.name || null;
          }
          if (typeof type === "string") {
            return type;
          }
          switch (type) {
            case REACT_FRAGMENT_TYPE:
              return "Fragment";
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_PROFILER_TYPE:
              return "Profiler";
            case REACT_STRICT_MODE_TYPE:
              return "StrictMode";
            case REACT_SUSPENSE_TYPE:
              return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
              return "SuspenseList";
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_CONTEXT_TYPE:
                var context = type;
                return getContextName(context) + ".Consumer";
              case REACT_PROVIDER_TYPE:
                var provider = type;
                return getContextName(provider._context) + ".Provider";
              case REACT_FORWARD_REF_TYPE:
                return getWrappedName(type, type.render, "ForwardRef");
              case REACT_MEMO_TYPE:
                var outerName = type.displayName || null;
                if (outerName !== null) {
                  return outerName;
                }
                return getComponentNameFromType(type.type) || "Memo";
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return getComponentNameFromType(init(payload));
                } catch (x) {
                  return null;
                }
              }
            }
          }
          return null;
        }
        var hasOwnProperty = Object.prototype.hasOwnProperty;
        var RESERVED_PROPS = {
          key: true,
          ref: true,
          __self: true,
          __source: true
        };
        var specialPropKeyWarningShown, specialPropRefWarningShown, didWarnAboutStringRefs;
        {
          didWarnAboutStringRefs = {};
        }
        function hasValidRef(config) {
          {
            if (hasOwnProperty.call(config, "ref")) {
              var getter = Object.getOwnPropertyDescriptor(config, "ref").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.ref !== void 0;
        }
        function hasValidKey(config) {
          {
            if (hasOwnProperty.call(config, "key")) {
              var getter = Object.getOwnPropertyDescriptor(config, "key").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.key !== void 0;
        }
        function defineKeyPropWarningGetter(props, displayName) {
          var warnAboutAccessingKey = function() {
            {
              if (!specialPropKeyWarningShown) {
                specialPropKeyWarningShown = true;
                error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            }
          };
          warnAboutAccessingKey.isReactWarning = true;
          Object.defineProperty(props, "key", {
            get: warnAboutAccessingKey,
            configurable: true
          });
        }
        function defineRefPropWarningGetter(props, displayName) {
          var warnAboutAccessingRef = function() {
            {
              if (!specialPropRefWarningShown) {
                specialPropRefWarningShown = true;
                error("%s: `ref` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            }
          };
          warnAboutAccessingRef.isReactWarning = true;
          Object.defineProperty(props, "ref", {
            get: warnAboutAccessingRef,
            configurable: true
          });
        }
        function warnIfStringRefCannotBeAutoConverted(config) {
          {
            if (typeof config.ref === "string" && ReactCurrentOwner.current && config.__self && ReactCurrentOwner.current.stateNode !== config.__self) {
              var componentName = getComponentNameFromType(ReactCurrentOwner.current.type);
              if (!didWarnAboutStringRefs[componentName]) {
                error('Component "%s" contains the string ref "%s". Support for string refs will be removed in a future major release. This case cannot be automatically converted to an arrow function. We ask you to manually fix this case by using useRef() or createRef() instead. Learn more about using refs safely here: https://reactjs.org/link/strict-mode-string-ref', componentName, config.ref);
                didWarnAboutStringRefs[componentName] = true;
              }
            }
          }
        }
        var ReactElement = function(type, key, ref, self, source, owner, props) {
          var element = {
            // This tag allows us to uniquely identify this as a React Element
            $$typeof: REACT_ELEMENT_TYPE,
            // Built-in properties that belong on the element
            type,
            key,
            ref,
            props,
            // Record the component responsible for creating this element.
            _owner: owner
          };
          {
            element._store = {};
            Object.defineProperty(element._store, "validated", {
              configurable: false,
              enumerable: false,
              writable: true,
              value: false
            });
            Object.defineProperty(element, "_self", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: self
            });
            Object.defineProperty(element, "_source", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: source
            });
            if (Object.freeze) {
              Object.freeze(element.props);
              Object.freeze(element);
            }
          }
          return element;
        };
        function createElement(type, config, children) {
          var propName;
          var props = {};
          var key = null;
          var ref = null;
          var self = null;
          var source = null;
          if (config != null) {
            if (hasValidRef(config)) {
              ref = config.ref;
              {
                warnIfStringRefCannotBeAutoConverted(config);
              }
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            self = config.__self === void 0 ? null : config.__self;
            source = config.__source === void 0 ? null : config.__source;
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                props[propName] = config[propName];
              }
            }
          }
          var childrenLength = arguments.length - 2;
          if (childrenLength === 1) {
            props.children = children;
          } else if (childrenLength > 1) {
            var childArray = Array(childrenLength);
            for (var i = 0; i < childrenLength; i++) {
              childArray[i] = arguments[i + 2];
            }
            {
              if (Object.freeze) {
                Object.freeze(childArray);
              }
            }
            props.children = childArray;
          }
          if (type && type.defaultProps) {
            var defaultProps = type.defaultProps;
            for (propName in defaultProps) {
              if (props[propName] === void 0) {
                props[propName] = defaultProps[propName];
              }
            }
          }
          {
            if (key || ref) {
              var displayName = typeof type === "function" ? type.displayName || type.name || "Unknown" : type;
              if (key) {
                defineKeyPropWarningGetter(props, displayName);
              }
              if (ref) {
                defineRefPropWarningGetter(props, displayName);
              }
            }
          }
          return ReactElement(type, key, ref, self, source, ReactCurrentOwner.current, props);
        }
        function cloneAndReplaceKey(oldElement, newKey) {
          var newElement = ReactElement(oldElement.type, newKey, oldElement.ref, oldElement._self, oldElement._source, oldElement._owner, oldElement.props);
          return newElement;
        }
        function cloneElement(element, config, children) {
          if (element === null || element === void 0) {
            throw new Error("React.cloneElement(...): The argument must be a React element, but you passed " + element + ".");
          }
          var propName;
          var props = assign({}, element.props);
          var key = element.key;
          var ref = element.ref;
          var self = element._self;
          var source = element._source;
          var owner = element._owner;
          if (config != null) {
            if (hasValidRef(config)) {
              ref = config.ref;
              owner = ReactCurrentOwner.current;
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            var defaultProps;
            if (element.type && element.type.defaultProps) {
              defaultProps = element.type.defaultProps;
            }
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                if (config[propName] === void 0 && defaultProps !== void 0) {
                  props[propName] = defaultProps[propName];
                } else {
                  props[propName] = config[propName];
                }
              }
            }
          }
          var childrenLength = arguments.length - 2;
          if (childrenLength === 1) {
            props.children = children;
          } else if (childrenLength > 1) {
            var childArray = Array(childrenLength);
            for (var i = 0; i < childrenLength; i++) {
              childArray[i] = arguments[i + 2];
            }
            props.children = childArray;
          }
          return ReactElement(element.type, key, ref, self, source, owner, props);
        }
        function isValidElement(object) {
          return typeof object === "object" && object !== null && object.$$typeof === REACT_ELEMENT_TYPE;
        }
        var SEPARATOR = ".";
        var SUBSEPARATOR = ":";
        function escape(key) {
          var escapeRegex = /[=:]/g;
          var escaperLookup = {
            "=": "=0",
            ":": "=2"
          };
          var escapedString = key.replace(escapeRegex, function(match) {
            return escaperLookup[match];
          });
          return "$" + escapedString;
        }
        var didWarnAboutMaps = false;
        var userProvidedKeyEscapeRegex = /\/+/g;
        function escapeUserProvidedKey(text) {
          return text.replace(userProvidedKeyEscapeRegex, "$&/");
        }
        function getElementKey(element, index) {
          if (typeof element === "object" && element !== null && element.key != null) {
            {
              checkKeyStringCoercion(element.key);
            }
            return escape("" + element.key);
          }
          return index.toString(36);
        }
        function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
          var type = typeof children;
          if (type === "undefined" || type === "boolean") {
            children = null;
          }
          var invokeCallback = false;
          if (children === null) {
            invokeCallback = true;
          } else {
            switch (type) {
              case "string":
              case "number":
                invokeCallback = true;
                break;
              case "object":
                switch (children.$$typeof) {
                  case REACT_ELEMENT_TYPE:
                  case REACT_PORTAL_TYPE:
                    invokeCallback = true;
                }
            }
          }
          if (invokeCallback) {
            var _child = children;
            var mappedChild = callback(_child);
            var childKey = nameSoFar === "" ? SEPARATOR + getElementKey(_child, 0) : nameSoFar;
            if (isArray(mappedChild)) {
              var escapedChildKey = "";
              if (childKey != null) {
                escapedChildKey = escapeUserProvidedKey(childKey) + "/";
              }
              mapIntoArray(mappedChild, array, escapedChildKey, "", function(c) {
                return c;
              });
            } else if (mappedChild != null) {
              if (isValidElement(mappedChild)) {
                {
                  if (mappedChild.key && (!_child || _child.key !== mappedChild.key)) {
                    checkKeyStringCoercion(mappedChild.key);
                  }
                }
                mappedChild = cloneAndReplaceKey(
                  mappedChild,
                  // Keep both the (mapped) and old keys if they differ, just as
                  // traverseAllChildren used to do for objects as children
                  escapedPrefix + // $FlowFixMe Flow incorrectly thinks React.Portal doesn't have a key
                  (mappedChild.key && (!_child || _child.key !== mappedChild.key) ? (
                    // $FlowFixMe Flow incorrectly thinks existing element's key can be a number
                    // eslint-disable-next-line react-internal/safe-string-coercion
                    escapeUserProvidedKey("" + mappedChild.key) + "/"
                  ) : "") + childKey
                );
              }
              array.push(mappedChild);
            }
            return 1;
          }
          var child;
          var nextName;
          var subtreeCount = 0;
          var nextNamePrefix = nameSoFar === "" ? SEPARATOR : nameSoFar + SUBSEPARATOR;
          if (isArray(children)) {
            for (var i = 0; i < children.length; i++) {
              child = children[i];
              nextName = nextNamePrefix + getElementKey(child, i);
              subtreeCount += mapIntoArray(child, array, escapedPrefix, nextName, callback);
            }
          } else {
            var iteratorFn = getIteratorFn(children);
            if (typeof iteratorFn === "function") {
              var iterableChildren = children;
              {
                if (iteratorFn === iterableChildren.entries) {
                  if (!didWarnAboutMaps) {
                    warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead.");
                  }
                  didWarnAboutMaps = true;
                }
              }
              var iterator = iteratorFn.call(iterableChildren);
              var step;
              var ii = 0;
              while (!(step = iterator.next()).done) {
                child = step.value;
                nextName = nextNamePrefix + getElementKey(child, ii++);
                subtreeCount += mapIntoArray(child, array, escapedPrefix, nextName, callback);
              }
            } else if (type === "object") {
              var childrenString = String(children);
              throw new Error("Objects are not valid as a React child (found: " + (childrenString === "[object Object]" ? "object with keys {" + Object.keys(children).join(", ") + "}" : childrenString) + "). If you meant to render a collection of children, use an array instead.");
            }
          }
          return subtreeCount;
        }
        function mapChildren(children, func, context) {
          if (children == null) {
            return children;
          }
          var result = [];
          var count3 = 0;
          mapIntoArray(children, result, "", "", function(child) {
            return func.call(context, child, count3++);
          });
          return result;
        }
        function countChildren(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        }
        function forEachChildren(children, forEachFunc, forEachContext) {
          mapChildren(children, function() {
            forEachFunc.apply(this, arguments);
          }, forEachContext);
        }
        function toArray(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        }
        function onlyChild(children) {
          if (!isValidElement(children)) {
            throw new Error("React.Children.only expected to receive a single React element child.");
          }
          return children;
        }
        function createContext2(defaultValue) {
          var context = {
            $$typeof: REACT_CONTEXT_TYPE,
            // As a workaround to support multiple concurrent renderers, we categorize
            // some renderers as primary and others as secondary. We only expect
            // there to be two concurrent renderers at most: React Native (primary) and
            // Fabric (secondary); React DOM (primary) and React ART (secondary).
            // Secondary renderers store their context values on separate fields.
            _currentValue: defaultValue,
            _currentValue2: defaultValue,
            // Used to track how many concurrent renderers this context currently
            // supports within in a single renderer. Such as parallel server rendering.
            _threadCount: 0,
            // These are circular
            Provider: null,
            Consumer: null,
            // Add these to use same hidden class in VM as ServerContext
            _defaultValue: null,
            _globalName: null
          };
          context.Provider = {
            $$typeof: REACT_PROVIDER_TYPE,
            _context: context
          };
          var hasWarnedAboutUsingNestedContextConsumers = false;
          var hasWarnedAboutUsingConsumerProvider = false;
          var hasWarnedAboutDisplayNameOnConsumer = false;
          {
            var Consumer = {
              $$typeof: REACT_CONTEXT_TYPE,
              _context: context
            };
            Object.defineProperties(Consumer, {
              Provider: {
                get: function() {
                  if (!hasWarnedAboutUsingConsumerProvider) {
                    hasWarnedAboutUsingConsumerProvider = true;
                    error("Rendering <Context.Consumer.Provider> is not supported and will be removed in a future major release. Did you mean to render <Context.Provider> instead?");
                  }
                  return context.Provider;
                },
                set: function(_Provider) {
                  context.Provider = _Provider;
                }
              },
              _currentValue: {
                get: function() {
                  return context._currentValue;
                },
                set: function(_currentValue) {
                  context._currentValue = _currentValue;
                }
              },
              _currentValue2: {
                get: function() {
                  return context._currentValue2;
                },
                set: function(_currentValue2) {
                  context._currentValue2 = _currentValue2;
                }
              },
              _threadCount: {
                get: function() {
                  return context._threadCount;
                },
                set: function(_threadCount) {
                  context._threadCount = _threadCount;
                }
              },
              Consumer: {
                get: function() {
                  if (!hasWarnedAboutUsingNestedContextConsumers) {
                    hasWarnedAboutUsingNestedContextConsumers = true;
                    error("Rendering <Context.Consumer.Consumer> is not supported and will be removed in a future major release. Did you mean to render <Context.Consumer> instead?");
                  }
                  return context.Consumer;
                }
              },
              displayName: {
                get: function() {
                  return context.displayName;
                },
                set: function(displayName) {
                  if (!hasWarnedAboutDisplayNameOnConsumer) {
                    warn("Setting `displayName` on Context.Consumer has no effect. You should set it directly on the context with Context.displayName = '%s'.", displayName);
                    hasWarnedAboutDisplayNameOnConsumer = true;
                  }
                }
              }
            });
            context.Consumer = Consumer;
          }
          {
            context._currentRenderer = null;
            context._currentRenderer2 = null;
          }
          return context;
        }
        var Uninitialized = -1;
        var Pending = 0;
        var Resolved = 1;
        var Rejected = 2;
        function lazyInitializer(payload) {
          if (payload._status === Uninitialized) {
            var ctor = payload._result;
            var thenable = ctor();
            thenable.then(function(moduleObject2) {
              if (payload._status === Pending || payload._status === Uninitialized) {
                var resolved = payload;
                resolved._status = Resolved;
                resolved._result = moduleObject2;
              }
            }, function(error2) {
              if (payload._status === Pending || payload._status === Uninitialized) {
                var rejected = payload;
                rejected._status = Rejected;
                rejected._result = error2;
              }
            });
            if (payload._status === Uninitialized) {
              var pending = payload;
              pending._status = Pending;
              pending._result = thenable;
            }
          }
          if (payload._status === Resolved) {
            var moduleObject = payload._result;
            {
              if (moduleObject === void 0) {
                error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", moduleObject);
              }
            }
            {
              if (!("default" in moduleObject)) {
                error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", moduleObject);
              }
            }
            return moduleObject.default;
          } else {
            throw payload._result;
          }
        }
        function lazy(ctor) {
          var payload = {
            // We use these fields to store the result.
            _status: Uninitialized,
            _result: ctor
          };
          var lazyType = {
            $$typeof: REACT_LAZY_TYPE,
            _payload: payload,
            _init: lazyInitializer
          };
          {
            var defaultProps;
            var propTypes;
            Object.defineProperties(lazyType, {
              defaultProps: {
                configurable: true,
                get: function() {
                  return defaultProps;
                },
                set: function(newDefaultProps) {
                  error("React.lazy(...): It is not supported to assign `defaultProps` to a lazy component import. Either specify them where the component is defined, or create a wrapping component around it.");
                  defaultProps = newDefaultProps;
                  Object.defineProperty(lazyType, "defaultProps", {
                    enumerable: true
                  });
                }
              },
              propTypes: {
                configurable: true,
                get: function() {
                  return propTypes;
                },
                set: function(newPropTypes) {
                  error("React.lazy(...): It is not supported to assign `propTypes` to a lazy component import. Either specify them where the component is defined, or create a wrapping component around it.");
                  propTypes = newPropTypes;
                  Object.defineProperty(lazyType, "propTypes", {
                    enumerable: true
                  });
                }
              }
            });
          }
          return lazyType;
        }
        function forwardRef(render) {
          {
            if (render != null && render.$$typeof === REACT_MEMO_TYPE) {
              error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).");
            } else if (typeof render !== "function") {
              error("forwardRef requires a render function but was given %s.", render === null ? "null" : typeof render);
            } else {
              if (render.length !== 0 && render.length !== 2) {
                error("forwardRef render functions accept exactly two parameters: props and ref. %s", render.length === 1 ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
              }
            }
            if (render != null) {
              if (render.defaultProps != null || render.propTypes != null) {
                error("forwardRef render functions do not support propTypes or defaultProps. Did you accidentally pass a React component?");
              }
            }
          }
          var elementType = {
            $$typeof: REACT_FORWARD_REF_TYPE,
            render
          };
          {
            var ownName;
            Object.defineProperty(elementType, "displayName", {
              enumerable: false,
              configurable: true,
              get: function() {
                return ownName;
              },
              set: function(name) {
                ownName = name;
                if (!render.name && !render.displayName) {
                  render.displayName = name;
                }
              }
            });
          }
          return elementType;
        }
        var REACT_MODULE_REFERENCE;
        {
          REACT_MODULE_REFERENCE = Symbol.for("react.module.reference");
        }
        function isValidElementType(type) {
          if (typeof type === "string" || typeof type === "function") {
            return true;
          }
          if (type === REACT_FRAGMENT_TYPE || type === REACT_PROFILER_TYPE || enableDebugTracing || type === REACT_STRICT_MODE_TYPE || type === REACT_SUSPENSE_TYPE || type === REACT_SUSPENSE_LIST_TYPE || enableLegacyHidden || type === REACT_OFFSCREEN_TYPE || enableScopeAPI || enableCacheElement || enableTransitionTracing) {
            return true;
          }
          if (typeof type === "object" && type !== null) {
            if (type.$$typeof === REACT_LAZY_TYPE || type.$$typeof === REACT_MEMO_TYPE || type.$$typeof === REACT_PROVIDER_TYPE || type.$$typeof === REACT_CONTEXT_TYPE || type.$$typeof === REACT_FORWARD_REF_TYPE || // This needs to include all possible module reference object
            // types supported by any Flight configuration anywhere since
            // we don't know which Flight build this will end up being used
            // with.
            type.$$typeof === REACT_MODULE_REFERENCE || type.getModuleId !== void 0) {
              return true;
            }
          }
          return false;
        }
        function memo(type, compare) {
          {
            if (!isValidElementType(type)) {
              error("memo: The first argument must be a component. Instead received: %s", type === null ? "null" : typeof type);
            }
          }
          var elementType = {
            $$typeof: REACT_MEMO_TYPE,
            type,
            compare: compare === void 0 ? null : compare
          };
          {
            var ownName;
            Object.defineProperty(elementType, "displayName", {
              enumerable: false,
              configurable: true,
              get: function() {
                return ownName;
              },
              set: function(name) {
                ownName = name;
                if (!type.name && !type.displayName) {
                  type.displayName = name;
                }
              }
            });
          }
          return elementType;
        }
        function resolveDispatcher() {
          var dispatcher = ReactCurrentDispatcher.current;
          {
            if (dispatcher === null) {
              error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://reactjs.org/link/invalid-hook-call for tips about how to debug and fix this problem.");
            }
          }
          return dispatcher;
        }
        function useContext2(Context) {
          var dispatcher = resolveDispatcher();
          {
            if (Context._context !== void 0) {
              var realContext = Context._context;
              if (realContext.Consumer === Context) {
                error("Calling useContext(Context.Consumer) is not supported, may cause bugs, and will be removed in a future major release. Did you mean to call useContext(Context) instead?");
              } else if (realContext.Provider === Context) {
                error("Calling useContext(Context.Provider) is not supported. Did you mean to call useContext(Context) instead?");
              }
            }
          }
          return dispatcher.useContext(Context);
        }
        function useState(initialState) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useState(initialState);
        }
        function useReducer(reducer, initialArg, init) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useReducer(reducer, initialArg, init);
        }
        function useRef2(initialValue) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useRef(initialValue);
        }
        function useEffect2(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useEffect(create, deps);
        }
        function useInsertionEffect(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useInsertionEffect(create, deps);
        }
        function useLayoutEffect(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useLayoutEffect(create, deps);
        }
        function useCallback(callback, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useCallback(callback, deps);
        }
        function useMemo2(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useMemo(create, deps);
        }
        function useImperativeHandle(ref, create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useImperativeHandle(ref, create, deps);
        }
        function useDebugValue(value, formatterFn) {
          {
            var dispatcher = resolveDispatcher();
            return dispatcher.useDebugValue(value, formatterFn);
          }
        }
        function useTransition() {
          var dispatcher = resolveDispatcher();
          return dispatcher.useTransition();
        }
        function useDeferredValue(value) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useDeferredValue(value);
        }
        function useId() {
          var dispatcher = resolveDispatcher();
          return dispatcher.useId();
        }
        function useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
        }
        var disabledDepth = 0;
        var prevLog;
        var prevInfo;
        var prevWarn;
        var prevError;
        var prevGroup;
        var prevGroupCollapsed;
        var prevGroupEnd;
        function disabledLog() {
        }
        disabledLog.__reactDisabledLog = true;
        function disableLogs() {
          {
            if (disabledDepth === 0) {
              prevLog = console.log;
              prevInfo = console.info;
              prevWarn = console.warn;
              prevError = console.error;
              prevGroup = console.group;
              prevGroupCollapsed = console.groupCollapsed;
              prevGroupEnd = console.groupEnd;
              var props = {
                configurable: true,
                enumerable: true,
                value: disabledLog,
                writable: true
              };
              Object.defineProperties(console, {
                info: props,
                log: props,
                warn: props,
                error: props,
                group: props,
                groupCollapsed: props,
                groupEnd: props
              });
            }
            disabledDepth++;
          }
        }
        function reenableLogs() {
          {
            disabledDepth--;
            if (disabledDepth === 0) {
              var props = {
                configurable: true,
                enumerable: true,
                writable: true
              };
              Object.defineProperties(console, {
                log: assign({}, props, {
                  value: prevLog
                }),
                info: assign({}, props, {
                  value: prevInfo
                }),
                warn: assign({}, props, {
                  value: prevWarn
                }),
                error: assign({}, props, {
                  value: prevError
                }),
                group: assign({}, props, {
                  value: prevGroup
                }),
                groupCollapsed: assign({}, props, {
                  value: prevGroupCollapsed
                }),
                groupEnd: assign({}, props, {
                  value: prevGroupEnd
                })
              });
            }
            if (disabledDepth < 0) {
              error("disabledDepth fell below zero. This is a bug in React. Please file an issue.");
            }
          }
        }
        var ReactCurrentDispatcher$1 = ReactSharedInternals.ReactCurrentDispatcher;
        var prefix;
        function describeBuiltInComponentFrame(name, source, ownerFn) {
          {
            if (prefix === void 0) {
              try {
                throw Error();
              } catch (x) {
                var match = x.stack.trim().match(/\n( *(at )?)/);
                prefix = match && match[1] || "";
              }
            }
            return "\n" + prefix + name;
          }
        }
        var reentry = false;
        var componentFrameCache;
        {
          var PossiblyWeakMap = typeof WeakMap === "function" ? WeakMap : Map;
          componentFrameCache = new PossiblyWeakMap();
        }
        function describeNativeComponentFrame(fn, construct) {
          if (!fn || reentry) {
            return "";
          }
          {
            var frame = componentFrameCache.get(fn);
            if (frame !== void 0) {
              return frame;
            }
          }
          var control;
          reentry = true;
          var previousPrepareStackTrace = Error.prepareStackTrace;
          Error.prepareStackTrace = void 0;
          var previousDispatcher;
          {
            previousDispatcher = ReactCurrentDispatcher$1.current;
            ReactCurrentDispatcher$1.current = null;
            disableLogs();
          }
          try {
            if (construct) {
              var Fake = function() {
                throw Error();
              };
              Object.defineProperty(Fake.prototype, "props", {
                set: function() {
                  throw Error();
                }
              });
              if (typeof Reflect === "object" && Reflect.construct) {
                try {
                  Reflect.construct(Fake, []);
                } catch (x) {
                  control = x;
                }
                Reflect.construct(fn, [], Fake);
              } else {
                try {
                  Fake.call();
                } catch (x) {
                  control = x;
                }
                fn.call(Fake.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (x) {
                control = x;
              }
              fn();
            }
          } catch (sample) {
            if (sample && control && typeof sample.stack === "string") {
              var sampleLines = sample.stack.split("\n");
              var controlLines = control.stack.split("\n");
              var s = sampleLines.length - 1;
              var c = controlLines.length - 1;
              while (s >= 1 && c >= 0 && sampleLines[s] !== controlLines[c]) {
                c--;
              }
              for (; s >= 1 && c >= 0; s--, c--) {
                if (sampleLines[s] !== controlLines[c]) {
                  if (s !== 1 || c !== 1) {
                    do {
                      s--;
                      c--;
                      if (c < 0 || sampleLines[s] !== controlLines[c]) {
                        var _frame = "\n" + sampleLines[s].replace(" at new ", " at ");
                        if (fn.displayName && _frame.includes("<anonymous>")) {
                          _frame = _frame.replace("<anonymous>", fn.displayName);
                        }
                        {
                          if (typeof fn === "function") {
                            componentFrameCache.set(fn, _frame);
                          }
                        }
                        return _frame;
                      }
                    } while (s >= 1 && c >= 0);
                  }
                  break;
                }
              }
            }
          } finally {
            reentry = false;
            {
              ReactCurrentDispatcher$1.current = previousDispatcher;
              reenableLogs();
            }
            Error.prepareStackTrace = previousPrepareStackTrace;
          }
          var name = fn ? fn.displayName || fn.name : "";
          var syntheticFrame = name ? describeBuiltInComponentFrame(name) : "";
          {
            if (typeof fn === "function") {
              componentFrameCache.set(fn, syntheticFrame);
            }
          }
          return syntheticFrame;
        }
        function describeFunctionComponentFrame(fn, source, ownerFn) {
          {
            return describeNativeComponentFrame(fn, false);
          }
        }
        function shouldConstruct(Component2) {
          var prototype = Component2.prototype;
          return !!(prototype && prototype.isReactComponent);
        }
        function describeUnknownElementTypeFrameInDEV(type, source, ownerFn) {
          if (type == null) {
            return "";
          }
          if (typeof type === "function") {
            {
              return describeNativeComponentFrame(type, shouldConstruct(type));
            }
          }
          if (typeof type === "string") {
            return describeBuiltInComponentFrame(type);
          }
          switch (type) {
            case REACT_SUSPENSE_TYPE:
              return describeBuiltInComponentFrame("Suspense");
            case REACT_SUSPENSE_LIST_TYPE:
              return describeBuiltInComponentFrame("SuspenseList");
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_FORWARD_REF_TYPE:
                return describeFunctionComponentFrame(type.render);
              case REACT_MEMO_TYPE:
                return describeUnknownElementTypeFrameInDEV(type.type, source, ownerFn);
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return describeUnknownElementTypeFrameInDEV(init(payload), source, ownerFn);
                } catch (x) {
                }
              }
            }
          }
          return "";
        }
        var loggedTypeFailures = {};
        var ReactDebugCurrentFrame$1 = ReactSharedInternals.ReactDebugCurrentFrame;
        function setCurrentlyValidatingElement(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              ReactDebugCurrentFrame$1.setExtraStackFrame(stack);
            } else {
              ReactDebugCurrentFrame$1.setExtraStackFrame(null);
            }
          }
        }
        function checkPropTypes(typeSpecs, values, location, componentName, element) {
          {
            var has = Function.call.bind(hasOwnProperty);
            for (var typeSpecName in typeSpecs) {
              if (has(typeSpecs, typeSpecName)) {
                var error$1 = void 0;
                try {
                  if (typeof typeSpecs[typeSpecName] !== "function") {
                    var err = Error((componentName || "React class") + ": " + location + " type `" + typeSpecName + "` is invalid; it must be a function, usually from the `prop-types` package, but received `" + typeof typeSpecs[typeSpecName] + "`.This often happens because of typos such as `PropTypes.function` instead of `PropTypes.func`.");
                    err.name = "Invariant Violation";
                    throw err;
                  }
                  error$1 = typeSpecs[typeSpecName](values, typeSpecName, componentName, location, null, "SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED");
                } catch (ex) {
                  error$1 = ex;
                }
                if (error$1 && !(error$1 instanceof Error)) {
                  setCurrentlyValidatingElement(element);
                  error("%s: type specification of %s `%s` is invalid; the type checker function must return `null` or an `Error` but returned a %s. You may have forgotten to pass an argument to the type checker creator (arrayOf, instanceOf, objectOf, oneOf, oneOfType, and shape all require an argument).", componentName || "React class", location, typeSpecName, typeof error$1);
                  setCurrentlyValidatingElement(null);
                }
                if (error$1 instanceof Error && !(error$1.message in loggedTypeFailures)) {
                  loggedTypeFailures[error$1.message] = true;
                  setCurrentlyValidatingElement(element);
                  error("Failed %s type: %s", location, error$1.message);
                  setCurrentlyValidatingElement(null);
                }
              }
            }
          }
        }
        function setCurrentlyValidatingElement$1(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              setExtraStackFrame(stack);
            } else {
              setExtraStackFrame(null);
            }
          }
        }
        var propTypesMisspellWarningShown;
        {
          propTypesMisspellWarningShown = false;
        }
        function getDeclarationErrorAddendum() {
          if (ReactCurrentOwner.current) {
            var name = getComponentNameFromType(ReactCurrentOwner.current.type);
            if (name) {
              return "\n\nCheck the render method of `" + name + "`.";
            }
          }
          return "";
        }
        function getSourceInfoErrorAddendum(source) {
          if (source !== void 0) {
            var fileName = source.fileName.replace(/^.*[\\\/]/, "");
            var lineNumber = source.lineNumber;
            return "\n\nCheck your code at " + fileName + ":" + lineNumber + ".";
          }
          return "";
        }
        function getSourceInfoErrorAddendumForProps(elementProps) {
          if (elementProps !== null && elementProps !== void 0) {
            return getSourceInfoErrorAddendum(elementProps.__source);
          }
          return "";
        }
        var ownerHasKeyUseWarning = {};
        function getCurrentComponentErrorInfo(parentType) {
          var info = getDeclarationErrorAddendum();
          if (!info) {
            var parentName = typeof parentType === "string" ? parentType : parentType.displayName || parentType.name;
            if (parentName) {
              info = "\n\nCheck the top-level render call using <" + parentName + ">.";
            }
          }
          return info;
        }
        function validateExplicitKey(element, parentType) {
          if (!element._store || element._store.validated || element.key != null) {
            return;
          }
          element._store.validated = true;
          var currentComponentErrorInfo = getCurrentComponentErrorInfo(parentType);
          if (ownerHasKeyUseWarning[currentComponentErrorInfo]) {
            return;
          }
          ownerHasKeyUseWarning[currentComponentErrorInfo] = true;
          var childOwner = "";
          if (element && element._owner && element._owner !== ReactCurrentOwner.current) {
            childOwner = " It was passed a child from " + getComponentNameFromType(element._owner.type) + ".";
          }
          {
            setCurrentlyValidatingElement$1(element);
            error('Each child in a list should have a unique "key" prop.%s%s See https://reactjs.org/link/warning-keys for more information.', currentComponentErrorInfo, childOwner);
            setCurrentlyValidatingElement$1(null);
          }
        }
        function validateChildKeys(node, parentType) {
          if (typeof node !== "object") {
            return;
          }
          if (isArray(node)) {
            for (var i = 0; i < node.length; i++) {
              var child = node[i];
              if (isValidElement(child)) {
                validateExplicitKey(child, parentType);
              }
            }
          } else if (isValidElement(node)) {
            if (node._store) {
              node._store.validated = true;
            }
          } else if (node) {
            var iteratorFn = getIteratorFn(node);
            if (typeof iteratorFn === "function") {
              if (iteratorFn !== node.entries) {
                var iterator = iteratorFn.call(node);
                var step;
                while (!(step = iterator.next()).done) {
                  if (isValidElement(step.value)) {
                    validateExplicitKey(step.value, parentType);
                  }
                }
              }
            }
          }
        }
        function validatePropTypes(element) {
          {
            var type = element.type;
            if (type === null || type === void 0 || typeof type === "string") {
              return;
            }
            var propTypes;
            if (typeof type === "function") {
              propTypes = type.propTypes;
            } else if (typeof type === "object" && (type.$$typeof === REACT_FORWARD_REF_TYPE || // Note: Memo only checks outer props here.
            // Inner props are checked in the reconciler.
            type.$$typeof === REACT_MEMO_TYPE)) {
              propTypes = type.propTypes;
            } else {
              return;
            }
            if (propTypes) {
              var name = getComponentNameFromType(type);
              checkPropTypes(propTypes, element.props, "prop", name, element);
            } else if (type.PropTypes !== void 0 && !propTypesMisspellWarningShown) {
              propTypesMisspellWarningShown = true;
              var _name = getComponentNameFromType(type);
              error("Component %s declared `PropTypes` instead of `propTypes`. Did you misspell the property assignment?", _name || "Unknown");
            }
            if (typeof type.getDefaultProps === "function" && !type.getDefaultProps.isReactClassApproved) {
              error("getDefaultProps is only used on classic React.createClass definitions. Use a static property named `defaultProps` instead.");
            }
          }
        }
        function validateFragmentProps(fragment) {
          {
            var keys = Object.keys(fragment.props);
            for (var i = 0; i < keys.length; i++) {
              var key = keys[i];
              if (key !== "children" && key !== "key") {
                setCurrentlyValidatingElement$1(fragment);
                error("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key` and `children` props.", key);
                setCurrentlyValidatingElement$1(null);
                break;
              }
            }
            if (fragment.ref !== null) {
              setCurrentlyValidatingElement$1(fragment);
              error("Invalid attribute `ref` supplied to `React.Fragment`.");
              setCurrentlyValidatingElement$1(null);
            }
          }
        }
        function createElementWithValidation(type, props, children) {
          var validType = isValidElementType(type);
          if (!validType) {
            var info = "";
            if (type === void 0 || typeof type === "object" && type !== null && Object.keys(type).length === 0) {
              info += " You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";
            }
            var sourceInfo = getSourceInfoErrorAddendumForProps(props);
            if (sourceInfo) {
              info += sourceInfo;
            } else {
              info += getDeclarationErrorAddendum();
            }
            var typeString;
            if (type === null) {
              typeString = "null";
            } else if (isArray(type)) {
              typeString = "array";
            } else if (type !== void 0 && type.$$typeof === REACT_ELEMENT_TYPE) {
              typeString = "<" + (getComponentNameFromType(type.type) || "Unknown") + " />";
              info = " Did you accidentally export a JSX literal instead of a component?";
            } else {
              typeString = typeof type;
            }
            {
              error("React.createElement: type is invalid -- expected a string (for built-in components) or a class/function (for composite components) but got: %s.%s", typeString, info);
            }
          }
          var element = createElement.apply(this, arguments);
          if (element == null) {
            return element;
          }
          if (validType) {
            for (var i = 2; i < arguments.length; i++) {
              validateChildKeys(arguments[i], type);
            }
          }
          if (type === REACT_FRAGMENT_TYPE) {
            validateFragmentProps(element);
          } else {
            validatePropTypes(element);
          }
          return element;
        }
        var didWarnAboutDeprecatedCreateFactory = false;
        function createFactoryWithValidation(type) {
          var validatedFactory = createElementWithValidation.bind(null, type);
          validatedFactory.type = type;
          {
            if (!didWarnAboutDeprecatedCreateFactory) {
              didWarnAboutDeprecatedCreateFactory = true;
              warn("React.createFactory() is deprecated and will be removed in a future major release. Consider using JSX or use React.createElement() directly instead.");
            }
            Object.defineProperty(validatedFactory, "type", {
              enumerable: false,
              get: function() {
                warn("Factory.type is deprecated. Access the class directly before passing it to createFactory.");
                Object.defineProperty(this, "type", {
                  value: type
                });
                return type;
              }
            });
          }
          return validatedFactory;
        }
        function cloneElementWithValidation(element, props, children) {
          var newElement = cloneElement.apply(this, arguments);
          for (var i = 2; i < arguments.length; i++) {
            validateChildKeys(arguments[i], newElement.type);
          }
          validatePropTypes(newElement);
          return newElement;
        }
        function startTransition(scope, options) {
          var prevTransition = ReactCurrentBatchConfig.transition;
          ReactCurrentBatchConfig.transition = {};
          var currentTransition = ReactCurrentBatchConfig.transition;
          {
            ReactCurrentBatchConfig.transition._updatedFibers = /* @__PURE__ */ new Set();
          }
          try {
            scope();
          } finally {
            ReactCurrentBatchConfig.transition = prevTransition;
            {
              if (prevTransition === null && currentTransition._updatedFibers) {
                var updatedFibersCount = currentTransition._updatedFibers.size;
                if (updatedFibersCount > 10) {
                  warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.");
                }
                currentTransition._updatedFibers.clear();
              }
            }
          }
        }
        var didWarnAboutMessageChannel = false;
        var enqueueTaskImpl = null;
        function enqueueTask(task) {
          if (enqueueTaskImpl === null) {
            try {
              var requireString = ("require" + Math.random()).slice(0, 7);
              var nodeRequire = module2 && module2[requireString];
              enqueueTaskImpl = nodeRequire.call(module2, "timers").setImmediate;
            } catch (_err) {
              enqueueTaskImpl = function(callback) {
                {
                  if (didWarnAboutMessageChannel === false) {
                    didWarnAboutMessageChannel = true;
                    if (typeof MessageChannel === "undefined") {
                      error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning.");
                    }
                  }
                }
                var channel = new MessageChannel();
                channel.port1.onmessage = callback;
                channel.port2.postMessage(void 0);
              };
            }
          }
          return enqueueTaskImpl(task);
        }
        var actScopeDepth = 0;
        var didWarnNoAwaitAct = false;
        function act(callback) {
          {
            var prevActScopeDepth = actScopeDepth;
            actScopeDepth++;
            if (ReactCurrentActQueue.current === null) {
              ReactCurrentActQueue.current = [];
            }
            var prevIsBatchingLegacy = ReactCurrentActQueue.isBatchingLegacy;
            var result;
            try {
              ReactCurrentActQueue.isBatchingLegacy = true;
              result = callback();
              if (!prevIsBatchingLegacy && ReactCurrentActQueue.didScheduleLegacyUpdate) {
                var queue = ReactCurrentActQueue.current;
                if (queue !== null) {
                  ReactCurrentActQueue.didScheduleLegacyUpdate = false;
                  flushActQueue(queue);
                }
              }
            } catch (error2) {
              popActScope(prevActScopeDepth);
              throw error2;
            } finally {
              ReactCurrentActQueue.isBatchingLegacy = prevIsBatchingLegacy;
            }
            if (result !== null && typeof result === "object" && typeof result.then === "function") {
              var thenableResult = result;
              var wasAwaited = false;
              var thenable = {
                then: function(resolve2, reject) {
                  wasAwaited = true;
                  thenableResult.then(function(returnValue2) {
                    popActScope(prevActScopeDepth);
                    if (actScopeDepth === 0) {
                      recursivelyFlushAsyncActWork(returnValue2, resolve2, reject);
                    } else {
                      resolve2(returnValue2);
                    }
                  }, function(error2) {
                    popActScope(prevActScopeDepth);
                    reject(error2);
                  });
                }
              };
              {
                if (!didWarnNoAwaitAct && typeof Promise !== "undefined") {
                  Promise.resolve().then(function() {
                  }).then(function() {
                    if (!wasAwaited) {
                      didWarnNoAwaitAct = true;
                      error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);");
                    }
                  });
                }
              }
              return thenable;
            } else {
              var returnValue = result;
              popActScope(prevActScopeDepth);
              if (actScopeDepth === 0) {
                var _queue = ReactCurrentActQueue.current;
                if (_queue !== null) {
                  flushActQueue(_queue);
                  ReactCurrentActQueue.current = null;
                }
                var _thenable = {
                  then: function(resolve2, reject) {
                    if (ReactCurrentActQueue.current === null) {
                      ReactCurrentActQueue.current = [];
                      recursivelyFlushAsyncActWork(returnValue, resolve2, reject);
                    } else {
                      resolve2(returnValue);
                    }
                  }
                };
                return _thenable;
              } else {
                var _thenable2 = {
                  then: function(resolve2, reject) {
                    resolve2(returnValue);
                  }
                };
                return _thenable2;
              }
            }
          }
        }
        function popActScope(prevActScopeDepth) {
          {
            if (prevActScopeDepth !== actScopeDepth - 1) {
              error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
            }
            actScopeDepth = prevActScopeDepth;
          }
        }
        function recursivelyFlushAsyncActWork(returnValue, resolve2, reject) {
          {
            var queue = ReactCurrentActQueue.current;
            if (queue !== null) {
              try {
                flushActQueue(queue);
                enqueueTask(function() {
                  if (queue.length === 0) {
                    ReactCurrentActQueue.current = null;
                    resolve2(returnValue);
                  } else {
                    recursivelyFlushAsyncActWork(returnValue, resolve2, reject);
                  }
                });
              } catch (error2) {
                reject(error2);
              }
            } else {
              resolve2(returnValue);
            }
          }
        }
        var isFlushing = false;
        function flushActQueue(queue) {
          {
            if (!isFlushing) {
              isFlushing = true;
              var i = 0;
              try {
                for (; i < queue.length; i++) {
                  var callback = queue[i];
                  do {
                    callback = callback(true);
                  } while (callback !== null);
                }
                queue.length = 0;
              } catch (error2) {
                queue = queue.slice(i + 1);
                throw error2;
              } finally {
                isFlushing = false;
              }
            }
          }
        }
        var createElement$1 = createElementWithValidation;
        var cloneElement$1 = cloneElementWithValidation;
        var createFactory = createFactoryWithValidation;
        var Children = {
          map: mapChildren,
          forEach: forEachChildren,
          count: countChildren,
          toArray,
          only: onlyChild
        };
        exports2.Children = Children;
        exports2.Component = Component;
        exports2.Fragment = REACT_FRAGMENT_TYPE;
        exports2.Profiler = REACT_PROFILER_TYPE;
        exports2.PureComponent = PureComponent;
        exports2.StrictMode = REACT_STRICT_MODE_TYPE;
        exports2.Suspense = REACT_SUSPENSE_TYPE;
        exports2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = ReactSharedInternals;
        exports2.act = act;
        exports2.cloneElement = cloneElement$1;
        exports2.createContext = createContext2;
        exports2.createElement = createElement$1;
        exports2.createFactory = createFactory;
        exports2.createRef = createRef;
        exports2.forwardRef = forwardRef;
        exports2.isValidElement = isValidElement;
        exports2.lazy = lazy;
        exports2.memo = memo;
        exports2.startTransition = startTransition;
        exports2.unstable_act = act;
        exports2.useCallback = useCallback;
        exports2.useContext = useContext2;
        exports2.useDebugValue = useDebugValue;
        exports2.useDeferredValue = useDeferredValue;
        exports2.useEffect = useEffect2;
        exports2.useId = useId;
        exports2.useImperativeHandle = useImperativeHandle;
        exports2.useInsertionEffect = useInsertionEffect;
        exports2.useLayoutEffect = useLayoutEffect;
        exports2.useMemo = useMemo2;
        exports2.useReducer = useReducer;
        exports2.useRef = useRef2;
        exports2.useState = useState;
        exports2.useSyncExternalStore = useSyncExternalStore;
        exports2.useTransition = useTransition;
        exports2.version = ReactVersion;
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ !== "undefined" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop === "function") {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(new Error());
        }
      })();
    }
  }
});

// 1.Frontend/node_modules/react/index.js
var require_react = __commonJS({
  "1.Frontend/node_modules/react/index.js"(exports2, module2) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module2.exports = require_react_production_min();
    } else {
      module2.exports = require_react_development();
    }
  }
});

// 1.Frontend/node_modules/react/cjs/react-jsx-runtime.production.min.js
var require_react_jsx_runtime_production_min = __commonJS({
  "1.Frontend/node_modules/react/cjs/react-jsx-runtime.production.min.js"(exports2) {
    "use strict";
    var f = require_react();
    var k = Symbol.for("react.element");
    var l = Symbol.for("react.fragment");
    var m = Object.prototype.hasOwnProperty;
    var n = f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner;
    var p = { key: true, ref: true, __self: true, __source: true };
    function q(c, a, g) {
      var b, d = {}, e = null, h = null;
      void 0 !== g && (e = "" + g);
      void 0 !== a.key && (e = "" + a.key);
      void 0 !== a.ref && (h = a.ref);
      for (b in a) m.call(a, b) && !p.hasOwnProperty(b) && (d[b] = a[b]);
      if (c && c.defaultProps) for (b in a = c.defaultProps, a) void 0 === d[b] && (d[b] = a[b]);
      return { $$typeof: k, type: c, key: e, ref: h, props: d, _owner: n.current };
    }
    exports2.Fragment = l;
    exports2.jsx = q;
    exports2.jsxs = q;
  }
});

// 1.Frontend/node_modules/react/cjs/react-jsx-runtime.development.js
var require_react_jsx_runtime_development = __commonJS({
  "1.Frontend/node_modules/react/cjs/react-jsx-runtime.development.js"(exports2) {
    "use strict";
    if (process.env.NODE_ENV !== "production") {
      (function() {
        "use strict";
        var React2 = require_react();
        var REACT_ELEMENT_TYPE = Symbol.for("react.element");
        var REACT_PORTAL_TYPE = Symbol.for("react.portal");
        var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
        var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
        var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
        var REACT_PROVIDER_TYPE = Symbol.for("react.provider");
        var REACT_CONTEXT_TYPE = Symbol.for("react.context");
        var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
        var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
        var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
        var REACT_MEMO_TYPE = Symbol.for("react.memo");
        var REACT_LAZY_TYPE = Symbol.for("react.lazy");
        var REACT_OFFSCREEN_TYPE = Symbol.for("react.offscreen");
        var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
        var FAUX_ITERATOR_SYMBOL = "@@iterator";
        function getIteratorFn(maybeIterable) {
          if (maybeIterable === null || typeof maybeIterable !== "object") {
            return null;
          }
          var maybeIterator = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable[FAUX_ITERATOR_SYMBOL];
          if (typeof maybeIterator === "function") {
            return maybeIterator;
          }
          return null;
        }
        var ReactSharedInternals = React2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
        function error(format) {
          {
            {
              for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
                args[_key2 - 1] = arguments[_key2];
              }
              printWarning("error", format, args);
            }
          }
        }
        function printWarning(level, format, args) {
          {
            var ReactDebugCurrentFrame2 = ReactSharedInternals.ReactDebugCurrentFrame;
            var stack = ReactDebugCurrentFrame2.getStackAddendum();
            if (stack !== "") {
              format += "%s";
              args = args.concat([stack]);
            }
            var argsWithFormat = args.map(function(item) {
              return String(item);
            });
            argsWithFormat.unshift("Warning: " + format);
            Function.prototype.apply.call(console[level], console, argsWithFormat);
          }
        }
        var enableScopeAPI = false;
        var enableCacheElement = false;
        var enableTransitionTracing = false;
        var enableLegacyHidden = false;
        var enableDebugTracing = false;
        var REACT_MODULE_REFERENCE;
        {
          REACT_MODULE_REFERENCE = Symbol.for("react.module.reference");
        }
        function isValidElementType(type) {
          if (typeof type === "string" || typeof type === "function") {
            return true;
          }
          if (type === REACT_FRAGMENT_TYPE || type === REACT_PROFILER_TYPE || enableDebugTracing || type === REACT_STRICT_MODE_TYPE || type === REACT_SUSPENSE_TYPE || type === REACT_SUSPENSE_LIST_TYPE || enableLegacyHidden || type === REACT_OFFSCREEN_TYPE || enableScopeAPI || enableCacheElement || enableTransitionTracing) {
            return true;
          }
          if (typeof type === "object" && type !== null) {
            if (type.$$typeof === REACT_LAZY_TYPE || type.$$typeof === REACT_MEMO_TYPE || type.$$typeof === REACT_PROVIDER_TYPE || type.$$typeof === REACT_CONTEXT_TYPE || type.$$typeof === REACT_FORWARD_REF_TYPE || // This needs to include all possible module reference object
            // types supported by any Flight configuration anywhere since
            // we don't know which Flight build this will end up being used
            // with.
            type.$$typeof === REACT_MODULE_REFERENCE || type.getModuleId !== void 0) {
              return true;
            }
          }
          return false;
        }
        function getWrappedName(outerType, innerType, wrapperName) {
          var displayName = outerType.displayName;
          if (displayName) {
            return displayName;
          }
          var functionName = innerType.displayName || innerType.name || "";
          return functionName !== "" ? wrapperName + "(" + functionName + ")" : wrapperName;
        }
        function getContextName(type) {
          return type.displayName || "Context";
        }
        function getComponentNameFromType(type) {
          if (type == null) {
            return null;
          }
          {
            if (typeof type.tag === "number") {
              error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue.");
            }
          }
          if (typeof type === "function") {
            return type.displayName || type.name || null;
          }
          if (typeof type === "string") {
            return type;
          }
          switch (type) {
            case REACT_FRAGMENT_TYPE:
              return "Fragment";
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_PROFILER_TYPE:
              return "Profiler";
            case REACT_STRICT_MODE_TYPE:
              return "StrictMode";
            case REACT_SUSPENSE_TYPE:
              return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
              return "SuspenseList";
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_CONTEXT_TYPE:
                var context = type;
                return getContextName(context) + ".Consumer";
              case REACT_PROVIDER_TYPE:
                var provider = type;
                return getContextName(provider._context) + ".Provider";
              case REACT_FORWARD_REF_TYPE:
                return getWrappedName(type, type.render, "ForwardRef");
              case REACT_MEMO_TYPE:
                var outerName = type.displayName || null;
                if (outerName !== null) {
                  return outerName;
                }
                return getComponentNameFromType(type.type) || "Memo";
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return getComponentNameFromType(init(payload));
                } catch (x) {
                  return null;
                }
              }
            }
          }
          return null;
        }
        var assign = Object.assign;
        var disabledDepth = 0;
        var prevLog;
        var prevInfo;
        var prevWarn;
        var prevError;
        var prevGroup;
        var prevGroupCollapsed;
        var prevGroupEnd;
        function disabledLog() {
        }
        disabledLog.__reactDisabledLog = true;
        function disableLogs() {
          {
            if (disabledDepth === 0) {
              prevLog = console.log;
              prevInfo = console.info;
              prevWarn = console.warn;
              prevError = console.error;
              prevGroup = console.group;
              prevGroupCollapsed = console.groupCollapsed;
              prevGroupEnd = console.groupEnd;
              var props = {
                configurable: true,
                enumerable: true,
                value: disabledLog,
                writable: true
              };
              Object.defineProperties(console, {
                info: props,
                log: props,
                warn: props,
                error: props,
                group: props,
                groupCollapsed: props,
                groupEnd: props
              });
            }
            disabledDepth++;
          }
        }
        function reenableLogs() {
          {
            disabledDepth--;
            if (disabledDepth === 0) {
              var props = {
                configurable: true,
                enumerable: true,
                writable: true
              };
              Object.defineProperties(console, {
                log: assign({}, props, {
                  value: prevLog
                }),
                info: assign({}, props, {
                  value: prevInfo
                }),
                warn: assign({}, props, {
                  value: prevWarn
                }),
                error: assign({}, props, {
                  value: prevError
                }),
                group: assign({}, props, {
                  value: prevGroup
                }),
                groupCollapsed: assign({}, props, {
                  value: prevGroupCollapsed
                }),
                groupEnd: assign({}, props, {
                  value: prevGroupEnd
                })
              });
            }
            if (disabledDepth < 0) {
              error("disabledDepth fell below zero. This is a bug in React. Please file an issue.");
            }
          }
        }
        var ReactCurrentDispatcher = ReactSharedInternals.ReactCurrentDispatcher;
        var prefix;
        function describeBuiltInComponentFrame(name, source, ownerFn) {
          {
            if (prefix === void 0) {
              try {
                throw Error();
              } catch (x) {
                var match = x.stack.trim().match(/\n( *(at )?)/);
                prefix = match && match[1] || "";
              }
            }
            return "\n" + prefix + name;
          }
        }
        var reentry = false;
        var componentFrameCache;
        {
          var PossiblyWeakMap = typeof WeakMap === "function" ? WeakMap : Map;
          componentFrameCache = new PossiblyWeakMap();
        }
        function describeNativeComponentFrame(fn, construct) {
          if (!fn || reentry) {
            return "";
          }
          {
            var frame = componentFrameCache.get(fn);
            if (frame !== void 0) {
              return frame;
            }
          }
          var control;
          reentry = true;
          var previousPrepareStackTrace = Error.prepareStackTrace;
          Error.prepareStackTrace = void 0;
          var previousDispatcher;
          {
            previousDispatcher = ReactCurrentDispatcher.current;
            ReactCurrentDispatcher.current = null;
            disableLogs();
          }
          try {
            if (construct) {
              var Fake = function() {
                throw Error();
              };
              Object.defineProperty(Fake.prototype, "props", {
                set: function() {
                  throw Error();
                }
              });
              if (typeof Reflect === "object" && Reflect.construct) {
                try {
                  Reflect.construct(Fake, []);
                } catch (x) {
                  control = x;
                }
                Reflect.construct(fn, [], Fake);
              } else {
                try {
                  Fake.call();
                } catch (x) {
                  control = x;
                }
                fn.call(Fake.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (x) {
                control = x;
              }
              fn();
            }
          } catch (sample) {
            if (sample && control && typeof sample.stack === "string") {
              var sampleLines = sample.stack.split("\n");
              var controlLines = control.stack.split("\n");
              var s = sampleLines.length - 1;
              var c = controlLines.length - 1;
              while (s >= 1 && c >= 0 && sampleLines[s] !== controlLines[c]) {
                c--;
              }
              for (; s >= 1 && c >= 0; s--, c--) {
                if (sampleLines[s] !== controlLines[c]) {
                  if (s !== 1 || c !== 1) {
                    do {
                      s--;
                      c--;
                      if (c < 0 || sampleLines[s] !== controlLines[c]) {
                        var _frame = "\n" + sampleLines[s].replace(" at new ", " at ");
                        if (fn.displayName && _frame.includes("<anonymous>")) {
                          _frame = _frame.replace("<anonymous>", fn.displayName);
                        }
                        {
                          if (typeof fn === "function") {
                            componentFrameCache.set(fn, _frame);
                          }
                        }
                        return _frame;
                      }
                    } while (s >= 1 && c >= 0);
                  }
                  break;
                }
              }
            }
          } finally {
            reentry = false;
            {
              ReactCurrentDispatcher.current = previousDispatcher;
              reenableLogs();
            }
            Error.prepareStackTrace = previousPrepareStackTrace;
          }
          var name = fn ? fn.displayName || fn.name : "";
          var syntheticFrame = name ? describeBuiltInComponentFrame(name) : "";
          {
            if (typeof fn === "function") {
              componentFrameCache.set(fn, syntheticFrame);
            }
          }
          return syntheticFrame;
        }
        function describeFunctionComponentFrame(fn, source, ownerFn) {
          {
            return describeNativeComponentFrame(fn, false);
          }
        }
        function shouldConstruct(Component) {
          var prototype = Component.prototype;
          return !!(prototype && prototype.isReactComponent);
        }
        function describeUnknownElementTypeFrameInDEV(type, source, ownerFn) {
          if (type == null) {
            return "";
          }
          if (typeof type === "function") {
            {
              return describeNativeComponentFrame(type, shouldConstruct(type));
            }
          }
          if (typeof type === "string") {
            return describeBuiltInComponentFrame(type);
          }
          switch (type) {
            case REACT_SUSPENSE_TYPE:
              return describeBuiltInComponentFrame("Suspense");
            case REACT_SUSPENSE_LIST_TYPE:
              return describeBuiltInComponentFrame("SuspenseList");
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_FORWARD_REF_TYPE:
                return describeFunctionComponentFrame(type.render);
              case REACT_MEMO_TYPE:
                return describeUnknownElementTypeFrameInDEV(type.type, source, ownerFn);
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return describeUnknownElementTypeFrameInDEV(init(payload), source, ownerFn);
                } catch (x) {
                }
              }
            }
          }
          return "";
        }
        var hasOwnProperty = Object.prototype.hasOwnProperty;
        var loggedTypeFailures = {};
        var ReactDebugCurrentFrame = ReactSharedInternals.ReactDebugCurrentFrame;
        function setCurrentlyValidatingElement(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              ReactDebugCurrentFrame.setExtraStackFrame(stack);
            } else {
              ReactDebugCurrentFrame.setExtraStackFrame(null);
            }
          }
        }
        function checkPropTypes(typeSpecs, values, location, componentName, element) {
          {
            var has = Function.call.bind(hasOwnProperty);
            for (var typeSpecName in typeSpecs) {
              if (has(typeSpecs, typeSpecName)) {
                var error$1 = void 0;
                try {
                  if (typeof typeSpecs[typeSpecName] !== "function") {
                    var err = Error((componentName || "React class") + ": " + location + " type `" + typeSpecName + "` is invalid; it must be a function, usually from the `prop-types` package, but received `" + typeof typeSpecs[typeSpecName] + "`.This often happens because of typos such as `PropTypes.function` instead of `PropTypes.func`.");
                    err.name = "Invariant Violation";
                    throw err;
                  }
                  error$1 = typeSpecs[typeSpecName](values, typeSpecName, componentName, location, null, "SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED");
                } catch (ex) {
                  error$1 = ex;
                }
                if (error$1 && !(error$1 instanceof Error)) {
                  setCurrentlyValidatingElement(element);
                  error("%s: type specification of %s `%s` is invalid; the type checker function must return `null` or an `Error` but returned a %s. You may have forgotten to pass an argument to the type checker creator (arrayOf, instanceOf, objectOf, oneOf, oneOfType, and shape all require an argument).", componentName || "React class", location, typeSpecName, typeof error$1);
                  setCurrentlyValidatingElement(null);
                }
                if (error$1 instanceof Error && !(error$1.message in loggedTypeFailures)) {
                  loggedTypeFailures[error$1.message] = true;
                  setCurrentlyValidatingElement(element);
                  error("Failed %s type: %s", location, error$1.message);
                  setCurrentlyValidatingElement(null);
                }
              }
            }
          }
        }
        var isArrayImpl = Array.isArray;
        function isArray(a) {
          return isArrayImpl(a);
        }
        function typeName(value) {
          {
            var hasToStringTag = typeof Symbol === "function" && Symbol.toStringTag;
            var type = hasToStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            return type;
          }
        }
        function willCoercionThrow(value) {
          {
            try {
              testStringCoercion(value);
              return false;
            } catch (e) {
              return true;
            }
          }
        }
        function testStringCoercion(value) {
          return "" + value;
        }
        function checkKeyStringCoercion(value) {
          {
            if (willCoercionThrow(value)) {
              error("The provided key is an unsupported type %s. This value must be coerced to a string before before using it here.", typeName(value));
              return testStringCoercion(value);
            }
          }
        }
        var ReactCurrentOwner = ReactSharedInternals.ReactCurrentOwner;
        var RESERVED_PROPS = {
          key: true,
          ref: true,
          __self: true,
          __source: true
        };
        var specialPropKeyWarningShown;
        var specialPropRefWarningShown;
        var didWarnAboutStringRefs;
        {
          didWarnAboutStringRefs = {};
        }
        function hasValidRef(config) {
          {
            if (hasOwnProperty.call(config, "ref")) {
              var getter = Object.getOwnPropertyDescriptor(config, "ref").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.ref !== void 0;
        }
        function hasValidKey(config) {
          {
            if (hasOwnProperty.call(config, "key")) {
              var getter = Object.getOwnPropertyDescriptor(config, "key").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.key !== void 0;
        }
        function warnIfStringRefCannotBeAutoConverted(config, self) {
          {
            if (typeof config.ref === "string" && ReactCurrentOwner.current && self && ReactCurrentOwner.current.stateNode !== self) {
              var componentName = getComponentNameFromType(ReactCurrentOwner.current.type);
              if (!didWarnAboutStringRefs[componentName]) {
                error('Component "%s" contains the string ref "%s". Support for string refs will be removed in a future major release. This case cannot be automatically converted to an arrow function. We ask you to manually fix this case by using useRef() or createRef() instead. Learn more about using refs safely here: https://reactjs.org/link/strict-mode-string-ref', getComponentNameFromType(ReactCurrentOwner.current.type), config.ref);
                didWarnAboutStringRefs[componentName] = true;
              }
            }
          }
        }
        function defineKeyPropWarningGetter(props, displayName) {
          {
            var warnAboutAccessingKey = function() {
              if (!specialPropKeyWarningShown) {
                specialPropKeyWarningShown = true;
                error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            };
            warnAboutAccessingKey.isReactWarning = true;
            Object.defineProperty(props, "key", {
              get: warnAboutAccessingKey,
              configurable: true
            });
          }
        }
        function defineRefPropWarningGetter(props, displayName) {
          {
            var warnAboutAccessingRef = function() {
              if (!specialPropRefWarningShown) {
                specialPropRefWarningShown = true;
                error("%s: `ref` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            };
            warnAboutAccessingRef.isReactWarning = true;
            Object.defineProperty(props, "ref", {
              get: warnAboutAccessingRef,
              configurable: true
            });
          }
        }
        var ReactElement = function(type, key, ref, self, source, owner, props) {
          var element = {
            // This tag allows us to uniquely identify this as a React Element
            $$typeof: REACT_ELEMENT_TYPE,
            // Built-in properties that belong on the element
            type,
            key,
            ref,
            props,
            // Record the component responsible for creating this element.
            _owner: owner
          };
          {
            element._store = {};
            Object.defineProperty(element._store, "validated", {
              configurable: false,
              enumerable: false,
              writable: true,
              value: false
            });
            Object.defineProperty(element, "_self", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: self
            });
            Object.defineProperty(element, "_source", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: source
            });
            if (Object.freeze) {
              Object.freeze(element.props);
              Object.freeze(element);
            }
          }
          return element;
        };
        function jsxDEV(type, config, maybeKey, source, self) {
          {
            var propName;
            var props = {};
            var key = null;
            var ref = null;
            if (maybeKey !== void 0) {
              {
                checkKeyStringCoercion(maybeKey);
              }
              key = "" + maybeKey;
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            if (hasValidRef(config)) {
              ref = config.ref;
              warnIfStringRefCannotBeAutoConverted(config, self);
            }
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                props[propName] = config[propName];
              }
            }
            if (type && type.defaultProps) {
              var defaultProps = type.defaultProps;
              for (propName in defaultProps) {
                if (props[propName] === void 0) {
                  props[propName] = defaultProps[propName];
                }
              }
            }
            if (key || ref) {
              var displayName = typeof type === "function" ? type.displayName || type.name || "Unknown" : type;
              if (key) {
                defineKeyPropWarningGetter(props, displayName);
              }
              if (ref) {
                defineRefPropWarningGetter(props, displayName);
              }
            }
            return ReactElement(type, key, ref, self, source, ReactCurrentOwner.current, props);
          }
        }
        var ReactCurrentOwner$1 = ReactSharedInternals.ReactCurrentOwner;
        var ReactDebugCurrentFrame$1 = ReactSharedInternals.ReactDebugCurrentFrame;
        function setCurrentlyValidatingElement$1(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              ReactDebugCurrentFrame$1.setExtraStackFrame(stack);
            } else {
              ReactDebugCurrentFrame$1.setExtraStackFrame(null);
            }
          }
        }
        var propTypesMisspellWarningShown;
        {
          propTypesMisspellWarningShown = false;
        }
        function isValidElement(object) {
          {
            return typeof object === "object" && object !== null && object.$$typeof === REACT_ELEMENT_TYPE;
          }
        }
        function getDeclarationErrorAddendum() {
          {
            if (ReactCurrentOwner$1.current) {
              var name = getComponentNameFromType(ReactCurrentOwner$1.current.type);
              if (name) {
                return "\n\nCheck the render method of `" + name + "`.";
              }
            }
            return "";
          }
        }
        function getSourceInfoErrorAddendum(source) {
          {
            if (source !== void 0) {
              var fileName = source.fileName.replace(/^.*[\\\/]/, "");
              var lineNumber = source.lineNumber;
              return "\n\nCheck your code at " + fileName + ":" + lineNumber + ".";
            }
            return "";
          }
        }
        var ownerHasKeyUseWarning = {};
        function getCurrentComponentErrorInfo(parentType) {
          {
            var info = getDeclarationErrorAddendum();
            if (!info) {
              var parentName = typeof parentType === "string" ? parentType : parentType.displayName || parentType.name;
              if (parentName) {
                info = "\n\nCheck the top-level render call using <" + parentName + ">.";
              }
            }
            return info;
          }
        }
        function validateExplicitKey(element, parentType) {
          {
            if (!element._store || element._store.validated || element.key != null) {
              return;
            }
            element._store.validated = true;
            var currentComponentErrorInfo = getCurrentComponentErrorInfo(parentType);
            if (ownerHasKeyUseWarning[currentComponentErrorInfo]) {
              return;
            }
            ownerHasKeyUseWarning[currentComponentErrorInfo] = true;
            var childOwner = "";
            if (element && element._owner && element._owner !== ReactCurrentOwner$1.current) {
              childOwner = " It was passed a child from " + getComponentNameFromType(element._owner.type) + ".";
            }
            setCurrentlyValidatingElement$1(element);
            error('Each child in a list should have a unique "key" prop.%s%s See https://reactjs.org/link/warning-keys for more information.', currentComponentErrorInfo, childOwner);
            setCurrentlyValidatingElement$1(null);
          }
        }
        function validateChildKeys(node, parentType) {
          {
            if (typeof node !== "object") {
              return;
            }
            if (isArray(node)) {
              for (var i = 0; i < node.length; i++) {
                var child = node[i];
                if (isValidElement(child)) {
                  validateExplicitKey(child, parentType);
                }
              }
            } else if (isValidElement(node)) {
              if (node._store) {
                node._store.validated = true;
              }
            } else if (node) {
              var iteratorFn = getIteratorFn(node);
              if (typeof iteratorFn === "function") {
                if (iteratorFn !== node.entries) {
                  var iterator = iteratorFn.call(node);
                  var step;
                  while (!(step = iterator.next()).done) {
                    if (isValidElement(step.value)) {
                      validateExplicitKey(step.value, parentType);
                    }
                  }
                }
              }
            }
          }
        }
        function validatePropTypes(element) {
          {
            var type = element.type;
            if (type === null || type === void 0 || typeof type === "string") {
              return;
            }
            var propTypes;
            if (typeof type === "function") {
              propTypes = type.propTypes;
            } else if (typeof type === "object" && (type.$$typeof === REACT_FORWARD_REF_TYPE || // Note: Memo only checks outer props here.
            // Inner props are checked in the reconciler.
            type.$$typeof === REACT_MEMO_TYPE)) {
              propTypes = type.propTypes;
            } else {
              return;
            }
            if (propTypes) {
              var name = getComponentNameFromType(type);
              checkPropTypes(propTypes, element.props, "prop", name, element);
            } else if (type.PropTypes !== void 0 && !propTypesMisspellWarningShown) {
              propTypesMisspellWarningShown = true;
              var _name = getComponentNameFromType(type);
              error("Component %s declared `PropTypes` instead of `propTypes`. Did you misspell the property assignment?", _name || "Unknown");
            }
            if (typeof type.getDefaultProps === "function" && !type.getDefaultProps.isReactClassApproved) {
              error("getDefaultProps is only used on classic React.createClass definitions. Use a static property named `defaultProps` instead.");
            }
          }
        }
        function validateFragmentProps(fragment) {
          {
            var keys = Object.keys(fragment.props);
            for (var i = 0; i < keys.length; i++) {
              var key = keys[i];
              if (key !== "children" && key !== "key") {
                setCurrentlyValidatingElement$1(fragment);
                error("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key` and `children` props.", key);
                setCurrentlyValidatingElement$1(null);
                break;
              }
            }
            if (fragment.ref !== null) {
              setCurrentlyValidatingElement$1(fragment);
              error("Invalid attribute `ref` supplied to `React.Fragment`.");
              setCurrentlyValidatingElement$1(null);
            }
          }
        }
        var didWarnAboutKeySpread = {};
        function jsxWithValidation(type, props, key, isStaticChildren, source, self) {
          {
            var validType = isValidElementType(type);
            if (!validType) {
              var info = "";
              if (type === void 0 || typeof type === "object" && type !== null && Object.keys(type).length === 0) {
                info += " You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";
              }
              var sourceInfo = getSourceInfoErrorAddendum(source);
              if (sourceInfo) {
                info += sourceInfo;
              } else {
                info += getDeclarationErrorAddendum();
              }
              var typeString;
              if (type === null) {
                typeString = "null";
              } else if (isArray(type)) {
                typeString = "array";
              } else if (type !== void 0 && type.$$typeof === REACT_ELEMENT_TYPE) {
                typeString = "<" + (getComponentNameFromType(type.type) || "Unknown") + " />";
                info = " Did you accidentally export a JSX literal instead of a component?";
              } else {
                typeString = typeof type;
              }
              error("React.jsx: type is invalid -- expected a string (for built-in components) or a class/function (for composite components) but got: %s.%s", typeString, info);
            }
            var element = jsxDEV(type, props, key, source, self);
            if (element == null) {
              return element;
            }
            if (validType) {
              var children = props.children;
              if (children !== void 0) {
                if (isStaticChildren) {
                  if (isArray(children)) {
                    for (var i = 0; i < children.length; i++) {
                      validateChildKeys(children[i], type);
                    }
                    if (Object.freeze) {
                      Object.freeze(children);
                    }
                  } else {
                    error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");
                  }
                } else {
                  validateChildKeys(children, type);
                }
              }
            }
            {
              if (hasOwnProperty.call(props, "key")) {
                var componentName = getComponentNameFromType(type);
                var keys = Object.keys(props).filter(function(k) {
                  return k !== "key";
                });
                var beforeExample = keys.length > 0 ? "{key: someKey, " + keys.join(": ..., ") + ": ...}" : "{key: someKey}";
                if (!didWarnAboutKeySpread[componentName + beforeExample]) {
                  var afterExample = keys.length > 0 ? "{" + keys.join(": ..., ") + ": ...}" : "{}";
                  error('A props object containing a "key" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />', beforeExample, componentName, afterExample, componentName);
                  didWarnAboutKeySpread[componentName + beforeExample] = true;
                }
              }
            }
            if (type === REACT_FRAGMENT_TYPE) {
              validateFragmentProps(element);
            } else {
              validatePropTypes(element);
            }
            return element;
          }
        }
        function jsxWithValidationStatic(type, props, key) {
          {
            return jsxWithValidation(type, props, key, true);
          }
        }
        function jsxWithValidationDynamic(type, props, key) {
          {
            return jsxWithValidation(type, props, key, false);
          }
        }
        var jsx2 = jsxWithValidationDynamic;
        var jsxs = jsxWithValidationStatic;
        exports2.Fragment = REACT_FRAGMENT_TYPE;
        exports2.jsx = jsx2;
        exports2.jsxs = jsxs;
      })();
    }
  }
});

// 1.Frontend/node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "1.Frontend/node_modules/react/jsx-runtime.js"(exports2, module2) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module2.exports = require_react_jsx_runtime_production_min();
    } else {
      module2.exports = require_react_jsx_runtime_development();
    }
  }
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/assessment.test.ts
var import_node_test = __toESM(require("node:test"));
var import_strict = __toESM(require("node:assert/strict"));

// 1.Frontend/HOTS/src/features/cineva-campaigns/assessment.ts
var METRICS = ["likes", "comments", "shares", "saves", "reposts"];
var count = (value) => value !== null && Number.isFinite(value) && value >= 0;
function interactions(post2) {
  let total = 0;
  for (const key of METRICS) {
    const value = post2[key];
    if (!count(value)) return null;
    total += value;
  }
  return total;
}
function postEngagementRate(post2) {
  const total = interactions(post2);
  if (total === null || !count(post2.views) || post2.views <= 0) return null;
  return total / post2.views * 100;
}
function percentile(sorted, p) {
  if (!sorted.length) throw new Error("Data kosong.");
  const position = (sorted.length - 1) * p, low = Math.floor(position), high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}
function describe(values) {
  const data = values.filter((value) => typeof value === "number" && Number.isFinite(value)).sort((a, b) => a - b);
  if (!data.length) return null;
  const n = data.length, mean = data.reduce((sum, value) => sum + value, 0) / n;
  const sd = n < 2 ? null : Math.sqrt(data.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1));
  return { n, mean, median: percentile(data, 0.5), sd, min: data[0], max: data[n - 1], q1: percentile(data, 0.25), q3: percentile(data, 0.75) };
}
function histogram(values, edges) {
  if (edges.length < 2 || edges.some((edge, index) => index > 0 && edge <= edges[index - 1])) throw new Error("Batas bin harus naik ketat dan minimal dua.");
  const bins = edges.slice(0, -1).map((from, index) => ({ from, to: edges[index + 1], count: 0, label: `${from}\u2013${edges[index + 1]}` }));
  for (const value of values) {
    if (!Number.isFinite(value) || value < edges[0] || value > edges[edges.length - 1]) continue;
    const index = bins.findIndex((bin, i) => value >= bin.from && (value < bin.to || i === bins.length - 1));
    if (index >= 0) bins[index].count += 1;
  }
  return bins;
}
function bandFor(value, bands) {
  if (value === null || !bands?.length) return null;
  const found = [...bands].sort((a, b) => b.min - a.min).find((band) => value >= band.min);
  return found?.label ?? null;
}
var NEAR_RATIO = 0.75;
function goalProgress(goal, actual, nearRatio = NEAR_RATIO) {
  if (!Number.isFinite(goal.target) || goal.target <= 0) throw new Error("Target tujuan harus lebih dari 0.");
  if (actual === null || !Number.isFinite(actual)) return { goal, actual: null, ratio: null, status: "unavailable" };
  const ratio = actual / goal.target;
  return { goal, actual, ratio, status: ratio >= 1 ? "achieved" : ratio >= nearRatio ? "near" : "behind" };
}
function buildAssessment(posts, goals, bands) {
  const rows2 = posts.map((post2) => ({
    creatorKey: post2.creatorKey,
    creatorLabel: post2.creatorLabel,
    live: post2.live,
    views: count(post2.views) ? post2.views : null,
    interactions: interactions(post2),
    er: postEngagementRate(post2),
    ...post2.contentNote !== void 0 ? { contentNote: post2.contentNote } : {}
  }));
  const sum = (values) => {
    const usable = values.filter((value) => value !== null);
    return usable.length ? usable.reduce((a, b) => a + b, 0) : null;
  };
  const live = rows2.filter((row) => row.live), erValues = rows2.map((row) => row.er);
  const erStats = describe(erValues);
  const totals = { views: sum(rows2.map((row) => row.views)), interactions: sum(rows2.map((row) => row.interactions)), postsLive: live.length, creators: new Set(rows2.map((row) => row.creatorKey)).size };
  const completed = new Set(live.filter((row) => row.er !== null).map((row) => row.creatorKey)).size;
  const actualFor = {
    posts_live: totals.postsLive,
    total_views: totals.views,
    total_interactions: totals.interactions,
    avg_er: erStats?.mean ?? null,
    median_er: erStats?.median ?? null,
    creators_completed: completed
  };
  const bandLabels = bands?.length ? [...bands].sort((a, b) => b.min - a.min).map((band) => band.label) : null;
  const bandCounts = bandLabels ? [...bandLabels.map((label) => ({ label, count: rows2.filter((row) => bandFor(row.er, bands) === label).length })), { label: "Di bawah ambang", count: rows2.filter((row) => row.er !== null && bandFor(row.er, bands) === null).length }] : null;
  return {
    rows: rows2,
    views: describe(rows2.map((row) => row.views)),
    interactions: describe(rows2.map((row) => row.interactions)),
    er: erStats,
    totals,
    unavailable: { er: rows2.filter((row) => row.er === null).length, views: rows2.filter((row) => row.views === null).length },
    goals: goals.map((goal) => goalProgress(goal, actualFor[goal.metric])),
    bandCounts
  };
}
function formatNumber(value, digits = 2) {
  if (value === null || value === void 0 || !Number.isFinite(value)) return "belum tersedia";
  const [whole, fraction] = value.toFixed(digits).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${fraction ? `,${fraction}` : ""}`;
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/assessmentSample.ts
var rows = [
  // likes, comments, shares, saves, reposts, views, sheetEr
  [20, 4, 0, 0, 3, 244, 11.06557377],
  [21, 9, 0, 0, 7, 406, 9.113300493],
  [56, 0, 0, 0, 2, 1641, 3.534430225],
  [8, 0, 0, 0, 1, 190, 4.736842105],
  [15, 0, 0, 1, 2, 511, 3.522504892],
  [9, 0, 0, 0, 1, 191, 5.235602094],
  [18, 0, 0, 1, 0, 1538, 1.235370611],
  [10, 1, 0, 0, 0, 312, 3.525641026],
  [13, 0, 0, 0, 0, 225, 5.777777778],
  [11, 0, 0, 0, 0, 223, 4.932735426],
  [51, 2, 0, 1, 0, 1228, 4.397394137],
  [2, 1, 1, 1, 1, 118, 5.084745763],
  [21, 6, 1, 0, 2, 561, 5.347593583],
  [29, 14, 0, 0, 2, 967, 4.653567735],
  [18, 6, 3, 3, 8, 546, 6.95970696],
  [33, 1, 0, 0, 3, 792, 4.671717172],
  [46, 7, 0, 0, 9, 400, 15.5],
  [33, 12, 1, 0, 21, 151, 44.37086093],
  [3, 2, 2, 0, 2, 87, 10.34482759],
  [18, 3, 4, 2, 4, 141, 21.9858156]
];
var sampleSheetEr = rows.map((row) => row[6]);
var samplePosts = rows.map(([likes, comments, shares, saves, reposts, views], index) => ({
  creatorKey: `kreator-${index + 1}`,
  creatorLabel: `Kreator ${String(index + 1).padStart(2, "0")}`,
  live: true,
  likes,
  comments,
  shares,
  saves,
  reposts,
  views
}));
var sampleGoals = [
  { id: "g-posts", metric: "posts_live", target: 24, label: "Semua talent terpilih memposting" },
  { id: "g-views", metric: "total_views", target: 15e3, label: "Jangkauan total" },
  { id: "g-er", metric: "avg_er", target: 5, label: "Engagement di atas rata-rata kategori" },
  { id: "g-done", metric: "creators_completed", target: 20, label: "Kreator menuntaskan posting dan insight" }
];
var sampleBands = [{ label: "Awesome", min: 10 }, { label: "Baik", min: 3 }, { label: "Cukup", min: 0 }];

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/assessment.test.ts
var close = (a, b, tolerance = 1e-6) => import_strict.default.ok(a !== null && Math.abs(a - b) <= tolerance, `${a} vs ${b}`);
var post = (patch = {}) => ({ creatorKey: "a", creatorLabel: "Kreator 01", live: true, likes: 10, comments: 2, shares: 1, saves: 1, reposts: 0, views: 200, ...patch });
(0, import_node_test.default)("ER is views-based and matches every ER cached in the reference sheet", () => {
  import_strict.default.equal(samplePosts.length, 20);
  samplePosts.forEach((item, index) => close(postEngagementRate(item), sampleSheetEr[index]));
  close(postEngagementRate(post()), 7);
});
(0, import_node_test.default)("missing data is unavailable, never zero", () => {
  import_strict.default.equal(postEngagementRate(post({ views: 0 })), null);
  import_strict.default.equal(postEngagementRate(post({ views: null })), null);
  import_strict.default.equal(postEngagementRate(post({ saves: null })), null);
  import_strict.default.equal(interactions(post({ comments: null })), null);
  import_strict.default.equal(postEngagementRate(post({ likes: -1 })), null);
  import_strict.default.equal(postEngagementRate(post({ views: Number.NaN })), null);
  import_strict.default.equal(describe([]), null);
  import_strict.default.equal(describe([null, void 0, Number.NaN]), null);
});
(0, import_node_test.default)("descriptive statistics follow Excel/SPSS conventions", () => {
  const stats = describe([2, 4, 4, 4, 5, 5, 7, 9]);
  import_strict.default.equal(stats.n, 8);
  close(stats.mean, 5);
  close(stats.median, 4.5);
  close(stats.sd, Math.sqrt(32 / 7));
  import_strict.default.deepEqual([stats.min, stats.max, stats.q1, stats.q3], [2, 9, 4, 5.5]);
  import_strict.default.equal(describe([5]).sd, null, "one value has no sample deviation");
  close(percentile([1, 2, 3, 4], 0.5), 2.5);
  import_strict.default.throws(() => percentile([], 0.5));
  import_strict.default.deepEqual(describe([3, null, 1, 2]).n, 3, "null values are left out");
});
(0, import_node_test.default)("histogram uses fixed edges, includes the top edge in the last bin, and rejects bad edges", () => {
  const bins = histogram([0, 1, 5, 9.99, 10, 25, 44.4, 50], [0, 5, 10, 50]);
  import_strict.default.deepEqual(bins.map((bin) => bin.count), [2, 2, 4]);
  import_strict.default.deepEqual(histogram([-1, 60], [0, 10, 50]).map((bin) => bin.count), [0, 0], "out-of-range values are not counted");
  import_strict.default.throws(() => histogram([1], [0]));
  import_strict.default.throws(() => histogram([1], [0, 5, 5]));
});
(0, import_node_test.default)("engagement bands exist only when the admin sets thresholds", () => {
  import_strict.default.equal(bandFor(11, void 0), null);
  import_strict.default.equal(bandFor(11, []), null);
  import_strict.default.equal(bandFor(null, sampleBands), null);
  import_strict.default.equal(bandFor(11.06, sampleBands), "Awesome");
  import_strict.default.equal(bandFor(9.11, sampleBands), "Baik");
  import_strict.default.equal(bandFor(1.24, sampleBands), "Cukup");
  import_strict.default.equal(bandFor(1.24, [{ label: "Baik", min: 3 }]), null, "below every threshold stays uncategorised");
  import_strict.default.equal(bandFor(5, [{ label: "Cukup", min: 0 }, { label: "Awesome", min: 10 }, { label: "Baik", min: 3 }]), "Baik", "order of the bands does not matter");
});
(0, import_node_test.default)("goal progress separates achieved, near, behind, and unavailable", () => {
  const goal = { id: "g", metric: "total_views", target: 100 };
  import_strict.default.equal(goalProgress(goal, 100).status, "achieved");
  import_strict.default.equal(goalProgress(goal, 250).status, "achieved");
  import_strict.default.equal(goalProgress(goal, 75).status, "near");
  import_strict.default.equal(goalProgress(goal, 74.9).status, "behind");
  import_strict.default.equal(goalProgress(goal, 0).status, "behind");
  import_strict.default.deepEqual(goalProgress(goal, null), { goal, actual: null, ratio: null, status: "unavailable" });
  import_strict.default.equal(goalProgress(goal, 80, 0.9).status, "behind", "the near threshold is a parameter");
  import_strict.default.throws(() => goalProgress({ ...goal, target: 0 }, 1));
  import_strict.default.throws(() => goalProgress({ ...goal, target: Number.NaN }, 1));
});
(0, import_node_test.default)("assessment over the reference posts: totals, goals, bands, and unavailable counts", () => {
  const report = buildAssessment(samplePosts, sampleGoals, sampleBands);
  import_strict.default.equal(report.totals.postsLive, 20);
  import_strict.default.equal(report.totals.creators, 20);
  import_strict.default.equal(report.totals.views, samplePosts.reduce((sum, item) => sum + (item.views ?? 0), 0));
  close(report.er.mean, sampleSheetEr.reduce((sum, value) => sum + value, 0) / 20);
  const byId = Object.fromEntries(report.goals.map((result) => [result.goal.id, result]));
  import_strict.default.equal(byId["g-posts"].status, "near", "20 of 24 posts is 83%");
  import_strict.default.equal(byId["g-done"].status, "achieved");
  import_strict.default.equal(byId["g-views"].actual, report.totals.views);
  import_strict.default.equal(byId["g-views"].status, "behind", "about 11k views against the example target of 15k");
  import_strict.default.deepEqual(report.bandCounts, [{ label: "Awesome", count: 5 }, { label: "Baik", count: 14 }, { label: "Cukup", count: 1 }, { label: "Di bawah ambang", count: 0 }]);
  import_strict.default.deepEqual(report.unavailable, { er: 0, views: 0 });
  import_strict.default.equal(buildAssessment(samplePosts, sampleGoals).bandCounts, null, "no thresholds, no categories");
});
(0, import_node_test.default)("assessment keeps incomplete posts out of the statistics and says so", () => {
  const report = buildAssessment([post({ creatorKey: "a" }), post({ creatorKey: "b", views: 0 }), post({ creatorKey: "c", live: false, saves: null })], [
    { id: "er", metric: "avg_er", target: 5 },
    { id: "done", metric: "creators_completed", target: 3 },
    { id: "live", metric: "posts_live", target: 3 },
    { id: "none", metric: "median_er", target: 1 }
  ]);
  import_strict.default.equal(report.er.n, 1);
  import_strict.default.deepEqual(report.unavailable, { er: 2, views: 0 }, "zero views is a real value, only its ER is unavailable");
  import_strict.default.equal(report.goals.find((result) => result.goal.id === "done").actual, 1, "only a live post with a readable ER counts as completed");
  import_strict.default.equal(report.goals.find((result) => result.goal.id === "live").actual, 2);
  const empty = buildAssessment([], [{ id: "v", metric: "total_views", target: 10 }, { id: "p", metric: "posts_live", target: 10 }]);
  import_strict.default.equal(empty.goals[0].status, "unavailable", "no data is unavailable, not zero");
  import_strict.default.equal(empty.goals[1].actual, 0, "a count of posts is a real zero");
  import_strict.default.equal(empty.er, null);
});
(0, import_node_test.default)("numbers use Indonesian formatting and never print NaN", () => {
  import_strict.default.equal(formatNumber(11064.5678), "11.064,57");
  import_strict.default.equal(formatNumber(7, 0), "7");
  import_strict.default.equal(formatNumber(0.5, 1), "0,5");
  for (const bad of [null, void 0, Number.NaN, Infinity]) import_strict.default.equal(formatNumber(bad), "belum tersedia");
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/budget.test.ts
var import_node_test2 = __toESM(require("node:test"));
var import_strict2 = __toESM(require("node:assert/strict"));

// 1.Frontend/HOTS/src/features/cineva-campaigns/budgetModel.ts
var MAX_TARGET_TALENTS = 1e3;
var money = (value, min) => typeof value === "number" && Number.isSafeInteger(value) && value >= min;
function budgetCap(budget) {
  if (budget.capAmount !== void 0) return budget.capAmount;
  if (budget.clientRatePerTalent !== void 0) return budget.clientRatePerTalent * budget.targetTalents;
  return null;
}
function handlingFee(budget) {
  const cap = budgetCap(budget);
  if (cap === null) return 0;
  if (budget.adminFeePerTalent !== void 0) return budget.adminFeePerTalent * budget.targetTalents;
  return budget.handlingPercent === void 0 ? 0 : Math.round(cap * budget.handlingPercent / 100);
}
function assertBudget(budget) {
  if (!budget || typeof budget !== "object" || Array.isArray(budget)) throw new Error("Budget campaign tidak valid.");
  if (!Number.isSafeInteger(budget.targetTalents) || budget.targetTalents < 1 || budget.targetTalents > MAX_TARGET_TALENTS)
    throw new Error(`Jumlah talent target harus 1 sampai ${MAX_TARGET_TALENTS}.`);
  if (budget.clientRatePerTalent !== void 0 && !money(budget.clientRatePerTalent, 1)) throw new Error("Tarif client per talent harus rupiah bulat lebih dari 0.");
  if (budget.capAmount !== void 0 && !money(budget.capAmount, 1)) throw new Error("Plafon budget harus rupiah bulat lebih dari 0.");
  if (budget.plannedCreatorRate !== void 0 && !money(budget.plannedCreatorRate, 0)) throw new Error("Alokasi kreator harus rupiah bulat non-negatif.");
  if (budget.handlingPercent !== void 0 && !(typeof budget.handlingPercent === "number" && Number.isFinite(budget.handlingPercent) && budget.handlingPercent >= 0 && budget.handlingPercent <= 50))
    throw new Error("Persen biaya penanganan harus 0 sampai 50.");
  if (budget.adminFeePerTalent !== void 0 && !money(budget.adminFeePerTalent, 0)) throw new Error("Biaya administrasi per talent harus rupiah bulat non-negatif.");
  if (budget.adminFeePerTalent !== void 0 && budget.handlingPercent !== void 0) throw new Error("Pilih biaya administrasi per talent atau persen penanganan, bukan keduanya.");
  if (budget.adminFeePerTalent !== void 0 && !Number.isSafeInteger(budget.adminFeePerTalent * budget.targetTalents)) throw new Error("Biaya administrasi terlalu besar.");
  if (budget.finalTalentCount !== void 0 && (!Number.isSafeInteger(budget.finalTalentCount) || budget.finalTalentCount < 0 || budget.finalTalentCount > MAX_TARGET_TALENTS))
    throw new Error(`Jumlah talent realisasi harus 0 sampai ${MAX_TARGET_TALENTS}.`);
  if (budget.adminFeePerTalent !== void 0 && budget.finalTalentCount !== void 0 && !Number.isSafeInteger(budget.adminFeePerTalent * budget.finalTalentCount))
    throw new Error("Biaya administrasi realisasi terlalu besar.");
  if (budget.productReceivable !== void 0 && !money(budget.productReceivable, 0)) throw new Error("Piutang produk harus rupiah bulat non-negatif.");
  if (budget.cinevaSharePercent !== void 0 && !(typeof budget.cinevaSharePercent === "number" && Number.isFinite(budget.cinevaSharePercent) && budget.cinevaSharePercent >= 0 && budget.cinevaSharePercent <= 100))
    throw new Error("Persen bagian Cineva harus 0 sampai 100.");
  for (const key of ["countMarketing", "countProductBenefit"])
    if (budget[key] !== void 0 && typeof budget[key] !== "boolean") throw new Error("Pengaturan budget tidak valid.");
  if (budget.clientRatePerTalent === void 0 && budget.capAmount === void 0) throw new Error("Isi tarif client per talent atau plafon budget.");
  const cap = budgetCap(budget);
  if (cap === null || !Number.isSafeInteger(cap)) throw new Error("Plafon budget terlalu besar.");
  if (budget.plannedCreatorRate !== void 0 && !Number.isSafeInteger(budget.plannedCreatorRate * budget.targetTalents)) throw new Error("Alokasi kreator terlalu besar.");
  return budget;
}

// 1.Frontend/packages/domain-kit/src/policies.ts
function evaluateGate(required, satisfied) {
  if (!Array.isArray(required) || !required.length || required.some((key) => typeof key !== "string" || !key.trim()) || new Set(required).size !== required.length)
    throw new RangeError("A gate needs at least one unique, non-empty requirement key.");
  const have = new Set(Symbol.iterator in Object(satisfied) ? [...satisfied] : Object.entries(satisfied).filter(([, value]) => value === true).map(([key]) => key));
  const ok = required.filter((key) => have.has(key));
  const missing = required.filter((key) => !have.has(key));
  return { open: missing.length === 0, satisfied: ok, missing };
}

// 1.Frontend/HOTS/src/features/cineva-services/policies.ts
var contentApprovalKeys = ["client", "owner"];
var approvalLabels = { client: "persetujuan client", owner: "kesepakatan owner Cineva" };
var creatorPaymentKeys = ["post_live", "insight_submitted", "obligations_complete"];
var contentApprovalGate = (approvedBy, required = contentApprovalKeys) => evaluateGate(required, approvedBy);
var creatorPaymentGate = (done, required = creatorPaymentKeys) => evaluateGate(required, done);

// 1.Frontend/HOTS/src/features/cineva-campaigns/execution.ts
function readExecution(assignment2) {
  return assignment2.execution ?? { revision: 0, product: { choice: "unselected", fulfillment: "pending" }, deliverables: {} };
}
function getDeliveryExecution(assignment2, deliverableId) {
  if (!assignment2.deliverables.some((item) => item.id === deliverableId)) throw new Error("Deliverable tidak ditemukan pada assignment.");
  return readExecution(assignment2).deliverables[deliverableId] ?? { status: "not_submitted", drafts: [], reviews: [] };
}
function validHttpUrl(value) {
  try {
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) throw new Error();
    return url.href;
  } catch {
    throw new Error("Gunakan URL http atau https yang valid tanpa username/password.");
  }
}
function timestamp(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) || !Number.isFinite(Date.parse(value)) || Number(value.slice(11, 13)) > 23 || Number(value.slice(14, 16)) > 59)
    throw new Error("Waktu operasional tidak valid.");
  dateOnly(value.slice(0, 10));
  return new Date(value).toISOString();
}
function dateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value + "T00:00:00Z")) || (/* @__PURE__ */ new Date(value + "T00:00:00Z")).toISOString().slice(0, 10) !== value) throw new Error("Tanggal posting tidak valid.");
  return value;
}
function assertOwner(assignment2, actor, product) {
  if (actor.product !== product || product === "creator" && actor.id !== assignment2.creatorId)
    throw new Error(product === "creator" ? "Tindakan ini milik Creator yang ditugaskan." : "QC dan proses produk ditangani HQ pemilik campaign.");
}
function currentExecution(assignment2, expectedRevision) {
  const current = readExecution(assignment2);
  if (!Number.isSafeInteger(current.revision) || current.revision < 0 || current.revision !== expectedRevision)
    throw new Error("Progress assignment berubah. Baca kondisi terbaru sebelum menyimpan.");
  return current;
}
function save(assignment2, execution) {
  return { ...assignment2, execution: { ...execution, revision: execution.revision + 1 } };
}
function saveDelivery(assignment2, execution, id, delivery) {
  return save(assignment2, { ...execution, deliverables: { ...execution.deliverables, [id]: delivery } });
}
function chooseProduct(assignment2, actor, products2, productId, expectedRevision) {
  assertOwner(assignment2, actor, "creator");
  const current = currentExecution(assignment2, expectedRevision), product = products2.find((item) => item.id === productId);
  if (!product) throw new Error("Pilih produk dari katalog campaign ini.");
  if (current.product.fulfillment !== "pending") throw new Error("Pilihan produk terkunci setelah diproses HQ.");
  if (current.product.productId === productId) return assignment2;
  return save(assignment2, { ...current, product: { choice: "selected", productId, name: product.name, variant: product.variant, fulfillment: "pending" } });
}
function progressFulfillment(assignment2, actor, next, expectedRevision) {
  if (actor.product === "creator") assertOwner(assignment2, actor, "creator");
  else assertOwner(assignment2, actor, "hq");
  const current = currentExecution(assignment2, expectedRevision);
  if (current.product.choice !== "selected") throw new Error("Creator harus memilih produk terlebih dahulu.");
  if (next === "ordered" && (actor.product !== "hq" || current.product.fulfillment !== "pending")) throw new Error("HQ memproses produk terpilih satu kali.");
  if (next === "received" && current.product.fulfillment !== "ordered") throw new Error("Produk harus diproses sebelum diterima.");
  return save(assignment2, { ...current, product: { ...current.product, fulfillment: next } });
}
function submitDraft(assignment2, actor, deliverableId, input, expectedRevision, at2 = (/* @__PURE__ */ new Date()).toISOString()) {
  assertOwner(assignment2, actor, "creator");
  const current = currentExecution(assignment2, expectedRevision), delivery = getDeliveryExecution(assignment2, deliverableId);
  if (!["not_submitted", "revision_requested"].includes(delivery.status) || delivery.posting) throw new Error("Tunggu QC atau permintaan revisi sebelum mengirim draft baru.");
  if (input.note.length > 2e3) throw new Error("Catatan draft maksimal 2.000 karakter.");
  const draft = { version: (delivery.drafts.at(-1)?.version ?? 0) + 1, url: validHttpUrl(input.url), note: input.note.trim(), submittedAt: timestamp(at2) };
  return saveDelivery(assignment2, current, deliverableId, { ...delivery, status: "submitted", drafts: [...delivery.drafts, draft] });
}
function reviewDraft(assignment2, actor, deliverableId, input, expectedRevision, at2 = (/* @__PURE__ */ new Date()).toISOString()) {
  assertOwner(assignment2, actor, "hq");
  const current = currentExecution(assignment2, expectedRevision), delivery = getDeliveryExecution(assignment2, deliverableId), draft = delivery.drafts.at(-1);
  if (delivery.status !== "submitted" || !draft || draft.version !== input.draftVersion) throw new Error("Draft QC berubah atau sudah diputuskan. Muat draft terbaru.");
  if (!["revision_requested", "approved"].includes(input.decision) || input.note.length > 2e3 || input.decision === "revision_requested" && !input.note.trim())
    throw new Error("Keputusan QC valid dan alasan revisi wajib diisi (maksimal 2.000 karakter).");
  const reviewedAt = timestamp(at2);
  if (Date.parse(reviewedAt) < Date.parse(draft.submittedAt)) throw new Error("Waktu QC tidak boleh mendahului pengiriman draft.");
  let approvals;
  if (input.decision === "approved") {
    const gate = contentApprovalGate(input.approvals ?? []);
    if (!gate.open) throw new Error(`Persetujuan belum lengkap: ${gate.missing.map((key) => approvalLabels[key] ?? key).join(" dan ")}.`);
    approvals = [...contentApprovalKeys];
  }
  return saveDelivery(assignment2, current, deliverableId, { ...delivery, status: input.decision, reviews: [
    ...delivery.reviews,
    { draftVersion: draft.version, decision: input.decision, note: input.note.trim(), reviewedAt, actor: actor.id, ...approvals ? { approvals } : {} }
  ] });
}
function recordPosting(assignment2, actor, deliverableId, input, expectedRevision) {
  assertOwner(assignment2, actor, "creator");
  const current = currentExecution(assignment2, expectedRevision), delivery = getDeliveryExecution(assignment2, deliverableId);
  const target = assignment2.deliverables.find((item) => item.id === deliverableId);
  if (!target.postingRequired || target.outputOwner === "brand") throw new Error("Output brand/non-posting tidak memerlukan publikasi akun Creator.");
  if (delivery.status !== "approved" || delivery.reviews.at(-1)?.decision !== "approved") throw new Error("Posting hanya setelah draft disetujui QC.");
  if (delivery.posting) throw new Error("URL posting sudah disimpan.");
  const postedAt = dateOnly(input.postedAt), approval = delivery.reviews.at(-1);
  const approvedDate = new Date(approval.reviewedAt).toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
  if (postedAt < approvedDate) throw new Error("Tanggal posting tidak boleh mendahului persetujuan QC.");
  return saveDelivery(assignment2, current, deliverableId, { ...delivery, posting: { url: validHttpUrl(input.url), postedAt } });
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== void 0).sort(([left], [right]) => left.localeCompare(right)).map(([key, item]) => [key, canonical(item)]));
  return value;
}
var same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
function assertExecutionMutation(previous, next, actor, products2) {
  if (same(previous.execution, next.execution)) return;
  const before = readExecution(previous), after = next.execution;
  if (!after || after.revision !== before.revision + 1) throw new Error("Revisi progress assignment tidak valid.");
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(before.deliverables), ...Object.keys(after.deliverables)])].filter((id) => !same(before.deliverables[id], after.deliverables[id]));
  let replay;
  if (!same(before.product, after.product) && changed.length === 0) {
    if (before.product.productId !== after.product.productId)
      replay = chooseProduct(previous, actor, products2, after.product.productId ?? "", before.revision);
    else if (after.product.fulfillment === "ordered" || after.product.fulfillment === "received")
      replay = progressFulfillment(previous, actor, after.product.fulfillment, before.revision);
  } else if (same(before.product, after.product) && changed.length === 1) {
    const id = changed[0], old = getDeliveryExecution(previous, id), delivery = after.deliverables[id];
    if (!delivery) throw new Error("Riwayat deliverable tidak boleh dihapus.");
    if (delivery.drafts.length === old.drafts.length + 1) {
      const draft = delivery.drafts.at(-1);
      replay = submitDraft(previous, actor, id, { url: draft.url, note: draft.note }, before.revision, draft.submittedAt);
    } else if (delivery.reviews.length === old.reviews.length + 1) {
      const review = delivery.reviews.at(-1);
      replay = reviewDraft(previous, actor, id, { decision: review.decision, note: review.note, draftVersion: review.draftVersion, approvals: review.approvals }, before.revision, review.reviewedAt);
    } else if (!old.posting && delivery.posting) replay = recordPosting(previous, actor, id, delivery.posting, before.revision);
  }
  if (!replay || !same(replay.execution, after)) throw new Error("Perubahan execution melewati alur produk, draft, QC atau posting yang diizinkan.");
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/paymentGate.ts
var paymentGateLabels = {
  post_live: "Semua posting wajib sudah tayang",
  insight_submitted: "Insight sudah dicatat untuk setiap posting",
  obligations_complete: "Semua deliverable Creator sudah disetujui QC"
};
var deliverableOwner = (item) => item.outputOwner ?? (item.postingRequired ? "creator" : "brand");
function assignmentPaymentGate(assignment2) {
  const posting = assignment2.deliverables.filter((item) => item.postingRequired);
  const own = assignment2.deliverables.filter((item) => deliverableOwner(item) !== "brand");
  const run = assignment2.execution?.deliverables ?? {};
  const insights2 = assignment2.finance?.insights ?? [];
  return creatorPaymentGate({
    post_live: posting.every((item) => Boolean(run[item.id]?.posting?.postedAt)),
    insight_submitted: posting.every((item) => insights2.some((snapshot) => snapshot.deliverableId === item.id)),
    obligations_complete: own.length > 0 && own.every((item) => run[item.id]?.status === "approved")
  });
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/finance.ts
var metricNames = ["likes", "comments", "shares", "saves", "reposts", "views"];
var readFinance = (assignment2) => assignment2.finance ?? {
  feeAmount: 0,
  marketingAmount: 0,
  productBenefitAmount: 0,
  processing: false,
  payments: [],
  insights: []
};
var amountValid = (amount) => Number.isSafeInteger(amount) && amount >= 0;
function financeDate(value) {
  const stamp = /* @__PURE__ */ new Date(value + "T00:00:00Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(stamp.getTime()) && stamp.toISOString().slice(0, 10) === value;
}
function assertHQ(actor) {
  if (actor.product !== "hq") throw new Error("Hanya HQ tujuan dapat mencatat keuangan campaign.");
}
var update = (assignment2, finance) => ({ ...assignment2, finance });
var totalPaid = (finance) => finance.payments.reduce((sum, payment) => sum + payment.amount, 0);
function payoutStatus(finance) {
  const paid = totalPaid(finance);
  if (finance.feeAmount > 0 && paid === finance.feeAmount) return "paid";
  if (paid > 0) return "partial";
  return finance.processing ? "processing" : finance.requested ? "requested" : "not_requested";
}
function configureFinance(assignment2, actor, amounts) {
  assertHQ(actor);
  if (![amounts.feeAmount, amounts.marketingAmount, amounts.productBenefitAmount].every(amountValid)) throw new Error("Nominal harus rupiah bulat non-negatif.");
  const finance = readFinance(assignment2);
  if (amounts.feeAmount < totalPaid(finance)) throw new Error("Fee tidak boleh kurang dari payout yang sudah dibayar.");
  return update(assignment2, { ...finance, ...amounts });
}
function requestPayout(assignment2, actor, id) {
  if (actor.product !== "creator" || actor.id !== assignment2.creatorId) throw new Error("Hanya Creator pemilik assignment dapat mengajukan payout.");
  const finance = readFinance(assignment2);
  if (!id.trim() || finance.feeAmount <= totalPaid(finance)) throw new Error("Tidak ada sisa fee untuk diajukan.");
  if (finance.requested) return assignment2;
  const gate = assignmentPaymentGate(assignment2);
  if (!gate.open) throw new Error(`Syarat payout belum lengkap: ${gate.missing.map((key) => paymentGateLabels[key] ?? key).join("; ")}.`);
  return update(assignment2, { ...finance, requested: { id, requestedBy: actor.id } });
}
function processPayout(assignment2, actor) {
  assertHQ(actor);
  const finance = readFinance(assignment2);
  if (!finance.requested || finance.feeAmount <= totalPaid(finance)) throw new Error("Payout belum diajukan atau sudah lunas.");
  return update(assignment2, { ...finance, processing: true });
}
function recordPayout(assignment2, actor, payment) {
  assertHQ(actor);
  const finance = readFinance(assignment2), existing = finance.payments.find((item) => item.id === payment.id);
  const nextPayment = { ...payment, evidence: payment.evidence.trim() };
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(nextPayment)) throw new Error("ID payout sudah digunakan dengan rincian berbeda.");
    return assignment2;
  }
  if (!payment.id.trim() || !finance.requested || !amountValid(payment.amount) || payment.amount <= 0 || !financeDate(payment.paidAt) || !nextPayment.evidence)
    throw new Error("Payout memerlukan pengajuan, nominal positif, tanggal dan referensi bukti.");
  const paid = totalPaid(finance) + payment.amount;
  if (!Number.isSafeInteger(paid) || paid > finance.feeAmount) throw new Error("Payout melebihi sisa fee Creator.");
  return update(assignment2, { ...finance, processing: paid < finance.feeAmount, payments: [...finance.payments, nextPayment] });
}
function engagementRate(metrics2) {
  if (!metricNames.every((key) => metrics2[key] !== null && Number.isSafeInteger(metrics2[key]) && metrics2[key] >= 0) || !metrics2.views) return null;
  const numerator = metricNames.filter((key) => key !== "views").reduce((sum, key) => sum + metrics2[key], 0);
  return Number.isSafeInteger(numerator) ? numerator / metrics2.views * 100 : null;
}
function recordInsight(assignment2, actor, snapshot) {
  if (actor.product !== "hq" && actor.id !== assignment2.creatorId) throw new Error("Insight hanya milik assignment ini.");
  const deliverable = assignment2.deliverables.find((item) => item.id === snapshot.deliverableId);
  const postedAt = getDeliveryExecution(assignment2, snapshot.deliverableId).posting?.postedAt;
  if (!deliverable?.postingRequired || !postedAt || !financeDate(postedAt) || !financeDate(snapshot.capturedAt) || snapshot.capturedAt < postedAt)
    throw new Error("Insight memerlukan post dan tanggal pengambilan sesudah publikasi.");
  if (!snapshot.id.trim() || !metricNames.every((key) => snapshot.metrics[key] === null || amountValid(snapshot.metrics[key])))
    throw new Error("Metrik insight harus bilangan bulat non-negatif atau belum tersedia.");
  const finance = readFinance(assignment2), existing = finance.insights.find((item) => item.id === snapshot.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(snapshot)) throw new Error("Snapshot insight tidak dapat diubah. Buat snapshot baru.");
    return assignment2;
  }
  return update(assignment2, { ...finance, insights: [...finance.insights, { ...snapshot, metrics: { ...snapshot.metrics } }] });
}
function insightReminder(postedAt, today, snapshots, deliverableId) {
  if (!postedAt || !financeDate(postedAt) || !financeDate(today)) return { dueAt: null, due: false };
  const date = /* @__PURE__ */ new Date(postedAt + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 7);
  const dueAt = date.toISOString().slice(0, 10);
  return { dueAt, due: today >= dueAt && !snapshots.some((item) => item.deliverableId === deliverableId && item.capturedAt >= dueAt) };
}
function assertFinanceMutation(previous, next, actor) {
  const before = readFinance(previous), after = readFinance(next);
  const same3 = (left, right) => JSON.stringify(left) === JSON.stringify(right);
  if (same3(before, after)) return;
  if (actor.product !== "hq" && actor.id !== previous.creatorId) throw new Error("Keuangan assignment tidak tersedia.");
  const prefix = (oldItems, newItems) => newItems.length >= oldItems.length && oldItems.every((item, index) => same3(item, newItems[index]));
  if (!prefix(before.payments, after.payments) || !prefix(before.insights, after.insights)) throw new Error("Riwayat payout dan insight tidak boleh diubah atau dihapus.");
  if (actor.product === "creator") {
    if (!same3([before.feeAmount, before.marketingAmount, before.productBenefitAmount, before.processing, before.payments], [after.feeAmount, after.marketingAmount, after.productBenefitAmount, after.processing, after.payments]))
      throw new Error("Creator tidak dapat mengubah nominal atau pembayaran HQ.");
    if (!same3(before.requested, after.requested)) {
      if (before.requested || !after.requested || !same3(readFinance(requestPayout(previous, actor, after.requested.id)).requested, after.requested))
        throw new Error("Pengajuan payout tidak valid.");
    }
  } else {
    if (!same3(before.requested, after.requested)) throw new Error("HQ tidak dapat mengubah pengajuan payout Creator.");
    configureFinance(previous, actor, { feeAmount: after.feeAmount, marketingAmount: after.marketingAmount, productBenefitAmount: after.productBenefitAmount });
    let checked = { ...previous, finance: { ...before, feeAmount: after.feeAmount, marketingAmount: after.marketingAmount, productBenefitAmount: after.productBenefitAmount } };
    for (const payment of after.payments.slice(before.payments.length)) checked = recordPayout(checked, actor, payment);
    if (!same3(readFinance(checked).payments, after.payments)) throw new Error("ID payout harus unik dan rincian harus valid.");
    if (after.processing !== before.processing && after.payments.length === before.payments.length) {
      if (!after.processing) throw new Error("Status diproses tidak dapat dihapus tanpa pembayaran.");
      processPayout(previous, actor);
    }
    if (after.payments.length > before.payments.length && after.processing !== readFinance(checked).processing) throw new Error("Status payout tidak sesuai ledger.");
  }
  let checkedInsights = previous;
  for (const snapshot of after.insights.slice(before.insights.length)) checkedInsights = recordInsight(checkedInsights, actor, snapshot);
  if (readFinance(checkedInsights).insights.length !== after.insights.length) throw new Error("ID snapshot insight harus unik.");
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/budget.ts
var statusOf = (amount, cap) => amount > cap ? "over" : amount === cap ? "at_cap" : "within";
function budgetSummary(campaign3) {
  const budget = campaign3.budget;
  if (!budget) return null;
  const cap = budgetCap(budget);
  if (cap === null) return null;
  const handling = handlingFee(budget), pool = cap - handling;
  let committed = 0, paid = 0, unsetRates = 0, feeTotal = 0, feeCount = 0;
  for (const assignment2 of campaign3.assignments) {
    const finance = readFinance(assignment2);
    committed += finance.feeAmount + (budget.countMarketing ? finance.marketingAmount : 0) + (budget.countProductBenefit ? finance.productBenefitAmount : 0);
    paid += totalPaid(finance);
    if (finance.feeAmount === 0) unsetRates += 1;
    else {
      feeTotal += finance.feeAmount;
      feeCount += 1;
    }
  }
  const confirmed = campaign3.assignments.length;
  const projected = budget.plannedCreatorRate === void 0 ? null : committed + unsetRates * budget.plannedCreatorRate;
  const clientRevenue = budget.clientRatePerTalent === void 0 ? null : Math.min(cap, budget.clientRatePerTalent * confirmed);
  const margin = clientRevenue === null ? null : clientRevenue - committed;
  return {
    cap,
    handling,
    pool,
    targetTalents: budget.targetTalents,
    confirmed,
    openSlots: Math.max(0, budget.targetTalents - confirmed),
    unsetRates,
    committed,
    paid,
    remaining: pool - committed,
    utilization: pool > 0 ? committed / pool * 100 : committed > 0 ? 100 : 0,
    status: statusOf(committed, pool),
    averageFee: feeCount ? feeTotal / feeCount : null,
    plannedCreatorCost: budget.plannedCreatorRate === void 0 ? null : budget.plannedCreatorRate * budget.targetTalents,
    projected,
    projectedStatus: projected === null ? null : statusOf(projected, pool),
    clientRevenue,
    margin,
    marginPercent: margin === null || !clientRevenue ? null : margin / clientRevenue * 100
  };
}
var rupiah = (value) => `Rp${String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
function assertBudgetChange(before, after) {
  const next = budgetSummary(after), previous = budgetSummary(before);
  if (!next) {
    if (previous && previous.committed > 0) throw new Error("Budget tidak boleh dihapus setelah ada fee yang disepakati.");
    return;
  }
  if (next.status !== "over") return;
  if (!previous || next.committed > previous.committed || next.cap < previous.cap)
    throw new Error(next.handling > 0 ? `Fee yang disepakati ${rupiah(next.committed)} melebihi anggaran KOL ${rupiah(next.pool)} setelah biaya penanganan ${rupiah(next.handling)} (selisih ${rupiah(next.committed - next.pool)}).` : `Fee yang disepakati ${rupiah(next.committed)} melebihi plafon budget ${rupiah(next.cap)} (selisih ${rupiah(next.committed - next.cap)}).`);
}

// 1.Frontend/packages/app-core/src/sse.ts
var import_react = __toESM(require_react(), 1);

// 1.Frontend/packages/app-core/src/storage.ts
var FORBIDDEN = /(token|tokek|password|secret|jwt)/i;
function createAppStorage(appKey) {
  const prefix = `${appKey}_`;
  const key = (name) => {
    if (FORBIDDEN.test(name)) throw new Error(`[app-core/storage] "${name}" looks like a secret; secrets must not go to localStorage`);
    return prefix + name;
  };
  return {
    get(name, fallback = null) {
      try {
        const raw = localStorage.getItem(key(name));
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(name, value) {
      try {
        localStorage.setItem(key(name), JSON.stringify(value));
      } catch {
      }
    },
    remove(name) {
      try {
        localStorage.removeItem(key(name));
      } catch {
      }
    }
  };
}

// 1.Frontend/packages/app-core/src/HotsCoreProvider.tsx
var import_react2 = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var HotsCoreContext = (0, import_react2.createContext)(null);

// 1.Frontend/packages/scheduling-kit/src/dates.ts
var DAY = 864e5;
function dateOrdinal(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError("Expected YYYY-MM-DD.");
  const epoch = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(epoch) || new Date(epoch).toISOString().slice(0, 10) !== value) throw new RangeError("Invalid calendar date.");
  return epoch / DAY;
}
function dateFromOrdinal(day) {
  if (!Number.isSafeInteger(day)) throw new RangeError("Invalid date ordinal.");
  const date = new Date(day * DAY);
  if (!Number.isFinite(date.getTime())) throw new RangeError("Date out of range.");
  const key = date.toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new RangeError("Date out of supported year range.");
  return key;
}
function addDays(date, amount) {
  if (!Number.isSafeInteger(amount)) throw new RangeError("Day increment must be an integer.");
  return dateFromOrdinal(dateOrdinal(date) + amount);
}
function weekday(date) {
  return new Date(dateOrdinal(date) * DAY).getUTCDay();
}

// 1.Frontend/packages/scheduling-kit/src/workdays.ts
var MAX_WORKING_DAYS = 3660;
var DEFAULT_WORK_WEEK = [1, 2, 3, 4, 5];
function resolve(calendar) {
  if (!calendar || !Array.isArray(calendar.holidays)) throw new RangeError("A holiday list is required (use an empty list for none).");
  const week = calendar.workWeek ?? DEFAULT_WORK_WEEK;
  if (!week.length || week.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) throw new RangeError("Invalid work week.");
  calendar.holidays.forEach(dateOrdinal);
  return { week: new Set(week), holidays: new Set(calendar.holidays) };
}
function addWorkingDays(start, days, calendar) {
  const { week, holidays } = resolve(calendar);
  dateOrdinal(start);
  if (!Number.isSafeInteger(days) || days < 0 || days > MAX_WORKING_DAYS) throw new RangeError(`Working days must be an integer from 0 to ${MAX_WORKING_DAYS}.`);
  let cursor = start;
  for (let left = days; left > 0; ) {
    cursor = addDays(cursor, 1);
    if (week.has(weekday(cursor)) && !holidays.has(cursor)) left--;
  }
  return cursor;
}
function evaluateExtension(request, used, limits) {
  if (!Number.isSafeInteger(limits?.maxTotalDays) || limits.maxTotalDays < 0) throw new RangeError("maxTotalDays must be a non-negative integer.");
  if (limits.maxRequests !== void 0 && (!Number.isSafeInteger(limits.maxRequests) || limits.maxRequests < 0)) throw new RangeError("maxRequests must be a non-negative integer.");
  const issues = [], add = (code, path, message) => issues.push({ code, path, message });
  const maxReason = limits.maxReasonLength ?? 2e3, kinds = limits.proofKinds ?? ["png", "jpeg", "text"];
  const reason = typeof request.reason === "string" ? request.reason.trim() : "";
  if (!reason || reason.length > maxReason) add("reason_required", "reason", `Reason is required (max ${maxReason} characters).`);
  if (!Number.isSafeInteger(request.days) || request.days < 1) add("days_invalid", "days", "Extension must be a whole number of at least 1 day.");
  else {
    const already = used.reduce((sum, item) => sum + item.days, 0);
    if (already + request.days > limits.maxTotalDays) add("total_limit", "days", `Extension exceeds ${limits.maxTotalDays} days in total (${already} already used).`);
  }
  if (limits.maxRequests !== void 0 && used.length >= limits.maxRequests) add("request_limit", "request", `Only ${limits.maxRequests} extension request(s) are allowed.`);
  const proof = request.proof;
  if (!proof) {
    if (limits.requireProof ?? true) add("proof_required", "proof", "Proof is required.");
  } else if (!kinds.includes(proof.kind)) add("proof_kind_not_allowed", "proof.kind", "Proof type is not allowed.");
  else if (proof.kind === "text") {
    if (typeof proof.text !== "string" || !proof.text.trim() || proof.text.length > maxReason) add("proof_invalid", "proof.text", "Text proof must be non-empty and within the length limit.");
  } else {
    const pattern = proof.kind === "png" ? /\.png$/i : /\.jpe?g$/i;
    if (typeof proof.fileName !== "string" || !pattern.test(proof.fileName.trim()) || !Number.isSafeInteger(proof.sizeBytes) || proof.sizeBytes < 1) add("proof_invalid", "proof", "Image proof must be a non-empty file with a matching extension.");
  }
  return { ok: issues.length === 0, issues };
}

// 1.Frontend/HOTS/src/features/cineva-services/rules.ts
var defaultServiceRules = {
  version: "CLIENT-2026-11-01",
  crewMinimum: { videographer: 7e5, photographer: 7e5, editor_basic: 5e5, editor_pro: 1e6 },
  standardHours: 6,
  serviceHours: { open: 9, close: 18 },
  serviceDays: [1, 2, 3, 4, 5],
  classThresholds: { sedangFrom: 5e6, profesionalAbove: 1e8 },
  overtime: { kecil: { min: 1e5, max: 3e5 }, sedangFrom: 3e5, bands: null },
  paymentWorkingDays: 14,
  holidays: null
};
var isRupiah = (n) => Number.isSafeInteger(n) && n >= 0;
var isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + "T00:00:00Z")) && (/* @__PURE__ */ new Date(value + "T00:00:00Z")).toISOString().slice(0, 10) === value;
function assertServiceRules(rules) {
  const { crewMinimum, serviceHours, serviceDays, classThresholds, overtime, holidays } = rules;
  if (!rules.version.trim()) throw new Error("Aturan layanan harus memiliki versi.");
  if (!Object.values(crewMinimum).every(isRupiah) || !Number.isSafeInteger(rules.standardHours) || rules.standardHours < 1)
    throw new Error("Rate minimum crew harus rupiah bulat non-negatif dan jam standar minimal 1.");
  if (!Number.isInteger(serviceHours.open) || !Number.isInteger(serviceHours.close) || serviceHours.open < 0 || serviceHours.close > 24 || serviceHours.open >= serviceHours.close)
    throw new Error("Jam layanan tidak valid.");
  if (!serviceDays.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) || new Set(serviceDays).size !== serviceDays.length)
    throw new Error("Hari layanan tidak valid.");
  if (!isRupiah(classThresholds.sedangFrom) || !isRupiah(classThresholds.profesionalAbove) || classThresholds.sedangFrom >= classThresholds.profesionalAbove)
    throw new Error("Ambang kelas project tidak valid.");
  if (![overtime.kecil.min, overtime.kecil.max, overtime.sedangFrom].every(isRupiah) || overtime.kecil.min > overtime.kecil.max)
    throw new Error("Biaya tambahan kru tidak valid.");
  if (overtime.bands && (!overtime.bands.every((band) => isRupiah(band.minBudget) && isRupiah(band.ratePerHour)) || new Set(overtime.bands.map((band) => band.minBudget)).size !== overtime.bands.length))
    throw new Error("Pita lembur harus rupiah bulat dengan batas budget unik.");
  if (!Number.isSafeInteger(rules.paymentWorkingDays) || rules.paymentWorkingDays < 0) throw new Error("Jumlah hari kerja payment tidak valid.");
  if (holidays && !holidays.every(isDate)) throw new Error("Daftar libur harus berformat YYYY-MM-DD yang valid.");
  return rules;
}
function workingDayHolidays(rules) {
  assertServiceRules(rules);
  if (!rules.holidays) throw new Error("Daftar libur belum diisi client; isi dulu (boleh kosong secara eksplisit).");
  return new Set(rules.holidays);
}
function addWorkingDays2(start, days, rules = defaultServiceRules) {
  if (!isDate(start) || !Number.isSafeInteger(days) || days < 0) throw new Error("Tanggal mulai dan jumlah hari kerja harus valid.");
  return addWorkingDays(start, days, { holidays: [...workingDayHolidays(rules)] });
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/stages.ts
var defaultExtensionRules = { maxTotalDays: 4, maxRequests: 2 };
var maxExtensionDaysPerRequest = 2;
var defaultStageTemplates = [
  { id: "reguler-bulanan", name: "Reguler bulanan", stages: [
    { key: "talent", label: "Dealing dan approval talent", days: 7, dayKind: "calendar" },
    { key: "barang", label: "Pembelian dan pengiriman barang", days: 7, dayKind: "calendar" },
    { key: "konten", label: "Pembuatan konten", days: 4, dayKind: "calendar" },
    { key: "payment", label: "Pembayaran", days: 14, dayKind: "working" }
  ] },
  { id: "non-barang-30", name: "Non-barang 30 hari", stages: [
    { key: "talent_sampai_beres", label: "Cari talent sampai beres", days: 30, dayKind: "calendar" },
    { key: "payment", label: "Pembayaran", days: 14, dayKind: "working" }
  ] },
  /** Contoh nyata client (assessment Vape Liquid IC 100, 2 Nov 2026): 7 Okt listing s/d 11 Nov payment serentak. Hari kalender agar tanggalnya sama persis. */
  { id: "kol-produk-ic100", name: "KOL produk (pola IC 100)", stages: [
    { key: "listing", label: "Listing", days: 1, dayKind: "calendar" },
    { key: "info_lolos", label: "Info lolos", days: 1, dayKind: "calendar" },
    { key: "checkout", label: "CO / pengiriman produk", days: 2, dayKind: "calendar" },
    { key: "drafting", label: "Drafting", days: 10, dayKind: "calendar" },
    { key: "posting", label: "Posting", days: 2, dayKind: "calendar" },
    { key: "insight", label: "Insight H+7", days: 7, dayKind: "calendar" },
    { key: "payment", label: "Payment serentak", days: 13, dayKind: "calendar" }
  ] }
];
var isDate2 = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + "T00:00:00Z")) && (/* @__PURE__ */ new Date(value + "T00:00:00Z")).toISOString().slice(0, 10) === value;
function addDays2(date, days) {
  if (!isDate2(date) || !Number.isSafeInteger(days)) throw new Error("Tanggal dan jumlah hari harus valid.");
  const next = /* @__PURE__ */ new Date(date + "T00:00:00Z");
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}
function assertStageTemplate(template) {
  const keys = template.stages.map((stage) => stage.key);
  if (!template.id.trim() || !template.name.trim() || !template.stages.length) throw new Error("Template tahap harus punya id, nama, dan minimal satu tahap.");
  if (keys.some((key) => !key.trim()) || new Set(keys).size !== keys.length) throw new Error("Kunci tahap harus unik dan tidak kosong.");
  if (template.stages.some((stage) => !stage.label.trim() || !Number.isSafeInteger(stage.days) || stage.days < 1 || !["calendar", "working"].includes(stage.dayKind)))
    throw new Error("Tahap harus punya label, durasi bulat minimal 1 hari, dan jenis hari valid.");
  return template;
}
function buildStageCalendar(template, startDate, rules = defaultServiceRules, extensions = []) {
  assertStageTemplate(template);
  if (!isDate2(startDate)) throw new Error("Tanggal mulai campaign tidak valid.");
  for (const item of extensions) if (!template.stages.some((stage) => stage.key === item.stageKey)) throw new Error("Perpanjangan mengacu ke tahap yang tidak ada.");
  const result = [];
  let cursor = startDate;
  for (const stage of template.stages) {
    const planned = stage.dayKind === "working" ? addWorkingDays2(cursor, stage.days, rules) : addDays2(cursor, stage.days - 1);
    const extra = extensions.filter((item) => item.stageKey === stage.key).reduce((sum, item) => sum + item.days, 0);
    const end = addDays2(planned, extra);
    result.push({ key: stage.key, label: stage.label, start: cursor, end });
    cursor = addDays2(end, 1);
  }
  return result;
}
var findStageTemplate = (id) => defaultStageTemplates.find((template) => template.id === id);
function assertStagePlan(plan2) {
  const template = findStageTemplate(plan2.templateId);
  if (!template) throw new Error("Template tahap campaign tidak dikenal.");
  if (!isDate2(plan2.startDate)) throw new Error("Tanggal mulai campaign tidak valid.");
  if (!Array.isArray(plan2.holidays) || !plan2.holidays.every((day) => typeof day === "string" && isDate2(day))) throw new Error("Daftar libur harus berformat YYYY-MM-DD yang valid.");
  if (!Array.isArray(plan2.extensions)) throw new Error("Riwayat perpanjangan tidak valid.");
  plan2.extensions.forEach((item, index) => validateExtension(item, plan2.extensions.slice(0, index), template));
  if (plan2.reopens !== void 0) {
    if (!Array.isArray(plan2.reopens)) throw new Error("Riwayat pembukaan ulang tidak valid.");
    const calendar = buildStageCalendar(template, plan2.startDate, { ...defaultServiceRules, holidays: plan2.holidays }, plan2.extensions);
    plan2.reopens.forEach((item) => assertStageReopen(item, calendar));
  }
  return plan2;
}
function stagePlanCalendar(plan2) {
  assertStagePlan(plan2);
  return buildStageCalendar(findStageTemplate(plan2.templateId), plan2.startDate, { ...defaultServiceRules, holidays: plan2.holidays }, plan2.extensions);
}
function validateExtension(request, used, template, limits = defaultExtensionRules) {
  assertStageTemplate(template);
  if (!template.stages.some((stage) => stage.key === request.stageKey)) throw new Error("Pilih tahap yang ada pada template campaign.");
  if (Number.isSafeInteger(request.days) && request.days > maxExtensionDaysPerRequest) throw new Error(`Satu izin paling lama ${maxExtensionDaysPerRequest} hari berturut-turut; ajukan izin terpisah di waktu berbeda.`);
  const issue = evaluateExtension(request, used, limits).issues[0];
  if (issue) {
    const messages = {
      reason_required: "Alasan perpanjangan wajib diisi (maksimal 2.000 karakter).",
      days_invalid: "Perpanjangan minimal 1 hari bulat.",
      total_limit: `Perpanjangan melebihi batas ${limits.maxTotalDays} hari per campaign (terpakai ${used.reduce((sum, item) => sum + item.days, 0)}).`,
      request_limit: `Perpanjangan hanya boleh diajukan ${limits.maxRequests} kali per campaign.`,
      proof_required: "Bukti wajib berupa PNG, JPEG, atau teks.",
      proof_kind_not_allowed: "Bukti wajib berupa PNG, JPEG, atau teks.",
      proof_invalid: issue.path === "proof.text" ? "Bukti teks wajib diisi (maksimal 2.000 karakter)." : "Bukti gambar harus berkas PNG atau JPEG yang tidak kosong."
    };
    throw new Error(messages[issue.code] ?? "Pengajuan perpanjangan tidak valid.");
  }
  return { ...request, reason: request.reason.trim() };
}
function assertStageReopen(reopen, calendar) {
  if (!calendar.some((stage) => stage.key === reopen.stageKey)) throw new Error("Pembukaan ulang mengacu ke tahap yang tidak ada.");
  if (reopen.openedBy !== "pic_campaign") throw new Error("Hanya PIC campaign yang boleh membuka ulang tahap.");
  if (reopen.clientApproved !== true) throw new Error("Pembukaan ulang tahap wajib disetujui klien.");
  if (!isDate2(reopen.until)) throw new Error("Batas pembukaan ulang tidak valid.");
  if (!reopen.reason?.trim()) throw new Error("Alasan pembukaan ulang wajib diisi.");
  return reopen;
}
function stageWindowState(calendar, stageKey, today, reopens = []) {
  const stage = calendar.find((item) => item.key === stageKey);
  if (!stage) throw new Error("Tahap tidak ada pada kalender campaign.");
  if (!isDate2(today)) throw new Error("Tanggal hari ini tidak valid.");
  if (today >= stage.start && today <= stage.end) return { open: true, via: "timeline" };
  if (reopens.some((item) => assertStageReopen(item, calendar).stageKey === stageKey && today >= stage.start && today <= item.until)) return { open: true, via: "reopen" };
  return { open: false, why: today < stage.start ? "not_started" : "closed" };
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/model.ts
function assertJobRules(rules) {
  if (rules.sowFee !== void 0 && (!Number.isSafeInteger(rules.sowFee) || rules.sowFee < 0)) throw new Error("Biaya per SOW harus rupiah bulat non-negatif.");
  if (rules.minAge !== void 0 && (!Number.isSafeInteger(rules.minAge) || rules.minAge < 13 || rules.minAge > 100)) throw new Error("Syarat usia minimum harus 13 sampai 100 tahun.");
  for (const key of ["requireLegalDoc", "requireIdCard", "storylineApprovalRequired"])
    if (rules[key] !== void 0 && typeof rules[key] !== "boolean") throw new Error("Pengaturan job tidak valid.");
  return rules;
}
var isHQOwner = (actor, campaign3) => actor.product === "hq" && actor.id === campaign3.ownerId;
function validDate(value) {
  const date = /* @__PURE__ */ new Date(value + "T00:00:00Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function validateCampaign(row) {
  if (![row.id, row.ownerId, row.title, row.brand, row.brief, row.objective, row.audience, row.messaging].every((value) => typeof value === "string" && value.trim()))
    throw new Error("Lengkapi identitas dan brief campaign.");
  const unique = (ids) => ids.every(Boolean) && new Set(ids).size === ids.length;
  if (!unique(row.batches.map((batch) => batch.id)) || !unique(row.assignments.map((item) => item.id)) || !unique(row.milestones.map((item) => item.id)))
    throw new Error("ID batch, assignment dan milestone harus unik.");
  if (row.batches.some((batch) => !batch.name.trim()) || row.milestones.some((item) => !item.title.trim() || !validDate(item.deadline)))
    throw new Error("Nama batch dan deadline milestone harus valid.");
  for (const assignment2 of row.assignments) {
    if (!row.batches.some((batch) => batch.id === assignment2.batchId) || !["creator-1", "creator-2"].includes(assignment2.creatorId) || !assignment2.creatorName.trim())
      throw new Error("Batch dan identitas assignment tidak valid.");
    if (!unique(assignment2.deliverables.map((item) => item.id)) || assignment2.deliverables.some((item) => !item.title.trim() || !item.platform.trim() || !validDate(item.deadline)))
      throw new Error("Deliverable dan deadline harus valid.");
    if (assignment2.socialProfiles.some((profile) => !profile.platform.trim() || !profile.handle.trim() || !validDate(profile.capturedAt) || profile.followers !== null && (!Number.isSafeInteger(profile.followers) || profile.followers < 0)))
      throw new Error("Snapshot akun sosial tidak valid.");
  }
  if (!unique(row.products.map((item) => item.id)) || row.products.some((item) => !item.name.trim() || !Number.isSafeInteger(item.referenceValue) || item.referenceValue < 0))
    throw new Error("Produk campaign tidak valid.");
  if (row.stagePlan) assertStagePlan(row.stagePlan);
  if (row.jobRules) assertJobRules(row.jobRules);
  if (row.budget) assertBudget(row.budget);
  if (row.ratingCriteria && (!unique(row.ratingCriteria.map((item) => item.id)) || row.ratingCriteria.some((item) => !item.label.trim())))
    throw new Error("Butir penilaian tidak valid.");
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/seed.ts
var ic100Talent = [
  ["Kreator IC-01", 1229, "Lifestyle", "Fresh Lemon"],
  ["Kreator IC-02", 1402, "Lifestyle", "Fresh Lemon"],
  ["Kreator IC-03", 941, "Lifestyle", "Strawberry (Smooth Berry)"],
  ["Kreator IC-04", 1158, "Lifestyle, Beauty, Foodies", "Strawberry (Smooth Berry)"],
  ["Kreator IC-05", 2631, "Lifestyle, Reviewer, Art", "Grape Burst"],
  ["Kreator IC-06", 1030, "Lifestyle", "Red Apple"],
  ["Kreator IC-07", 682, "Lifestyle, Foodies", "Mango"],
  ["Kreator IC-08", 2871, "Lifestyle, Fashion", "Fresh Lemon"]
];
function ic100Workflow(i) {
  const submissions = [{ version: 1, text: "Scene 1: morning run di taman, VO energik. Scene 2: istirahat, keluarkan IC 100 Fresh Lemon. Teks: #ISEENOLIMIT. CTA: dapatkan di vapestore terdekat, MSRP Rp110.000.", submittedAt: "2026-10-10T08:00:00.000Z" }];
  const reviews = i === 0 ? [{ version: 1, decision: "approved", note: 'Tambahkan "anti cepat gosong".', reviewer: "kol_manager", reviewedAt: "2026-10-11T03:00:00.000Z", actor: "hq-1" }] : i === 1 ? [{ version: 1, decision: "revision_requested", note: "Sebutkan MSRP dan where to buy di akhir.", reviewer: "client", reviewedAt: "2026-10-11T04:00:00.000Z", actor: "hq-1" }] : [];
  return {
    address: { recipient: `Kreator IC-0${i + 1}`, phone: "081200000000", full: "Alamat disamarkan untuk demo", savedAt: "2026-10-09T05:00:00.000Z" },
    receipt: { receivedAt: "2026-10-12T07:00:00.000Z" },
    storyline: { submissions, reviews }
  };
}
function ic100Campaign() {
  const products2 = ["Fresh Lemon", "Strawberry (Smooth Berry)", "Grape Burst", "Red Apple", "Mango"].map((name, i) => ({ id: `ic100-${i + 1}`, name, variant: "Saltnic 30mg 30ml", referenceValue: 11e4 }));
  return {
    id: "campaign-ic100",
    ownerId: "hq-1",
    title: "Campaign Vape Liquid IC 100",
    brand: "Vape Liquid IC 100",
    objective: "Liquid ramah di cartridge, anti cepat gosong; rasa buah natural dan dinginnya me-recharge mood.",
    audience: "Anak muda, vaper",
    messaging: "Filosofi #ISEENOLIMIT: nikmati liquid IC 100 setiap momen tanpa batas.",
    brief: "Kategori creator: fashion, OOTD, lifestyle, place to go, vaper/pod. Platform Instagram dan TikTok. Benefit: 1 pcs liquid (nilai Rp110.000) + fee Rp100.000. SOW: 1x Reels/TikTok (owning) + 1x checkout produk (dibayar brand). Budget marketing Rp30.000 per creator.",
    milestones: [{ id: "drafting", title: "Draft konten", deadline: "2026-10-20" }, { id: "posting", title: "Posting", deadline: "2026-10-22" }, { id: "insight", title: "Insight H+7", deadline: "2026-10-29" }],
    batches: [{ id: "ic100-b1", name: "Talent terpilih" }],
    products: products2,
    jobRules: { sowFee: 1e5, storylineApprovalRequired: true },
    stagePlan: { templateId: "kol-produk-ic100", startDate: "2026-10-07", holidays: [], extensions: [] },
    brandInstagram: "https://www.instagram.com/ic100.liquid",
    keepMonths: 6,
    budget: { targetTalents: 25, capAmount: 35e5, adminFeePerTalent: 4e4, finalTalentCount: 23, productReceivable: 22e4, cinevaSharePercent: 60 },
    targetRegions: [
      { region: "Jabodetabek", province: "DKI & Sekitar", creators: 4, posts: 4, views: 6261, note: "Final Okt\u2013Nov 2026 (selesai)" },
      { region: "Bandung & Sekitarnya", province: "Jawa Barat", creators: 2, posts: 2, views: 3661, note: "Final Okt\u2013Nov 2026 (selesai)" },
      { region: "Surabaya & Yogyakarta", province: "Jawa Timur / DIY", creators: 2, posts: 2, views: 3022, note: "Final Okt\u2013Nov 2026 (selesai)" }
    ],
    assignments: ic100Talent.map(([creatorName, views, niche, product], i) => ({
      id: `ic100-a${i + 1}`,
      batchId: "ic100-b1",
      creatorId: i % 2 ? "creator-2" : "creator-1",
      creatorName,
      socialProfiles: [{ platform: "Instagram", handle: `@kreator_ic_${String(i + 1).padStart(2, "0")}`, followers: null, capturedAt: "2026-10-29" }],
      deliverables: [
        { id: "reels", title: `1x Reels/TikTok owning \xB7 ${product} \xB7 niche ${niche} \xB7 ${views} views (insight)`, platform: "Instagram", postingRequired: true, deadline: "2026-10-22" },
        { id: "checkout", title: "1x checkout produk (dibayar brand)", platform: "Brand asset", postingRequired: false, deadline: "2026-10-10" }
      ],
      dataStatus: "completed",
      ...i < 3 ? { workflow: ic100Workflow(i) } : {}
    }))
  };
}
function campaignSeed() {
  return [ic100Campaign(), ...["hq-1", "hq-2"].map((ownerId, index) => {
    const isDecJan = index === 0;
    return {
      id: `campaign-demo-${index + 1}`,
      ownerId,
      title: isDecJan ? "Campaign Vape Liquid \u2014 Launch Des 2026\u2013Jan 2027 (Multi-Platform)" : `Campaign Studio Dummy ${index + 1}`,
      brand: isDecJan ? "Vape Liquid Series (Des\u2013Jan)" : `Brand Simulasi ${index + 1}`,
      objective: isDecJan ? "Peluncuran varian akhir tahun lintas platform (TikTok + Instagram Reels) dengan jangkauan kota tier-1 & tier-2." : "Mengenalkan produk simulasi",
      audience: isDecJan ? "Vaper aktif 18+, lifestyle & commuter kota besar" : "Audiens konten kreatif",
      messaging: isDecJan ? "Rasa segar konsisten, ramah cartridge, tersedia di vapestore terdekat." : "Cerita sederhana dari pengalaman kreator",
      brief: isDecJan ? "Mekanisme baru SOW multi-postingan & beda platform: setiap kreator wajib 1x TikTok Video (30\u201345s) dan 1x Instagram Reels Asset (multi-platform). Benefit: 1 pcs liquid (nilai Rp115.000) + fee Rp175.000 per SOW. Khusus vaper aktif usia 18+." : "Campaign contoh untuk simulasi alur kerja, penjadwalan, dan QC konten.",
      milestones: isDecJan ? [
        { id: "listing", title: "ACC Storyline", deadline: "2026-12-12" },
        { id: "draft", title: "Draft Multi-Platform", deadline: "2026-12-19" },
        { id: "posting", title: "Posting / ACC", deadline: "2026-12-26" }
      ] : [
        { id: "listing", title: "Listing talent", deadline: "2026-10-20" },
        { id: "draft", title: "Draft konten", deadline: "2026-10-24" },
        { id: "posting", title: "Posting / ACC", deadline: "2026-10-27" }
      ],
      batches: [{ id: "batch-1", name: isDecJan ? "Batch 1 \u2014 Des 2026\u2013Jan 2027" : "Batch pembuka" }],
      products: [
        isDecJan ? { id: "sku-demo", name: "Ice Mint Boost", variant: "Saltnic 30mg 30ml", referenceValue: 115e3 } : { id: "sku-demo", name: "Produk Studio Dummy", variant: "Demo", referenceValue: 125e3 }
      ],
      ...isDecJan ? {
        jobRules: { sowFee: 175e3, minAge: 18 },
        targetRegions: [
          { region: "Bandung & Sekitarnya", province: "Jawa Barat", creators: 4, posts: 8, note: "Target peluncuran Desember" },
          { region: "Jabodetabek", province: "DKI & Sekitar", creators: 6, posts: 12, note: "Target peluncuran Desember\u2013Januari" },
          { region: "Surabaya & Bali", province: "Jawa Timur & Bali", creators: 4, posts: 8, note: "Ekspansi Januari 2027" }
        ]
      } : {},
      assignments: ["creator-1", "creator-2"].map((creatorId, i) => ({
        id: `assignment-${index + 1}-${i + 1}`,
        batchId: "batch-1",
        creatorId,
        creatorName: isDecJan ? `Kreator Multi-0${i + 1}` : `Kreator Dummy ${i + 1}`,
        socialProfiles: isDecJan ? [
          { platform: "TikTok", handle: `@kreator_multi_0${i + 1}`, followers: i ? null : 18400, capturedAt: "2026-12-06" },
          { platform: "Instagram", handle: `@kreator.multi.0${i + 1}`, followers: i ? null : 12100, capturedAt: "2026-12-06" }
        ] : [{ platform: "Instagram", handle: `@creator_dummy_${i + 1}`, followers: i ? null : 1200, capturedAt: "2026-10-18" }],
        deliverables: isDecJan ? [
          { id: "output-1", title: "1x TikTok Video (30\u201345s) \u2014 Review Rasa", platform: "TikTok", postingRequired: true, deadline: "2026-12-26" },
          { id: "output-2", title: "1x Instagram Reels Asset (Multi-Platform)", platform: "Instagram", postingRequired: false, deadline: "2026-12-27" }
        ] : [
          { id: "output-1", title: "Video ulasan dummy", platform: "Instagram", postingRequired: true, deadline: "2026-10-27" },
          { id: "output-2", title: "Konten untuk brand", platform: "Brand asset", postingRequired: false, deadline: "2026-10-27" }
        ]
      }))
    };
  })];
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/rating.ts
var same2 = (left, right) => JSON.stringify(left) === JSON.stringify(right);
var assertHQ2 = (actor) => {
  if (actor.product !== "hq") throw new Error("Hanya HQ yang dapat mengelola penilaian.");
};
function recordRating(assignment2, criteria, actor, input, at2 = (/* @__PURE__ */ new Date()).toISOString()) {
  assertHQ2(actor);
  if (!criteria.length) throw new Error("Susun butir penilaian campaign lebih dulu.");
  if (!input.id.trim() || (assignment2.ratings ?? []).some((item) => item.id === input.id)) throw new Error("ID penilaian harus unik.");
  const comment = (input.comment ?? "").trim();
  if (comment.length > 2e3) throw new Error("Komentar maksimal 2.000 karakter.");
  if (input.continueCooperation !== void 0 && !["yes", "no"].includes(input.continueCooperation)) throw new Error("Pilihan lanjut kerja sama tidak valid.");
  for (const criterion of criteria) {
    const value = input.scores[criterion.id];
    if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error(`Nilai "${criterion.label}" harus bilangan bulat 1 sampai 5.`);
  }
  if (Object.keys(input.scores).some((id) => !criteria.some((item) => item.id === id))) throw new Error("Ada butir penilaian yang bukan milik campaign ini.");
  const rating = { id: input.id, ratedBy: actor.id, ratedAt: at2, scores: { ...input.scores }, comment, ...input.continueCooperation ? { continueCooperation: input.continueCooperation } : {} };
  return { ...assignment2, ratings: [...assignment2.ratings ?? [], rating] };
}
function assertRatingMutation(previous, next, actor, criteria) {
  const before = previous.ratings ?? [], after = next.ratings ?? [];
  if (same2(before, after)) return;
  assertHQ2(actor);
  if (after.length !== before.length + 1 || !same2(after.slice(0, before.length), before)) throw new Error("Riwayat penilaian tidak boleh diubah atau dihapus.");
  const added = after[after.length - 1];
  const replay = recordRating(previous, criteria, actor, { id: added.id, scores: added.scores, comment: added.comment, continueCooperation: added.continueCooperation }, added.ratedAt);
  if (!same2(replay.ratings, after)) throw new Error("Penilaian tidak valid.");
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/workflow.ts
var readWorkflow = (assignment2) => assignment2.workflow ?? {};
function storylineStatus(assignment2) {
  const story = readWorkflow(assignment2).storyline, latest = story?.submissions.at(-1);
  if (!story || !latest) return "not_submitted";
  const reviews = story.reviews.filter((item) => item.version === latest.version);
  if (reviews.some((item) => item.decision === "revision_requested")) return "revision_requested";
  return reviews.some((item) => item.reviewer === "kol_manager" && item.decision === "approved") ? "approved" : "submitted";
}
function assertWorkflowMutation(previous, next, actor) {
  const before = readWorkflow(previous), after = readWorkflow(next);
  if (JSON.stringify(before) === JSON.stringify(after)) return;
  const prefix = (a = [], b = []) => b.length >= a.length && a.every((item, i) => JSON.stringify(item) === JSON.stringify(b[i]));
  if (!prefix(before.storyline?.submissions, after.storyline?.submissions) || !prefix(before.storyline?.reviews, after.storyline?.reviews)) throw new Error("Riwayat storyline tidak boleh diubah.");
  if (before.receipt && (after.receipt?.receivedAt !== before.receipt.receivedAt || before.receipt.issue && JSON.stringify(after.receipt.issue) !== JSON.stringify(before.receipt.issue))) throw new Error("Riwayat penerimaan produk tidak boleh diubah.");
  if (actor.product === "hq" && (JSON.stringify(before.address) !== JSON.stringify(after.address) || JSON.stringify(before.receipt) !== JSON.stringify(after.receipt) || (after.storyline?.submissions.length ?? 0) !== (before.storyline?.submissions.length ?? 0))) throw new Error("HQ hanya mencatat review storyline.");
  if (actor.product === "creator" && (after.storyline?.reviews.length ?? 0) !== (before.storyline?.reviews.length ?? 0)) throw new Error("Creator tidak dapat mereview storyline.");
}
function assertStorylineGate(previous, next, campaign3) {
  if (!campaign3.jobRules?.storylineApprovalRequired) return;
  const drafts2 = (row) => Object.values(readExecution(row).deliverables).reduce((sum, item) => sum + item.drafts.length, 0);
  if (drafts2(next) > drafts2(previous) && storylineStatus(previous) !== "approved") throw new Error("Storyline wajib di-ACC KOL Manager sebelum menyetor draft konten.");
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/stageGate.ts
var creatorActionStages = {
  "kol-produk-ic100": { storyline: "drafting", draft: "drafting", posting: "posting", insight: "insight" },
  "reguler-bulanan": { storyline: "konten", draft: "konten", posting: "konten" }
};
var count2 = (rows2, pick) => pick(rows2);
var drafts = (row) => Object.values(readExecution(row).deliverables).reduce((sum, item) => sum + item.drafts.length, 0);
var postings = (row) => Object.values(readExecution(row).deliverables).filter((item) => item.posting).length;
var stories = (row) => readWorkflow(row).storyline?.submissions.length ?? 0;
var insights = (row) => readFinance(row).insights.length;
function creatorActionsOf(previous, next) {
  const result = [];
  if (count2(next, stories) > count2(previous, stories)) result.push("storyline");
  if (count2(next, drafts) > count2(previous, drafts)) result.push("draft");
  if (count2(next, postings) > count2(previous, postings)) result.push("posting");
  if (count2(next, insights) > count2(previous, insights)) result.push("insight");
  return result;
}
var todayOf = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
function assertStageWindowGate(previous, next, campaign3, actor, today = todayOf()) {
  if (actor.product !== "creator" || !campaign3.stagePlan) return;
  const map = creatorActionStages[campaign3.stagePlan.templateId];
  if (!map) return;
  const calendar = stagePlanCalendar(campaign3.stagePlan);
  for (const action of creatorActionsOf(previous, next)) {
    const key = map[action];
    if (!key) continue;
    const state = stageWindowState(calendar, key, today, campaign3.stagePlan.reopens);
    if (state.open) continue;
    const stage = calendar.find((item) => item.key === key);
    throw new Error(state.why === "not_started" ? `Tahap "${stage.label}" baru dibuka ${stage.start}; aksi ini belum bisa dilakukan.` : `Tahap "${stage.label}" sudah ditutup (batas ${stage.end}). Hubungi PIC campaign untuk membuka ulang.`);
  }
}

// 1.Frontend/HOTS/src/features/cineva-campaigns/repository.ts
var clone = (value) => JSON.parse(JSON.stringify(value));
function createCampaignRepository(storage) {
  const key = "campaigns", listeners = /* @__PURE__ */ new Set();
  const assertActor = (actor) => {
    if (!["hq", "creator"].includes(actor.product) || ![`${actor.product}-1`, `${actor.product}-2`].includes(actor.id)) throw new Error("Identitas dummy tidak dikenal.");
  };
  const read = () => {
    const saved = storage.get(key), rows2 = saved === null || saved === void 0 ? campaignSeed() : saved;
    try {
      if (!Array.isArray(rows2)) throw new Error();
      rows2.forEach(validateCampaign);
    } catch {
      throw new Error("Data campaign dummy tidak valid. Jangan menimpa data; periksa penyimpanan browser.");
    }
    return clone(rows2);
  };
  const write = (rows2) => {
    rows2.forEach(validateCampaign);
    const previous = read();
    storage.set(key, rows2);
    if (JSON.stringify(storage.get(key)) !== JSON.stringify(rows2)) {
      storage.set(key, previous);
      throw new Error("Campaign dummy belum tersimpan.");
    }
    listeners.forEach((listener) => listener());
  };
  const visible = (row, actor) => isHQOwner(actor, row) || actor.product === "creator" && row.assignments.some((item) => item.creatorId === actor.id);
  const assertNewAssignments = (assignments) => {
    if (assignments.some((item) => item.execution !== void 0 || item.finance !== void 0 || item.ratings !== void 0 || item.workflow !== void 0))
      throw new Error("Assignment baru harus tanpa progress atau ledger; gunakan tindakan operasional setelah dibuat.");
  };
  const project = (row, actor) => {
    const copy = clone(row);
    if (actor.product === "creator") {
      copy.assignments = copy.assignments.filter((item) => item.creatorId === actor.id).map((item) => {
        if (item.finance) delete item.finance.marketingAmount;
        delete item.ratings;
        return item;
      });
      delete copy.budget;
      const ownBatches = new Set(copy.assignments.map((item) => item.batchId));
      copy.batches = copy.batches.filter((batch) => ownBatches.has(batch.id));
    }
    return copy;
  };
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getCampaigns(actor) {
      assertActor(actor);
      return read().filter((row) => visible(row, actor)).map((row) => project(row, actor));
    },
    get(id, actor) {
      assertActor(actor);
      const row = read().find((item) => item.id === id);
      if (!row || !visible(row, actor)) throw new Error("Campaign tidak tersedia.");
      return project(row, actor);
    },
    create(actor, row) {
      assertActor(actor);
      if (!isHQOwner(actor, row)) throw new Error("Hanya HQ pemilik dapat membuat campaign.");
      assertNewAssignments(row.assignments);
      const rows2 = read();
      if (rows2.some((item) => item.id === row.id)) throw new Error("ID campaign sudah ada.");
      write([...rows2, clone(row)]);
    },
    mutate(actor, id, update2, expectedRevision) {
      assertActor(actor);
      const rows2 = read(), row = rows2.find((item) => item.id === id);
      if (!row || !isHQOwner(actor, row)) throw new Error("Hanya HQ pemilik dapat mengubah campaign.");
      if (expectedRevision !== void 0 && (row.revision ?? 0) !== expectedRevision) throw new Error("Campaign berubah. Muat kondisi terbaru.");
      const next = update2(clone(row));
      if (next.id !== row.id || next.ownerId !== row.ownerId) throw new Error("Identitas campaign tidak boleh berubah.");
      if (row.assignments.some((assignment2) => JSON.stringify(next.assignments.find((item) => item.id === assignment2.id)) !== JSON.stringify(assignment2)))
        throw new Error("Assignment existing hanya diubah melalui tindakan assignment.");
      assertNewAssignments(next.assignments.filter((item) => !row.assignments.some((previous) => previous.id === item.id)));
      assertBudgetChange(row, next);
      write(rows2.map((item) => item.id === id ? { ...clone(next), revision: (row.revision ?? 0) + 1 } : item));
    },
    updateAssignment(actor, id, assignmentId, update2, expectedRevision) {
      assertActor(actor);
      const rows2 = read(), campaign3 = rows2.find((item) => item.id === id), assignment2 = campaign3?.assignments.find((item) => item.id === assignmentId);
      if (!campaign3 || !assignment2 || !(isHQOwner(actor, campaign3) || actor.product === "creator" && assignment2.creatorId === actor.id)) throw new Error("Assignment tidak tersedia.");
      if (expectedRevision !== void 0 && (campaign3.revision ?? 0) !== expectedRevision) throw new Error("Campaign berubah. Muat kondisi terbaru.");
      const next = update2(clone(assignment2));
      if (next.id !== assignment2.id || next.creatorId !== assignment2.creatorId || next.batchId !== assignment2.batchId) throw new Error("Identitas assignment tidak boleh berubah.");
      if (assignment2.execution || assignment2.finance) {
        if (assignment2.deliverables.some((deliverable) => JSON.stringify(next.deliverables.find((item) => item.id === deliverable.id)) !== JSON.stringify(deliverable)))
          throw new Error("Output yang memiliki progress atau ledger harus dipertahankan; tambahkan output baru.");
      }
      if (actor.product === "creator") {
        const stable = (value) => {
          const copy = clone(value);
          delete copy.execution;
          delete copy.finance;
          delete copy.workflow;
          return copy;
        };
        if (JSON.stringify(stable(next)) !== JSON.stringify(stable(assignment2))) throw new Error("Creator hanya dapat memperbarui pelaksanaan assignment sendiri.");
      }
      assertExecutionMutation(assignment2, next, actor, campaign3.products);
      assertFinanceMutation(assignment2, next, actor);
      assertWorkflowMutation(assignment2, next, actor);
      assertStorylineGate(assignment2, next, campaign3);
      assertStageWindowGate(assignment2, next, campaign3, actor);
      assertRatingMutation(assignment2, next, actor, campaign3.ratingCriteria ?? []);
      assertBudgetChange(campaign3, { ...campaign3, assignments: campaign3.assignments.map((current) => current.id === assignmentId ? next : current) });
      write(rows2.map((item) => item.id === id ? { ...item, revision: (item.revision ?? 0) + 1, assignments: item.assignments.map((current) => current.id === assignmentId ? clone(next) : current) } : item));
    }
  };
}
var campaignRepository = createCampaignRepository(createAppStorage("cineva_campaigns_dummy_v2"));

// 1.Frontend/HOTS/src/features/cineva-campaigns/apiMapping.ts
var trialIdentities = (() => {
  const users = { "hq-1": 10, "hq-2": 11, "creator-1": 20, "creator-2": 21 };
  const reverse = new Map(Object.entries(users).map(([id, userId]) => [userId, id]));
  return {
    toFrontend: (userId) => reverse.get(userId) ?? `user-${userId}`,
    toUserId: (id) => {
      if (!(id in users)) throw new Error(`Identitas ${id} tidak dikenal oleh API percobaan.`);
      return users[id];
    }
  };
})();
function planCreateBody(row) {
  if (row.budget) throw new Error("Budget campaign belum didukung API percobaan.");
  if (Object.keys(row.jobRules ?? {}).length) throw new Error("Pengaturan per job belum didukung API percobaan; kosongkan biaya SOW, usia, dokumen, dan ACC storyline.");
  return {
    title: row.title,
    brand: row.brand,
    brief: row.brief,
    objective: row.objective,
    audience: row.audience,
    messaging: row.messaging,
    batches: row.batches.map((item) => ({ name: item.name })),
    milestones: row.milestones.map((item) => ({ title: item.title, deadline: item.deadline })),
    products: row.products.map((item) => ({ name: item.name, variant: item.variant, referenceValue: item.referenceValue }))
  };
}

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/budget.test.ts
var hq = { id: "hq-1", product: "hq" };
var creator = { id: "creator-1", product: "creator" };
var assignment = (index, fee, extra = {}) => ({
  id: `a${index}`,
  batchId: "b",
  creatorId: "creator-1",
  creatorName: `Kreator ${index}`,
  socialProfiles: [],
  deliverables: [],
  finance: {
    feeAmount: fee,
    marketingAmount: extra.marketing ?? 0,
    productBenefitAmount: extra.product ?? 0,
    processing: false,
    insights: [],
    payments: extra.paid ? [{ id: `p${index}`, amount: extra.paid, paidAt: "2026-12-01", evidence: "ref" }] : []
  }
});
var campaign = (budget, assignments) => ({
  id: "c",
  ownerId: "hq-1",
  title: "T",
  brand: "B",
  brief: "b",
  objective: "o",
  audience: "a",
  messaging: "m",
  milestones: [],
  batches: [{ id: "b", name: "B" }],
  products: [],
  assignments,
  ...budget ? { budget } : {}
});
var fees = (count3, fee, from = 1) => Array.from({ length: count3 }, (_, i) => assignment(from + i, fee));
(0, import_node_test2.default)("budget validation: counts, money, and a required ceiling", () => {
  import_strict2.default.doesNotThrow(() => assertBudget({ targetTalents: 20, clientRatePerTalent: 15e5, plannedCreatorRate: 1e6 }));
  import_strict2.default.doesNotThrow(() => assertBudget({ targetTalents: 20, capAmount: 25e6 }));
  for (const bad of [
    { targetTalents: 0, capAmount: 1 },
    { targetTalents: 1.5, capAmount: 1 },
    { targetTalents: 1001, capAmount: 1 },
    { targetTalents: 5 },
    { targetTalents: 5, capAmount: 0 },
    { targetTalents: 5, capAmount: -1 },
    { targetTalents: 5, clientRatePerTalent: 10.5 },
    { targetTalents: 5, capAmount: 100, plannedCreatorRate: -1 },
    { targetTalents: 5, capAmount: 100, countMarketing: "ya" },
    { targetTalents: 1e3, clientRatePerTalent: Number.MAX_SAFE_INTEGER },
    null,
    []
  ]) import_strict2.default.throws(() => assertBudget(bad), void 0, JSON.stringify(bad));
  import_strict2.default.equal(budgetCap({ targetTalents: 20, clientRatePerTalent: 15e5 }), 3e7);
  import_strict2.default.equal(budgetCap({ targetTalents: 20, clientRatePerTalent: 15e5, capAmount: 25e6 }), 25e6, "an explicit ceiling wins");
});
(0, import_node_test2.default)("example 1: client Rp1,5jt per talent x 20, creators Rp1jt: ceiling 30jt, cost 20jt, margin 10jt", () => {
  const summary = budgetSummary(campaign({ targetTalents: 20, clientRatePerTalent: 15e5, plannedCreatorRate: 1e6 }, fees(20, 1e6)));
  import_strict2.default.equal(summary.cap, 3e7);
  import_strict2.default.equal(summary.committed, 2e7);
  import_strict2.default.equal(summary.remaining, 1e7);
  import_strict2.default.equal(summary.clientRevenue, 3e7);
  import_strict2.default.equal(summary.margin, 1e7);
  import_strict2.default.ok(Math.abs(summary.marginPercent - 33.3333) < 1e-3);
  import_strict2.default.equal(summary.status, "within");
  import_strict2.default.deepEqual([summary.confirmed, summary.openSlots, summary.unsetRates], [20, 0, 0]);
  import_strict2.default.equal(summary.plannedCreatorCost, 2e7);
});
(0, import_node_test2.default)("example 2: budget 25jt, creators differ, final 23,7jt: the remaining 1,3jt is visible", () => {
  const rows2 = [...fees(10, 12e5), ...fees(10, 117e4, 11)];
  const summary = budgetSummary(campaign({ targetTalents: 20, capAmount: 25e6 }, rows2));
  import_strict2.default.equal(summary.committed, 237e5);
  import_strict2.default.equal(summary.remaining, 13e5);
  import_strict2.default.ok(Math.abs(summary.utilization - 94.8) < 1e-9);
  import_strict2.default.equal(summary.status, "within");
  import_strict2.default.equal(summary.clientRevenue, null, "without a client rate the revenue is not guessed");
  import_strict2.default.equal(summary.margin, null);
  import_strict2.default.ok(Math.abs(summary.averageFee - 1185e3) < 1e-6, "rates differ per creator and the average says so");
});
(0, import_node_test2.default)("rates that are not agreed yet are projected from the planned allocation, not assumed", () => {
  const rows2 = [...fees(15, 1e6), ...fees(5, 0, 16)];
  const summary = budgetSummary(campaign({ targetTalents: 20, capAmount: 25e6, plannedCreatorRate: 15e5 }, rows2));
  import_strict2.default.equal(summary.unsetRates, 5);
  import_strict2.default.equal(summary.committed, 15e6, "only agreed fees are committed");
  import_strict2.default.equal(summary.projected, 225e5);
  import_strict2.default.equal(summary.projectedStatus, "within");
  const tight = budgetSummary(campaign({ targetTalents: 20, capAmount: 2e7, plannedCreatorRate: 15e5 }, rows2));
  import_strict2.default.equal(tight.projected, 225e5);
  import_strict2.default.equal(tight.projectedStatus, "over", "the projection warns before the ceiling is actually crossed");
  import_strict2.default.equal(tight.status, "within");
  import_strict2.default.equal(budgetSummary(campaign({ targetTalents: 20, capAmount: 25e6 }, rows2)).projected, null, "no planned allocation, no projection");
});
(0, import_node_test2.default)("marketing and product value count as Cineva cost only when the budget says so", () => {
  const rows2 = [assignment(1, 1e6, { marketing: 1e5, product: 11e4, paid: 4e5 })];
  const base2 = { targetTalents: 5, capAmount: 1e7 };
  import_strict2.default.equal(budgetSummary(campaign(base2, rows2)).committed, 1e6);
  import_strict2.default.equal(budgetSummary(campaign({ ...base2, countMarketing: true }, rows2)).committed, 11e5);
  import_strict2.default.equal(budgetSummary(campaign({ ...base2, countMarketing: true, countProductBenefit: true }, rows2)).committed, 121e4);
  import_strict2.default.equal(budgetSummary(campaign(base2, rows2)).paid, 4e5, "cash paid is tracked separately from the commitment");
});
(0, import_node_test2.default)("cap status, open slots, revenue cap, and no budget", () => {
  import_strict2.default.equal(budgetSummary(campaign({ targetTalents: 5, capAmount: 5e6 }, fees(5, 1e6))).status, "at_cap");
  const over = budgetSummary(campaign({ targetTalents: 5, capAmount: 4e6 }, fees(5, 1e6)));
  import_strict2.default.deepEqual([over.status, over.remaining], ["over", -1e6]);
  import_strict2.default.equal(budgetSummary(campaign({ targetTalents: 5, capAmount: 9e6 }, fees(2, 1e6))).openSlots, 3);
  import_strict2.default.equal(budgetSummary(campaign({ targetTalents: 2, capAmount: 9e6 }, fees(4, 1e6))).openSlots, 0, "never negative");
  const capped = budgetSummary(campaign({ targetTalents: 10, clientRatePerTalent: 2e6, capAmount: 5e6 }, fees(4, 1e6)));
  import_strict2.default.equal(capped.clientRevenue, 5e6, "the client never pays beyond the ceiling");
  import_strict2.default.equal(budgetSummary(campaign(void 0, fees(2, 1e6))), null);
  const empty = budgetSummary(campaign({ targetTalents: 5, capAmount: 5e6 }, []));
  import_strict2.default.deepEqual([empty.committed, empty.averageFee, empty.utilization], [0, null, 0]);
});
(0, import_node_test2.default)("the ceiling is hard for increases and decreases stay possible", () => {
  const budget = { targetTalents: 20, capAmount: 25e6 };
  const ok = campaign(budget, [...fees(10, 12e5), ...fees(10, 117e4, 11)]);
  const raise = campaign(budget, [...fees(10, 12e5), ...fees(9, 117e4, 11), assignment(20, 297e4)]);
  import_strict2.default.throws(() => assertBudgetChange(ok, raise), /Rp25\.500\.000 melebihi plafon budget Rp25\.000\.000 \(selisih Rp500\.000\)/);
  import_strict2.default.doesNotThrow(() => assertBudgetChange(ok, campaign(budget, [...fees(10, 12e5), ...fees(9, 117e4, 11), assignment(20, 13e5)])), "still within the ceiling");
  const already = campaign({ targetTalents: 5, capAmount: 4e6 }, fees(5, 1e6));
  import_strict2.default.doesNotThrow(() => assertBudgetChange(already, { ...already, title: "diubah" }), "an unrelated change on an over-cap campaign is allowed");
  import_strict2.default.doesNotThrow(() => assertBudgetChange(already, campaign(already.budget, fees(5, 9e5))), "lowering fees is allowed even while over the ceiling");
  import_strict2.default.throws(() => assertBudgetChange(already, campaign(already.budget, fees(5, 11e5))), /melebihi plafon/);
  import_strict2.default.throws(() => assertBudgetChange(ok, { ...ok, budget: { ...budget, capAmount: 2e7 } }), /melebihi plafon/, "the ceiling cannot be lowered below what is agreed");
  import_strict2.default.doesNotThrow(() => assertBudgetChange(ok, { ...ok, budget: { ...budget, capAmount: 3e7 } }));
  import_strict2.default.throws(() => assertBudgetChange(ok, { ...ok, budget: void 0 }), /tidak boleh dihapus/);
  import_strict2.default.doesNotThrow(() => assertBudgetChange(campaign(budget, []), campaign(void 0, [])), "a budget with nothing agreed can be removed");
});
(0, import_node_test2.default)("repository: only the owning HQ sees and sets the budget, and the ceiling is enforced on fees", () => {
  let data;
  const repo = createCampaignRepository({ get() {
    return structuredClone(data);
  }, set(_key, next) {
    data = structuredClone(next);
  } });
  const id = "campaign-demo-1", revision = () => repo.get(id, hq).revision ?? 0;
  repo.mutate(hq, id, (row) => ({ ...row, budget: { targetTalents: 2, capAmount: 1e6, clientRatePerTalent: 6e5 } }), revision());
  import_strict2.default.equal(repo.get(id, hq).budget?.capAmount, 1e6);
  import_strict2.default.equal(repo.get(id, creator).budget, void 0, "the creator projection never carries the client budget or margin");
  import_strict2.default.throws(() => repo.mutate(hq, id, (row) => ({ ...row, budget: { targetTalents: 0, capAmount: 1 } }), revision()), /talent target/);
  const ids = repo.get(id, hq).assignments.map((item) => item.id);
  repo.updateAssignment(hq, id, ids[0], (current) => configureFinance(current, hq, { feeAmount: 6e5, marketingAmount: 0, productBenefitAmount: 0 }));
  import_strict2.default.throws(() => repo.updateAssignment(hq, id, ids[1], (current) => configureFinance(current, hq, { feeAmount: 5e5, marketingAmount: 0, productBenefitAmount: 0 })), /melebihi plafon budget Rp1\.000\.000/);
  repo.updateAssignment(hq, id, ids[1], (current) => configureFinance(current, hq, { feeAmount: 4e5, marketingAmount: 0, productBenefitAmount: 0 }));
  import_strict2.default.equal(budgetSummary(repo.get(id, hq)).status, "at_cap");
  import_strict2.default.throws(() => repo.mutate(hq, id, (row) => ({ ...row, budget: { ...row.budget, capAmount: 9e5 } }), revision()), /melebihi plafon/);
});
(0, import_node_test2.default)("the trial API does not pretend to store a budget", () => {
  import_strict2.default.throws(() => planCreateBody({ ...campaign({ targetTalents: 2, capAmount: 1e6 }, []) }), /Budget campaign belum didukung API/);
});
var withRate = (index) => assignment(index, 1e5, { marketing: 3e4 });
var kols = (count3) => Array.from({ length: count3 }, (_, i) => withRate(i + 1));
(0, import_node_test2.default)("admin fee per talent: Cece budget Rp4.000.000 already includes Rp30.000 per KOL (client note, 2 Dec 2026)", () => {
  const budget = { targetTalents: 25, capAmount: 4e6, adminFeePerTalent: 3e4, countMarketing: true };
  import_strict2.default.doesNotThrow(() => assertBudget(budget));
  const full = budgetSummary(campaign(budget, kols(25)));
  import_strict2.default.equal(full.handling, 75e4, "25 KOL x Rp30.000");
  import_strict2.default.equal(full.pool, 325e4);
  import_strict2.default.equal(full.committed, 25 * 13e4, "fee Rp100.000 + marketing Rp30.000 per KOL");
  import_strict2.default.equal(full.status, "at_cap");
  import_strict2.default.equal(budgetSummary(campaign(budget, kols(24))).remaining, 13e4);
  import_strict2.default.equal(budgetSummary(campaign(budget, kols(26))).status, "over", "a 26th KOL no longer fits");
  import_strict2.default.throws(() => assertBudgetChange(campaign(budget, kols(25)), campaign(budget, kols(26))), /anggaran KOL Rp3\.250\.000 setelah biaya penanganan Rp750\.000/);
  import_strict2.default.equal(budgetSummary(campaign({ ...budget, adminFeePerTalent: 4e4, targetTalents: 20 }, [])).handling, 8e5);
});
(0, import_node_test2.default)("handling percent: a budget outside the usual campaign total pays 25-30% (client note, 2 Dec 2026)", () => {
  const budget = { targetTalents: 20, capAmount: 2e7, handlingPercent: 25 };
  const summary = budgetSummary(campaign(budget, []));
  import_strict2.default.equal(summary.handling, 5e6);
  import_strict2.default.equal(summary.pool, 15e6);
  for (const bad of [-1, 51, Number.NaN, "25"]) import_strict2.default.throws(() => assertBudget({ ...budget, handlingPercent: bad }), /biaya penanganan/);
  import_strict2.default.throws(() => assertBudget({ ...budget, adminFeePerTalent: 3e4 }), /bukan keduanya/);
  import_strict2.default.throws(() => assertBudget({ ...budget, handlingPercent: void 0, adminFeePerTalent: -1 }), /Biaya administrasi/);
  const plain = budgetSummary(campaign({ targetTalents: 2, capAmount: 1e6 }, []));
  import_strict2.default.equal(plain.handling, 0, "a budget with neither setting behaves as before");
  import_strict2.default.equal(plain.pool, 1e6);
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/creatorGrade.test.ts
var import_node_test3 = __toESM(require("node:test"));
var import_strict3 = __toESM(require("node:assert/strict"));

// 1.Frontend/HOTS/src/features/cineva-campaigns/creatorGrade.ts
var DEFAULT_GRADE_THRESHOLDS = { premium: 7, a: 5, b: 3, low: 1 };
var GRADE_WINDOW = 10;
function assertThresholds(t) {
  const values = [t?.premium, t?.a, t?.b, t?.low];
  if (!values.every((v) => typeof v === "number" && Number.isFinite(v) && v >= 0)) throw new Error("Ambang grade harus angka non-negatif.");
  if (!(t.premium > t.a && t.a > t.b && t.b >= t.low)) throw new Error("Ambang grade harus menurun: Premium > A > B >= rendah.");
  return t;
}
function gradeCreator(ers, thresholds = DEFAULT_GRADE_THRESHOLDS) {
  assertThresholds(thresholds);
  const used = ers.filter((v) => typeof v === "number" && Number.isFinite(v) && v >= 0).slice(0, GRADE_WINDOW);
  if (!used.length) return { grade: null, er: null, posts: 0, insufficientData: true, low: false };
  const er = used.reduce((sum, v) => sum + v, 0) / used.length;
  const grade = er >= thresholds.premium ? "Premium" : er >= thresholds.a ? "A" : er >= thresholds.b ? "B" : "C";
  return { grade, er, posts: used.length, insufficientData: used.length < GRADE_WINDOW, low: er < thresholds.low };
}

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/creatorGrade.test.ts
(0, import_node_test3.default)("grade boundaries follow the approved table and are inclusive at the lower edge", () => {
  const grade = (er) => gradeCreator([er]).grade;
  import_strict3.default.deepEqual([7, 6.99, 5, 4.99, 3, 2.99, 0].map(grade), ["Premium", "A", "A", "B", "B", "C", "C"]);
  import_strict3.default.equal(gradeCreator([0.5]).low, true);
  import_strict3.default.equal(gradeCreator([1]).low, false);
});
(0, import_node_test3.default)("grade uses the mean of the latest 10 posts and flags fewer than 10 as insufficient", () => {
  const full = gradeCreator([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 0, 0]);
  import_strict3.default.equal(full.posts, 10, "older posts beyond the window are ignored");
  import_strict3.default.equal(full.grade, "Premium");
  import_strict3.default.equal(full.insufficientData, false);
  const few = gradeCreator([4, 6]);
  import_strict3.default.equal(few.er, 5);
  import_strict3.default.equal(few.grade, "A");
  import_strict3.default.equal(few.insufficientData, true);
});
(0, import_node_test3.default)("missing or invalid ER is dropped, never counted as zero", () => {
  import_strict3.default.deepEqual(gradeCreator([null, void 0, Number.NaN, -1]), { grade: null, er: null, posts: 0, insufficientData: true, low: false });
  import_strict3.default.equal(gradeCreator([null, 8]).er, 8);
});
(0, import_node_test3.default)("thresholds can be changed by an admin but must descend", () => {
  import_strict3.default.equal(gradeCreator([4], { premium: 20, a: 7, b: 4, low: 1 }).grade, "B");
  import_strict3.default.throws(() => assertThresholds({ premium: 3, a: 5, b: 3, low: 1 }), /menurun/);
  import_strict3.default.throws(() => assertThresholds({ ...DEFAULT_GRADE_THRESHOLDS, a: -1 }), /non-negatif/);
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/execution.test.ts
var import_node_test4 = __toESM(require("node:test"));
var import_strict4 = __toESM(require("node:assert/strict"));
var creator2 = { id: "creator-1", product: "creator" };
var hq2 = { id: "hq-1", product: "hq" };
var products = [{ id: "sku-one", name: "Produk sintetis", variant: "Varian A", referenceValue: 1e5 }];
var at = "2026-10-18T03:00:00.000Z";
var reviewAt = "2026-10-18T04:00:00.000Z";
function fixture() {
  return { id: "assignment-one", creatorId: creator2.id, creatorName: "Creator dummy", batchId: "batch-one", socialProfiles: [], deliverables: [
    { id: "post", title: "Reels dummy", platform: "Instagram", deadline: "2026-10-22", postingRequired: true, outputOwner: "creator" },
    { id: "brand", title: "Raw video dummy", platform: "Brand", deadline: "2026-10-22", postingRequired: false, outputOwner: "brand" }
  ] };
}
function submitted(id = "post") {
  return submitDraft(fixture(), creator2, id, { url: "https://example.test/draft", note: "Draft dummy" }, 0, at);
}
function approved(id = "post") {
  return reviewDraft(submitted(id), hq2, id, { decision: "approved", note: "QC dummy", draftVersion: 1, approvals: ["client", "owner"] }, 1, reviewAt);
}
(0, import_node_test4.default)("Choice and fulfillment remain independent of deliverable and payout state", () => {
  const empty = fixture(), selected = chooseProduct(empty, creator2, products, "sku-one", 0);
  import_strict4.default.equal(readExecution(empty).product.choice, "unselected");
  import_strict4.default.equal(readExecution(selected).product.fulfillment, "pending");
  import_strict4.default.equal(getDeliveryExecution(selected, "post").status, "not_submitted");
  import_strict4.default.throws(() => progressFulfillment(selected, creator2, "ordered", 1));
  const ordered = progressFulfillment(selected, hq2, "ordered", 1);
  import_strict4.default.throws(() => chooseProduct(ordered, creator2, products, "sku-one", 2));
  const received = progressFulfillment(ordered, creator2, "received", 2);
  import_strict4.default.equal(readExecution(received).product.fulfillment, "received");
  import_strict4.default.equal(received.finance, void 0);
  import_strict4.default.throws(() => progressFulfillment(received, hq2, "received", 3));
});
(0, import_node_test4.default)("Creator draft -> HQ revision -> newer draft -> QC approval preserves version history", () => {
  const first = submitted();
  const revised = reviewDraft(first, hq2, "post", { decision: "revision_requested", note: "Perbaiki outro", draftVersion: 1 }, 1, reviewAt);
  const second = submitDraft(revised, creator2, "post", { url: "https://example.test/draft-v2", note: "Outro diperbaiki" }, 2, "2026-10-18T05:00:00Z");
  import_strict4.default.throws(() => reviewDraft(second, hq2, "post", { decision: "approved", note: "", draftVersion: 1 }, 3));
  const approvedRow = reviewDraft(second, hq2, "post", { decision: "approved", note: "", draftVersion: 2, approvals: ["client", "owner"] }, 3, "2026-10-18T06:00:00Z");
  const delivery = getDeliveryExecution(approvedRow, "post");
  import_strict4.default.equal(delivery.status, "approved");
  import_strict4.default.equal(delivery.drafts.length, 2);
  import_strict4.default.equal(delivery.reviews.length, 2);
  import_strict4.default.equal(getDeliveryExecution(first, "post").reviews.length, 0);
});
(0, import_node_test4.default)("Posting requires QC approved creator output, valid URL/date and is stored separately", () => {
  import_strict4.default.throws(() => recordPosting(submitted(), creator2, "post", { url: "https://example.test/post", postedAt: "2026-10-18" }, 1));
  const ready = approved();
  import_strict4.default.throws(() => recordPosting(ready, creator2, "post", { url: "javascript:alert(1)", postedAt: "2026-10-18" }, 2));
  import_strict4.default.throws(() => recordPosting(ready, creator2, "post", { url: "https://example.test/post", postedAt: "2026-02-31" }, 2));
  import_strict4.default.throws(() => recordPosting(ready, creator2, "post", { url: "https://example.test/post", postedAt: "2026-10-17" }, 2));
  const posted = recordPosting(ready, creator2, "post", { url: "https://example.test/post", postedAt: "2026-10-19" }, 2);
  import_strict4.default.equal(getDeliveryExecution(posted, "post").status, "approved");
  import_strict4.default.equal(getDeliveryExecution(posted, "post").posting?.postedAt, "2026-10-19");
  import_strict4.default.throws(() => recordPosting(posted, creator2, "post", { url: "https://example.test/new", postedAt: "2026-10-19" }, 3));
  import_strict4.default.throws(() => recordPosting(approved("brand"), creator2, "brand", { url: "https://example.test/post", postedAt: "2026-10-19" }, 2));
});
(0, import_node_test4.default)("Creator identity, HQ QC role and stale execution revisions are enforced", () => {
  import_strict4.default.throws(() => submitDraft(fixture(), { ...creator2, id: "creator-2" }, "post", { url: "https://example.test/draft", note: "" }, 0));
  import_strict4.default.throws(() => submitDraft(fixture(), hq2, "post", { url: "https://example.test/draft", note: "" }, 0));
  import_strict4.default.throws(() => reviewDraft(submitted(), creator2, "post", { decision: "approved", note: "", draftVersion: 1 }, 1));
  import_strict4.default.throws(() => reviewDraft(submitted(), hq2, "post", { decision: "revision_requested", note: "", draftVersion: 1 }, 1));
  import_strict4.default.throws(() => reviewDraft(submitted(), hq2, "post", { decision: "approved", note: "", draftVersion: 1 }, 0), /berubah/);
  import_strict4.default.throws(() => reviewDraft(submitted(), hq2, "post", { decision: "approved", note: "", draftVersion: 1 }, 1, "2026-10-17T00:00:00Z"));
  import_strict4.default.throws(() => submitDraft(fixture(), creator2, "post", { url: "https://example.test/draft", note: "" }, 0, "2026-02-31T03:00:00Z"));
  import_strict4.default.throws(() => getDeliveryExecution(fixture(), "unknown"));
});
(0, import_node_test4.default)("HTTP(S) URLs reject executable/file schemes, credentials and malformed values", () => {
  for (const value of ["javascript:alert(1)", "file:///tmp/a", "/relative/path", "not a url", "https://user:pass@example.test"]) import_strict4.default.throws(() => validHttpUrl(value));
  import_strict4.default.equal(validHttpUrl(" https://example.test/path "), "https://example.test/path");
});
(0, import_node_test4.default)("Repository execution guard replays legal actions and rejects forged QC/history or fulfillment", () => {
  const row = fixture(), selected = chooseProduct(row, creator2, products, "sku-one", 0);
  import_strict4.default.doesNotThrow(() => assertExecutionMutation(row, selected, creator2, products));
  const ordered = progressFulfillment(selected, hq2, "ordered", 1);
  import_strict4.default.throws(() => assertExecutionMutation(selected, ordered, creator2, products));
  import_strict4.default.doesNotThrow(() => assertExecutionMutation(selected, ordered, hq2, products));
  const first = submitted(), review = approved();
  import_strict4.default.doesNotThrow(() => assertExecutionMutation(row, first, creator2, products));
  import_strict4.default.throws(() => assertExecutionMutation(first, review, creator2, products));
  import_strict4.default.doesNotThrow(() => assertExecutionMutation(first, review, hq2, products));
  const forged = structuredClone(review);
  forged.execution.revision++;
  forged.execution.deliverables.post.drafts[0].url = "https://example.test/rewrite";
  import_strict4.default.throws(() => assertExecutionMutation(review, forged, creator2, products));
  const deleted = { ...review, execution: void 0 };
  import_strict4.default.throws(() => assertExecutionMutation(review, deleted, creator2, products));
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/finance.test.ts
var import_node_test5 = __toESM(require("node:test"));
var import_strict5 = __toESM(require("node:assert/strict"));
var hq3 = { id: "hq-1", product: "hq" };
var creator3 = { id: "creator-1", product: "creator" };
var metrics = { likes: 10, comments: 2, shares: 3, saves: 4, reposts: 1, views: 200 };
function fixture2() {
  return {
    id: "talent-dummy",
    batchId: "batch-dummy",
    creatorId: creator3.id,
    creatorName: "Creator dummy",
    socialProfiles: [],
    deliverables: [{ id: "post-dummy", title: "Dummy post", platform: "Instagram", postingRequired: true, deadline: "2026-10-10" }],
    execution: { revision: 1, product: { choice: "unselected", fulfillment: "pending" }, deliverables: {
      "post-dummy": { status: "approved", drafts: [], reviews: [], posting: { url: "https://example.test/dummy-post", postedAt: "2026-10-10" } }
    } }
  };
}
var withInsight = (a) => recordInsight(a, creator3, { id: "insight-gate", deliverableId: "post-dummy", capturedAt: "2026-10-17", metrics });
(0, import_node_test5.default)("Creator cash fee, marketing and non-cash benefit remain separate from paid ledger", () => {
  let assignment2 = configureFinance(withInsight(fixture2()), hq3, { feeAmount: 3e5, marketingAmount: 9e4, productBenefitAmount: 45e4 });
  assignment2 = requestPayout(assignment2, creator3, "request-dummy");
  import_strict5.default.equal(payoutStatus(readFinance(assignment2)), "requested");
  import_strict5.default.equal(totalPaid(readFinance(assignment2)), 0);
  assignment2 = processPayout(assignment2, hq3);
  import_strict5.default.equal(payoutStatus(readFinance(assignment2)), "processing");
  import_strict5.default.equal(totalPaid(readFinance(assignment2)), 0);
  assignment2 = recordPayout(assignment2, hq3, { id: "payment-dummy", amount: 1e5, paidAt: "2026-10-12", evidence: "Dummy proof A" });
  import_strict5.default.equal(payoutStatus(readFinance(assignment2)), "partial");
  import_strict5.default.equal(totalPaid(readFinance(assignment2)), 1e5);
  assignment2 = recordPayout(assignment2, hq3, { id: "payment-dummy-2", amount: 2e5, paidAt: "2026-10-13", evidence: "Dummy proof B" });
  import_strict5.default.equal(payoutStatus(readFinance(assignment2)), "paid");
  import_strict5.default.equal(readFinance(assignment2).productBenefitAmount, 45e4);
});
(0, import_node_test5.default)("Payout validates owner, HQ permissions, proof, date, exact retry and remaining fee", () => {
  const configured = configureFinance(withInsight(fixture2()), hq3, { feeAmount: 3e5, marketingAmount: 0, productBenefitAmount: 0 });
  import_strict5.default.throws(() => requestPayout(configured, { ...creator3, id: "creator-2" }, "request"));
  import_strict5.default.throws(() => configureFinance(configured, creator3, { feeAmount: 1, marketingAmount: 0, productBenefitAmount: 0 }));
  const assignment2 = requestPayout(configured, creator3, "request-dummy");
  const payment = { id: "payment", amount: 1e5, paidAt: "2026-10-12", evidence: "Dummy proof" };
  for (const invalid of [{ ...payment, amount: Infinity }, { ...payment, amount: -1 }, { ...payment, amount: 300001 }, { ...payment, evidence: " " }, { ...payment, paidAt: "2026-02-31" }])
    import_strict5.default.throws(() => recordPayout(assignment2, hq3, invalid));
  import_strict5.default.throws(() => recordPayout(assignment2, creator3, payment));
  const paid = recordPayout(assignment2, hq3, payment);
  import_strict5.default.equal(readFinance(recordPayout(paid, hq3, payment)).payments.length, 1);
  import_strict5.default.throws(() => recordPayout(paid, hq3, { ...payment, amount: 1 }));
  import_strict5.default.throws(() => configureFinance(paid, hq3, { feeAmount: 1, marketingAmount: 0, productBenefitAmount: 0 }));
  import_strict5.default.equal(readFinance(assignment2).payments.length, 0);
});
(0, import_node_test5.default)("Engagement uses views percentage points and does not invent values for missing metrics", () => {
  import_strict5.default.equal(engagementRate(metrics), 10);
  import_strict5.default.equal(engagementRate({ ...metrics, views: 0 }), null);
  import_strict5.default.equal(engagementRate({ ...metrics, views: null }), null);
  import_strict5.default.equal(engagementRate({ ...metrics, shares: null }), null);
  import_strict5.default.equal(engagementRate({ ...metrics, likes: NaN }), null);
});
(0, import_node_test5.default)("Insight stores independent immutable snapshots, validates own post and rejects rewritten IDs", () => {
  const assignment2 = fixture2(), input = { id: "insight-dummy", deliverableId: "post-dummy", capturedAt: "2026-10-17", metrics: { ...metrics } };
  const next = recordInsight(assignment2, creator3, input);
  input.metrics.likes = 999;
  import_strict5.default.equal(readFinance(next).insights[0].metrics.likes, 10);
  import_strict5.default.equal(readFinance(assignment2).insights.length, 0);
  import_strict5.default.throws(() => recordInsight(next, creator3, input));
  import_strict5.default.throws(() => recordInsight(assignment2, { ...creator3, id: "creator-2" }, input));
  import_strict5.default.throws(() => recordInsight(assignment2, creator3, { ...input, capturedAt: "2026-10-09" }));
  import_strict5.default.throws(() => recordInsight({ ...assignment2, execution: void 0 }, creator3, input));
  import_strict5.default.throws(() => recordInsight(assignment2, creator3, { ...input, metrics: { ...metrics, views: Infinity } }));
});
(0, import_node_test5.default)("Insight H+7 is date-stable and requires a snapshot on or after the due date", () => {
  import_strict5.default.equal(financeDate("2026-02-31"), false);
  import_strict5.default.equal(financeDate("nonsense"), false);
  import_strict5.default.deepEqual(insightReminder("2026-10-10", "2026-10-16", [], "post"), { dueAt: "2026-10-17", due: false });
  import_strict5.default.equal(insightReminder("2026-10-10", "2026-10-17", [], "post").due, true);
  import_strict5.default.equal(insightReminder(void 0, "2026-10-17", [], "post").due, false);
  const snapshots = [{ id: "insight", deliverableId: "post", capturedAt: "2026-10-16", metrics }];
  import_strict5.default.equal(insightReminder("2026-10-10", "2026-10-17", snapshots, "post").due, true);
  import_strict5.default.equal(insightReminder("2026-10-10", "2026-10-17", [{ ...snapshots[0], capturedAt: "2026-10-17" }], "post").due, false);
  import_strict5.default.equal(insightReminder("2026-12-28", "2027-01-04", [], "post").dueAt, "2027-01-04");
});
(0, import_node_test5.default)("Repository mutation guard rejects financial bypass and rewritten/deleted/duplicated history", () => {
  const base2 = configureFinance(withInsight(fixture2()), hq3, { feeAmount: 1e5, marketingAmount: 100, productBenefitAmount: 300 });
  const requested = requestPayout(base2, creator3, "request");
  import_strict5.default.doesNotThrow(() => assertFinanceMutation(base2, requested, creator3));
  import_strict5.default.throws(() => assertFinanceMutation(base2, { ...base2, finance: { ...readFinance(base2), feeAmount: 1 } }, creator3));
  import_strict5.default.throws(() => assertFinanceMutation(base2, requested, hq3));
  const paid = recordPayout(requested, hq3, { id: "paid", amount: 1e5, paidAt: "2026-10-12", evidence: "Dummy proof" });
  import_strict5.default.doesNotThrow(() => assertFinanceMutation(requested, paid, hq3));
  import_strict5.default.throws(() => assertFinanceMutation(paid, requested, hq3));
  import_strict5.default.throws(() => assertFinanceMutation(requested, paid, creator3));
  import_strict5.default.throws(() => assertFinanceMutation(paid, { ...paid, finance: { ...readFinance(paid), payments: [...readFinance(paid).payments, readFinance(paid).payments[0]] } }, hq3));
  const insight = recordInsight(base2, creator3, { id: "snap", deliverableId: "post-dummy", capturedAt: "2026-10-17", metrics });
  import_strict5.default.doesNotThrow(() => assertFinanceMutation(base2, insight, creator3));
  import_strict5.default.throws(() => assertFinanceMutation(insight, base2, hq3));
});
(0, import_node_test5.default)("Repository persists HQ amounts, Creator request and partial payout while keeping projection private", () => {
  let data;
  const repo = createCampaignRepository({ get() {
    return structuredClone(data);
  }, set(_key, next) {
    data = structuredClone(next);
  } });
  const campaign3 = repo.getCampaigns(hq3).find((row) => row.id === "campaign-demo-1"), assignment2 = campaign3.assignments[0];
  const readHQ = () => repo.get(campaign3.id, hq3).assignments.find((item) => item.id === assignment2.id);
  const rev = () => readExecution(readHQ()).revision, url = "https://example.test/x";
  for (const id of ["output-1", "output-2"]) {
    repo.updateAssignment(creator3, campaign3.id, assignment2.id, (current) => submitDraft(current, creator3, id, { url, note: "Draft dummy" }, readExecution(current).revision, "2026-10-08T03:00:00.000Z"));
    repo.updateAssignment(hq3, campaign3.id, assignment2.id, (current) => reviewDraft(current, hq3, id, { decision: "approved", note: "", draftVersion: 1, approvals: ["client", "owner"] }, readExecution(current).revision, "2026-10-09T03:00:00.000Z"));
  }
  repo.updateAssignment(creator3, campaign3.id, assignment2.id, (current) => recordPosting(current, creator3, "output-1", { url, postedAt: "2026-10-10" }, readExecution(current).revision));
  repo.updateAssignment(creator3, campaign3.id, assignment2.id, (current) => recordInsight(current, creator3, { id: "insight-integration", deliverableId: "output-1", capturedAt: "2026-10-17", metrics }));
  import_strict5.default.ok(rev() > 0);
  repo.updateAssignment(hq3, campaign3.id, assignment2.id, (current) => configureFinance(current, hq3, { feeAmount: 3e5, marketingAmount: 9e4, productBenefitAmount: 45e4 }));
  import_strict5.default.equal(readFinance(readHQ()).feeAmount, 3e5);
  import_strict5.default.equal(readFinance(readHQ()).marketingAmount, 9e4);
  const projected = repo.get(campaign3.id, creator3);
  import_strict5.default.equal(projected.assignments.length, 1);
  import_strict5.default.equal(Object.hasOwn(readFinance(projected.assignments[0]), "marketingAmount"), false);
  repo.updateAssignment(creator3, campaign3.id, assignment2.id, (current) => requestPayout(current, creator3, "request-integration"));
  import_strict5.default.equal(totalPaid(readFinance(readHQ())), 0);
  import_strict5.default.equal(payoutStatus(readFinance(readHQ())), "requested");
  repo.updateAssignment(hq3, campaign3.id, assignment2.id, (current) => processPayout(current, hq3));
  import_strict5.default.equal(totalPaid(readFinance(readHQ())), 0);
  const payment = { id: "payment-integration", amount: 1e5, paidAt: "2026-10-12", evidence: "Dummy reference" };
  repo.updateAssignment(hq3, campaign3.id, assignment2.id, (current) => recordPayout(current, hq3, payment));
  import_strict5.default.equal(totalPaid(readFinance(readHQ())), 1e5);
  import_strict5.default.equal(payoutStatus(readFinance(readHQ())), "partial");
  import_strict5.default.equal(readFinance(readHQ()).marketingAmount, 9e4);
  import_strict5.default.equal(readFinance(readHQ()).productBenefitAmount, 45e4);
  import_strict5.default.equal(Object.hasOwn(readFinance(repo.get(campaign3.id, creator3).assignments[0]), "marketingAmount"), false);
  import_strict5.default.throws(() => repo.updateAssignment(hq3, campaign3.id, assignment2.id, (current) => ({ ...current, finance: { ...readFinance(current), payments: [] } })));
  import_strict5.default.throws(() => repo.updateAssignment(creator3, campaign3.id, assignment2.id, (current) => ({ ...current, finance: { ...readFinance(current), feeAmount: 999 } })));
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/foundation.test.ts
var import_node_test6 = __toESM(require("node:test"));
var import_strict6 = __toESM(require("node:assert/strict"));
var hq4 = { id: "hq-1", product: "hq" };
var creator4 = { id: "creator-1", product: "creator" };
function fixture3() {
  let saved, fail = false;
  const storage = { get: () => structuredClone(saved), set: (_key, value) => {
    if (!fail) saved = structuredClone(value);
  } };
  return { repo: createCampaignRepository(storage), storage, fail: () => {
    fail = true;
  } };
}
(0, import_node_test6.default)("Campaign HQ ownership and Creator assignment projection isolate both actors", () => {
  const { repo } = fixture3();
  import_strict6.default.equal(repo.getCampaigns(hq4).length, 2);
  import_strict6.default.equal(repo.getCampaigns({ id: "hq-2", product: "hq" }).length, 1);
  const campaigns = repo.getCampaigns(creator4);
  import_strict6.default.equal(campaigns.length, 3);
  import_strict6.default.ok(campaigns.every((row) => row.assignments.length >= 1 && row.assignments.every((item) => item.creatorId === creator4.id)));
  import_strict6.default.ok(campaigns.filter((row) => row.id.startsWith("campaign-demo")).every((row) => row.assignments.length === 1));
  import_strict6.default.throws(() => repo.get("campaign-demo-1", { id: "hq-2", product: "hq" }));
  import_strict6.default.throws(() => repo.mutate(creator4, "campaign-demo-1", (row) => row));
  import_strict6.default.throws(() => repo.updateAssignment(creator4, "campaign-demo-1", "assignment-1-2", (row) => row));
});
(0, import_node_test6.default)("Persistence reload, stale campaign revisions, identity changes and rejected storage writes", () => {
  const { repo, storage, fail } = fixture3();
  repo.mutate(hq4, "campaign-demo-1", (row) => ({ ...row, title: "Campaign revised" }), 0);
  import_strict6.default.equal(createCampaignRepository(storage).get("campaign-demo-1", hq4).title, "Campaign revised");
  import_strict6.default.throws(() => repo.mutate(hq4, "campaign-demo-1", (row) => ({ ...row, title: "Stale overwrite" }), 0));
  import_strict6.default.throws(() => repo.mutate(hq4, "campaign-demo-1", (row) => ({ ...row, ownerId: "hq-2" }), 1));
  fail();
  import_strict6.default.throws(() => repo.mutate(hq4, "campaign-demo-1", (row) => ({ ...row, title: "Not stored" }), 1));
  import_strict6.default.equal(repo.get("campaign-demo-1", hq4).title, "Campaign revised");
});
(0, import_node_test6.default)("Campaign validation preserves unknown followers and rejects invalid references/date/quantity", () => {
  const campaign3 = campaignSeed()[0];
  validateCampaign(campaign3);
  import_strict6.default.equal(campaign3.assignments[1].socialProfiles[0].followers, null);
  import_strict6.default.equal(validDate("2026-02-31"), false);
  import_strict6.default.equal(validDate("2026-99-01"), false);
  const bad = structuredClone(campaign3);
  bad.assignments[0].batchId = "foreign";
  import_strict6.default.throws(() => validateCampaign(bad));
  const count3 = structuredClone(campaign3);
  count3.assignments[0].socialProfiles[0].followers = -1;
  import_strict6.default.throws(() => validateCampaign(count3));
});
(0, import_node_test6.default)("Malformed saved campaign state produces actionable error and is never replaced with seed", () => {
  let writes = 0;
  const repo = createCampaignRepository({ get: () => ({ invalid: true }), set: () => {
    writes++;
  } });
  import_strict6.default.throws(() => repo.getCampaigns(hq4), /Data campaign dummy tidak valid/);
  import_strict6.default.equal(writes, 0);
});
(0, import_node_test6.default)("New campaign or assignment cannot smuggle progress or paid ledger into master writes", () => {
  const { repo } = fixture3(), campaign3 = campaignSeed().find((row) => row.id === "campaign-demo-1");
  const assignment2 = configureFinance(campaign3.assignments[0], hq4, { feeAmount: 500, marketingAmount: 0, productBenefitAmount: 0 });
  import_strict6.default.throws(() => repo.create(hq4, { ...campaign3, id: "new-campaign", assignments: [assignment2] }), /Assignment baru/);
  import_strict6.default.throws(() => repo.mutate(hq4, campaign3.id, (row) => ({ ...row, assignments: [...row.assignments, { ...assignment2, id: "smuggled" }] }), 0), /Assignment baru/);
  import_strict6.default.equal(repo.get(campaign3.id, hq4).assignments.length, 2);
});
(0, import_node_test6.default)("Assignment outputs become immutable once operations start; new output remains additive", () => {
  const { repo } = fixture3();
  repo.updateAssignment(hq4, "campaign-demo-1", "assignment-1-1", (row) => configureFinance(row, hq4, { feeAmount: 500, marketingAmount: 0, productBenefitAmount: 0 }), 0);
  import_strict6.default.throws(() => repo.updateAssignment(hq4, "campaign-demo-1", "assignment-1-1", (row) => ({ ...row, deliverables: row.deliverables.slice(1) }), 1), /Output/);
  import_strict6.default.throws(() => repo.updateAssignment(hq4, "campaign-demo-1", "assignment-1-1", (row) => ({ ...row, deliverables: row.deliverables.map((item) => ({ ...item, postingRequired: false })) }), 1), /Output/);
  repo.updateAssignment(hq4, "campaign-demo-1", "assignment-1-1", (row) => ({ ...row, deliverables: [...row.deliverables, { id: "extra", title: "Asset tambahan", platform: "Brand", postingRequired: false, deadline: "2026-10-28" }] }), 1);
  import_strict6.default.equal(repo.get("campaign-demo-1", hq4).assignments[0].deliverables.length, 3);
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/ics.test.ts
var import_node_test7 = require("node:test");
var import_strict7 = __toESM(require("node:assert/strict"));

// 1.Frontend/HOTS/src/features/cineva-campaigns/ics.ts
var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
var validDate2 = (value) => DATE_RE.test(value) && Number.isFinite(Date.parse(value + "T00:00:00Z")) && (/* @__PURE__ */ new Date(value + "T00:00:00Z")).toISOString().slice(0, 10) === value;
var compactDate = (value) => value.replace(/-/g, "");
var cleanUidPart = (value) => value.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80) || "item";
function escapeIcsText(value) {
  return value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}
function foldIcsLine(line) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out = [];
  let chunk = "";
  let chunkBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    if (chunkBytes + len > limit) {
      out.push(chunk);
      chunk = " " + ch;
      chunkBytes = 1 + len;
      limit = 75;
    } else {
      chunk += ch;
      chunkBytes += len;
    }
  }
  if (chunk) out.push(chunk);
  return out.join("\r\n");
}
function defaultStamp() {
  return (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}
function buildIcsCalendar(events, options = {}) {
  const prodId = options.prodId ?? "-//Cineva//KOL Calendar//ID";
  const name = options.name ?? "Cineva KOL Schedule";
  const timezone = options.timezone ?? "Asia/Jakarta";
  const stamp = options.dtStamp ?? defaultStamp();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${escapeIcsText(prodId)}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(name)}`,
    `X-WR-TIMEZONE:${escapeIcsText(timezone)}`
  ];
  const seenUids = /* @__PURE__ */ new Set();
  for (const event of events) {
    if (!event.uid.trim() || !event.summary.trim()) throw new Error("Event kalender wajib memiliki uid dan judul.");
    if (!validDate2(event.startDate)) throw new Error(`Tanggal mulai event tidak valid: ${event.startDate}`);
    const endInclusive = event.endDate ?? event.startDate;
    if (!validDate2(endInclusive) || endInclusive < event.startDate) throw new Error(`Tanggal selesai event tidak valid: ${endInclusive}`);
    if (seenUids.has(event.uid)) continue;
    seenUids.add(event.uid);
    const endExclusive = addDays2(endInclusive, 1);
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${event.uid}`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${compactDate(event.startDate)}`);
    lines.push(`DTEND;VALUE=DATE:${compactDate(endExclusive)}`);
    lines.push(`SUMMARY:${escapeIcsText(event.summary)}`);
    if (event.description?.trim()) lines.push(`DESCRIPTION:${escapeIcsText(event.description.trim())}`);
    if (event.categories?.length) lines.push(`CATEGORIES:${event.categories.map(escapeIcsText).join(",")}`);
    if (event.alarmBeforeDays && Number.isSafeInteger(event.alarmBeforeDays) && event.alarmBeforeDays > 0) {
      lines.push("BEGIN:VALARM");
      lines.push("ACTION:DISPLAY");
      lines.push(`DESCRIPTION:${escapeIcsText(`Pengingat: ${event.summary}`)}`);
      lines.push(`TRIGGER:-P${event.alarmBeforeDays}D`);
      lines.push("END:VALARM");
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldIcsLine).join("\r\n") + "\r\n";
}
function safeStageCalendar(plan2) {
  if (!plan2) return [];
  try {
    return stagePlanCalendar(plan2);
  } catch {
    return [];
  }
}
function effectiveStageEnd(stage, plan2) {
  const reopens = (plan2?.reopens ?? []).filter((item) => item.stageKey === stage.key).map((item) => item.until);
  return reopens.reduce((latest, day) => day > latest ? day : latest, stage.end);
}
function buildKolCalendarEvents(assignments) {
  const events = [];
  for (const assignment2 of assignments) {
    const stages = safeStageCalendar(assignment2.stagePlan);
    const draftStage = stages.find((stage) => ["drafting", "konten", "talent_sampai_beres"].includes(stage.key));
    const postingStage = stages.find((stage) => stage.key === "posting");
    const brandPrefix = assignment2.brand ? `[${assignment2.brand}] ` : "";
    for (const item of assignment2.deliverables) {
      if (item.outputOwner === "brand") continue;
      if (!validDate2(item.deadline)) continue;
      const startDate = draftStage && draftStage.start <= item.deadline ? draftStage.start : item.deadline;
      const endDate = item.deadline;
      const detailLines = [
        `Campaign: ${assignment2.campaignTitle}`,
        assignment2.brand ? `Brand: ${assignment2.brand}` : "",
        `Tugas: ${item.title}`,
        `Platform: ${item.platform}`,
        `Tenggat: ${item.deadline}`,
        item.postingRequired ? "Wajib posting setelah draft disetujui QC." : "Output tanpa kewajiban posting.",
        item.status ? `Status saat ekspor: ${item.status}` : ""
      ].filter(Boolean);
      events.push({
        uid: `cineva-kol-${cleanUidPart(assignment2.campaignId)}-${cleanUidPart(assignment2.id)}-${cleanUidPart(item.id)}@cineva.local`,
        summary: `${brandPrefix}${item.title} (${item.platform})`,
        description: detailLines.join("\n"),
        startDate,
        endDate: endDate >= startDate ? endDate : startDate,
        alarmBeforeDays: 1,
        categories: ["Cineva", "KOL Task", item.platform]
      });
      if (item.postingRequired && postingStage) {
        const postEnd = effectiveStageEnd(postingStage, assignment2.stagePlan);
        events.push({
          uid: `cineva-kol-post-${cleanUidPart(assignment2.campaignId)}-${cleanUidPart(assignment2.id)}-${cleanUidPart(item.id)}@cineva.local`,
          summary: `${brandPrefix}Posting: ${item.title} (${item.platform})`,
          description: `Jendela posting untuk ${item.title} pada campaign ${assignment2.campaignTitle} (${postingStage.start} s/d ${postEnd}).`,
          startDate: postingStage.start,
          endDate: postEnd,
          alarmBeforeDays: 1,
          categories: ["Cineva", "KOL Posting", item.platform]
        });
      }
    }
  }
  return events;
}
function buildAdminApprovalEvents(campaigns, options = {}) {
  const mode = options.mode ?? "aggregated";
  const events = [];
  for (const campaign3 of campaigns) {
    const stages = safeStageCalendar(campaign3.stagePlan);
    const brandPrefix = campaign3.brand ? `[${campaign3.brand}] ` : "";
    const creatorTasks = campaign3.assignments.flatMap(
      (assignment2) => assignment2.deliverables.filter((item) => item.outputOwner !== "brand" && validDate2(item.deadline)).map((item) => ({ assignmentId: assignment2.id, creatorName: assignment2.creatorName, item }))
    );
    if (mode === "aggregated") {
      if (stages.length > 0) {
        for (const stage of stages) {
          const endDate = effectiveStageEnd(stage, campaign3.stagePlan);
          const pendingCount = creatorTasks.filter((entry) => entry.item.status !== "approved").length;
          const summarySuffix = creatorTasks.length > 0 ? ` (${pendingCount}/${creatorTasks.length} task aktif)` : "";
          const lines = [
            `Campaign: ${campaign3.campaignTitle}`,
            campaign3.brand ? `Brand: ${campaign3.brand}` : "",
            `Tahap: ${stage.label} (${stage.start} s/d ${endDate})`,
            creatorTasks.length > 0 ? `Total deliverable KOL: ${creatorTasks.length}, belum disetujui: ${pendingCount}` : "",
            ...creatorTasks.slice(0, 15).map((entry) => `- ${entry.creatorName}: ${entry.item.title} (tenggat ${entry.item.deadline}${entry.item.status ? `, ${entry.item.status}` : ""})`),
            creatorTasks.length > 15 ? `\u2026 dan ${creatorTasks.length - 15} task lainnya.` : ""
          ].filter(Boolean);
          events.push({
            uid: `cineva-admin-stage-${cleanUidPart(campaign3.campaignId)}-${cleanUidPart(stage.key)}@cineva.local`,
            summary: `[Cek/Approve] ${brandPrefix}${campaign3.campaignTitle} \u2014 ${stage.label}${summarySuffix}`,
            description: lines.join("\n"),
            startDate: stage.start,
            endDate,
            alarmBeforeDays: 1,
            categories: ["Cineva", "Admin Approval", stage.label]
          });
        }
      } else if (creatorTasks.length > 0) {
        const deadlines = creatorTasks.map((entry) => entry.item.deadline).sort();
        const startDate = deadlines[0];
        const endDate = deadlines[deadlines.length - 1];
        const pendingCount = creatorTasks.filter((entry) => entry.item.status !== "approved").length;
        const lines = [
          `Campaign: ${campaign3.campaignTitle}`,
          campaign3.brand ? `Brand: ${campaign3.brand}` : "",
          `Rentang tenggat task: ${startDate} s/d ${endDate}`,
          `Total deliverable KOL: ${creatorTasks.length}, belum disetujui: ${pendingCount}`,
          ...creatorTasks.slice(0, 20).map((entry) => `- ${entry.creatorName}: ${entry.item.title} (${entry.item.platform}, tenggat ${entry.item.deadline}${entry.item.status ? `, ${entry.item.status}` : ""})`),
          creatorTasks.length > 20 ? `\u2026 dan ${creatorTasks.length - 20} task lainnya.` : ""
        ].filter(Boolean);
        events.push({
          uid: `cineva-admin-review-${cleanUidPart(campaign3.campaignId)}@cineva.local`,
          summary: `[Cek/Approve] ${brandPrefix}${campaign3.campaignTitle} (${pendingCount}/${creatorTasks.length} task)`,
          description: lines.join("\n"),
          startDate,
          endDate,
          alarmBeforeDays: 1,
          categories: ["Cineva", "Admin Approval"]
        });
      }
    } else {
      const draftStage = stages.find((stage) => ["drafting", "konten", "talent_sampai_beres"].includes(stage.key));
      for (const entry of creatorTasks) {
        const startDate = draftStage && draftStage.start <= entry.item.deadline ? draftStage.start : entry.item.deadline;
        events.push({
          uid: `cineva-admin-task-${cleanUidPart(campaign3.campaignId)}-${cleanUidPart(entry.assignmentId)}-${cleanUidPart(entry.item.id)}@cineva.local`,
          summary: `[Approve] ${entry.creatorName} \u2014 ${entry.item.title} (${entry.item.platform})`,
          description: [
            `Campaign: ${campaign3.campaignTitle}`,
            campaign3.brand ? `Brand: ${campaign3.brand}` : "",
            `KOL: ${entry.creatorName}`,
            `Deliverable: ${entry.item.title} (${entry.item.platform})`,
            `Tenggat: ${entry.item.deadline}`,
            entry.item.status ? `Status: ${entry.item.status}` : ""
          ].filter(Boolean).join("\n"),
          startDate,
          endDate: entry.item.deadline,
          alarmBeforeDays: 1,
          categories: ["Cineva", "Admin Approval", entry.item.platform]
        });
      }
    }
  }
  return events;
}

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/ics.test.ts
(0, import_node_test7.describe)("Cineva ICS calendar generator (RFC 5545)", () => {
  (0, import_node_test7.it)("generates valid CRLF VCALENDAR with exclusive DTEND for multi-day events and VALARM", () => {
    const ics = buildIcsCalendar(
      [{
        uid: "cineva-test-1@cineva.local",
        summary: "Drafting; Reels, Brand\\X",
        description: "Baris 1\nBaris 2",
        startDate: "2026-12-01",
        endDate: "2026-12-05",
        alarmBeforeDays: 1,
        categories: ["Cineva", "KOL Task"]
      }],
      { name: "Jadwal Cineva", dtStamp: "20261201T000000Z" }
    );
    import_strict7.default.ok(ics.includes("\r\n"), "uses CRLF line endings");
    import_strict7.default.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
    import_strict7.default.ok(ics.endsWith("END:VCALENDAR\r\n"));
    import_strict7.default.ok(ics.includes("X-WR-TIMEZONE:Asia/Jakarta\r\n"));
    import_strict7.default.ok(ics.includes("DTSTART;VALUE=DATE:20261201\r\n"));
    import_strict7.default.ok(ics.includes("DTEND;VALUE=DATE:20261206\r\n"), "DTEND is exclusive (+1 day)");
    import_strict7.default.ok(ics.includes("SUMMARY:Drafting\\; Reels\\, Brand\\\\X\r\n"));
    import_strict7.default.ok(ics.includes("DESCRIPTION:Baris 1\\nBaris 2\r\n"));
    import_strict7.default.ok(ics.includes("TRIGGER:-P1D\r\n"));
  });
  (0, import_node_test7.it)("folds lines longer than 75 octets and escapes special characters", () => {
    import_strict7.default.equal(escapeIcsText("A,B;C\\D\nE"), "A\\,B\\;C\\\\D\\nE");
    const long = "SUMMARY:" + "A".repeat(120);
    const folded = foldIcsLine(long);
    const parts = folded.split("\r\n");
    import_strict7.default.ok(parts.length >= 2);
    import_strict7.default.ok(parts[0].length <= 75);
    import_strict7.default.ok(parts[1].startsWith(" "));
  });
  (0, import_node_test7.it)("builds multi-task KOL events across campaigns and excludes brand-owned outputs", () => {
    const events = buildKolCalendarEvents([
      {
        id: "pickup-1",
        campaignId: "job-1",
        campaignTitle: "Visit Cimol Bandung",
        brand: "Cimol",
        creatorName: "KOL Satu",
        stagePlan: { templateId: "kol-produk-ic100", startDate: "2026-12-01", holidays: [], extensions: [] },
        deliverables: [
          { id: "d1", title: "Reels Visit", platform: "TikTok", deadline: "2026-12-12", postingRequired: true, outputOwner: "creator", status: "not_submitted" },
          { id: "d2", title: "Checkout produk", platform: "TikTok", deadline: "2026-12-12", postingRequired: false, outputOwner: "brand" }
        ]
      },
      {
        id: "pickup-2",
        campaignId: "job-2",
        campaignTitle: "Campaign Kopi",
        brand: "Kopi",
        creatorName: "KOL Satu",
        deliverables: [
          { id: "d3", title: "Story IG", platform: "Instagram", deadline: "2026-12-15", postingRequired: true, outputOwner: "creator", status: "submitted" }
        ]
      }
    ]);
    import_strict7.default.equal(events.length, 3, "2 creator deliverables + 1 posting window from stagePlan; brand output excluded");
    import_strict7.default.ok(events.every((e) => !e.summary.includes("Checkout produk")));
    const reels = events.find((e) => e.uid.includes("pickup-1-d1") && !e.uid.includes("post"));
    import_strict7.default.ok(reels);
    import_strict7.default.equal(reels.startDate, "2026-12-05", "starts at Drafting stage start");
    import_strict7.default.equal(reels.endDate, "2026-12-12", "ends at deliverable deadline");
    const postWindow = events.find((e) => e.uid.includes("kol-post"));
    import_strict7.default.ok(postWindow);
    import_strict7.default.equal(postWindow.startDate, "2026-12-15");
    import_strict7.default.equal(postWindow.endDate, "2026-12-16");
  });
  (0, import_node_test7.it)("builds Admin approval events in aggregated mode (multi-day + multi-task) and per_task mode", () => {
    const input = [{
      campaignId: "job-1",
      campaignTitle: "Visit Cimol Bandung",
      brand: "Cimol",
      stagePlan: {
        templateId: "reguler-bulanan",
        startDate: "2026-12-01",
        holidays: [],
        extensions: [{ stageKey: "konten", days: 2, reason: "Sakit", proof: { kind: "text", text: "Surat dokter" } }]
      },
      assignments: [
        { id: "a1", creatorName: "KOL Satu", deliverables: [{ id: "d1", title: "Reels 1", platform: "TikTok", deadline: "2026-12-18", outputOwner: "creator", status: "submitted" }] },
        { id: "a2", creatorName: "KOL Dua", deliverables: [{ id: "d2", title: "Reels 2", platform: "Instagram", deadline: "2026-12-20", outputOwner: "creator", status: "approved" }] }
      ]
    }];
    const aggregated = buildAdminApprovalEvents(input, { mode: "aggregated" });
    import_strict7.default.equal(aggregated.length, 4, "one aggregated event per stage in reguler-bulanan");
    const konten = aggregated.find((e) => e.uid.includes("-konten@"));
    import_strict7.default.ok(konten);
    import_strict7.default.equal(konten.startDate, "2026-12-15");
    import_strict7.default.equal(konten.endDate, "2026-12-20", "includes 2-day extension");
    import_strict7.default.ok(konten.summary.includes("1/2 task aktif"));
    import_strict7.default.ok(konten.description?.includes("KOL Satu"));
    import_strict7.default.ok(konten.description?.includes("KOL Dua"));
    const perTask = buildAdminApprovalEvents(input, { mode: "per_task" });
    import_strict7.default.equal(perTask.length, 2, "one event per creator deliverable");
    import_strict7.default.ok(perTask[0].summary.includes("KOL Satu"));
    import_strict7.default.ok(perTask[1].summary.includes("KOL Dua"));
  });
  (0, import_node_test7.it)("handles Admin aggregated mode without stagePlan by spanning min..max task deadlines", () => {
    const events = buildAdminApprovalEvents([{
      campaignId: "job-9",
      campaignTitle: "Flash Promo",
      assignments: [
        { id: "a1", creatorName: "KOL A", deliverables: [{ id: "d1", title: "Video A", platform: "TikTok", deadline: "2026-12-10", outputOwner: "creator", status: "submitted" }] },
        { id: "a2", creatorName: "KOL B", deliverables: [{ id: "d2", title: "Video B", platform: "TikTok", deadline: "2026-12-14", outputOwner: "creator", status: "not_submitted" }] }
      ]
    }]);
    import_strict7.default.equal(events.length, 1);
    import_strict7.default.equal(events[0].startDate, "2026-12-10");
    import_strict7.default.equal(events[0].endDate, "2026-12-14");
    import_strict7.default.ok(events[0].summary.includes("2/2 task"));
  });
  (0, import_node_test7.it)("rejects invalid dates and deduplicates identical UIDs", () => {
    import_strict7.default.throws(() => buildIcsCalendar([{ uid: "u1", summary: "Bad", startDate: "2026-02-30" }]));
    import_strict7.default.throws(() => buildIcsCalendar([{ uid: "u1", summary: "Bad", startDate: "2026-12-10", endDate: "2026-12-09" }]));
    const ics = buildIcsCalendar([
      { uid: "dup@cineva.local", summary: "First", startDate: "2026-12-10" },
      { uid: "dup@cineva.local", summary: "Second", startDate: "2026-12-11" }
    ], { dtStamp: "20261201T000000Z" });
    import_strict7.default.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 1);
  });
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/latePenalty.test.ts
var import_node_test8 = require("node:test");
var import_strict8 = __toESM(require("node:assert/strict"));

// 1.Frontend/HOTS/src/features/cineva-campaigns/latePenalty.ts
var MIN_LATE_PENALTY_PERCENT = 2;
var MAX_LATE_PENALTY_PERCENT = 10;
function assertLatePenaltyInput(input) {
  if (!Number.isSafeInteger(input.agreedFee) || input.agreedFee < 0) {
    throw new Error("Fee yang disepakati harus rupiah bulat non-negatif.");
  }
  if (!Number.isSafeInteger(input.penaltyPercent) || input.penaltyPercent < MIN_LATE_PENALTY_PERCENT || input.penaltyPercent > MAX_LATE_PENALTY_PERCENT) {
    throw new Error(`Persentase sanksi telat harus bilangan bulat antara ${MIN_LATE_PENALTY_PERCENT}% sampai ${MAX_LATE_PENALTY_PERCENT}%.`);
  }
  const replacement = input.productReplacementCost ?? 0;
  if (!Number.isSafeInteger(replacement) || replacement < 0) {
    throw new Error("Biaya penggantian produk harus rupiah bulat non-negatif.");
  }
  if (!input.brandSentProduct && replacement > 0) {
    throw new Error("Biaya penggantian produk hanya berlaku bila brand mengirim barang.");
  }
  return input;
}
function calculateLatePenalty(input) {
  assertLatePenaltyInput(input);
  const feePenaltyAmount = Math.round(input.agreedFee * input.penaltyPercent / 100);
  const productReplacementAmount = input.brandSentProduct ? input.productReplacementCost ?? 0 : 0;
  const totalDeduction = feePenaltyAmount + productReplacementAmount;
  const netPayableFee = Math.max(0, input.agreedFee - totalDeduction);
  const remainingDebt = Math.max(0, totalDeduction - input.agreedFee);
  return {
    agreedFee: input.agreedFee,
    penaltyPercent: input.penaltyPercent,
    feePenaltyAmount,
    productReplacementAmount,
    totalDeduction,
    netPayableFee,
    remainingDebt
  };
}

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/latePenalty.test.ts
(0, import_node_test8.describe)("Cineva late-submission penalty (2-10% of agreed fee + product replacement)", () => {
  (0, import_node_test8.it)("computes 2% and 10% boundary deductions accurately", () => {
    const low = calculateLatePenalty({ agreedFee: 35e4, penaltyPercent: MIN_LATE_PENALTY_PERCENT });
    import_strict8.default.equal(low.feePenaltyAmount, 7e3);
    import_strict8.default.equal(low.productReplacementAmount, 0);
    import_strict8.default.equal(low.totalDeduction, 7e3);
    import_strict8.default.equal(low.netPayableFee, 343e3);
    import_strict8.default.equal(low.remainingDebt, 0);
    const high = calculateLatePenalty({ agreedFee: 35e4, penaltyPercent: MAX_LATE_PENALTY_PERCENT });
    import_strict8.default.equal(high.feePenaltyAmount, 35e3);
    import_strict8.default.equal(high.netPayableFee, 315e3);
  });
  (0, import_node_test8.it)("adds product replacement cost when brandSentProduct is true and tracks remainingDebt if deduction exceeds fee", () => {
    const withProduct = calculateLatePenalty({
      agreedFee: 35e4,
      penaltyPercent: 5,
      brandSentProduct: true,
      productReplacementCost: 11e4
    });
    import_strict8.default.equal(withProduct.feePenaltyAmount, 17500);
    import_strict8.default.equal(withProduct.productReplacementAmount, 11e4);
    import_strict8.default.equal(withProduct.totalDeduction, 127500);
    import_strict8.default.equal(withProduct.netPayableFee, 222500);
    import_strict8.default.equal(withProduct.remainingDebt, 0);
    const exceedsFee = calculateLatePenalty({
      agreedFee: 1e5,
      penaltyPercent: 10,
      brandSentProduct: true,
      productReplacementCost: 15e4
    });
    import_strict8.default.equal(exceedsFee.totalDeduction, 16e4);
    import_strict8.default.equal(exceedsFee.netPayableFee, 0);
    import_strict8.default.equal(exceedsFee.remainingDebt, 6e4);
  });
  (0, import_node_test8.it)("rejects out-of-range percentages, non-integers, negative amounts, and product cost without brand shipment", () => {
    import_strict8.default.throws(() => calculateLatePenalty({ agreedFee: 35e4, penaltyPercent: 1 }));
    import_strict8.default.throws(() => calculateLatePenalty({ agreedFee: 35e4, penaltyPercent: 11 }));
    import_strict8.default.throws(() => calculateLatePenalty({ agreedFee: 35e4, penaltyPercent: 2.5 }));
    import_strict8.default.throws(() => calculateLatePenalty({ agreedFee: -1, penaltyPercent: 5 }));
    import_strict8.default.throws(() => calculateLatePenalty({ agreedFee: 35e4, penaltyPercent: 5, brandSentProduct: false, productReplacementCost: 5e4 }));
  });
});

// 3.Knowledge/scripts/cineva_campaigns_2026_10_18/stageGate.test.ts
var import_node_test9 = __toESM(require("node:test"));
var import_strict9 = __toESM(require("node:assert/strict"));
var creator5 = { id: "creator-1", product: "creator" };
var hq5 = { id: "hq-1", product: "hq" };
var base = () => ({ id: "a1", creatorId: creator5.id, creatorName: "Kreator", batchId: "b", socialProfiles: [], deliverables: [
  { id: "post", title: "Reels", platform: "Instagram", deadline: "2026-11-30", postingRequired: true, outputOwner: "creator" }
] });
var drafted = () => submitDraft(base(), creator5, "post", { url: "https://example.test/d", note: "" }, 0, "2026-11-10T03:00:00Z");
var campaign2 = (plan2) => ({ id: "c", ownerId: hq5.id, title: "T", brand: "B", brief: "b", objective: "o", audience: "a", messaging: "m", milestones: [], batches: [{ id: "b", name: "B" }], products: [], assignments: [base()], ...plan2 ? { stagePlan: plan2 } : {} });
var plan = { templateId: "kol-produk-ic100", startDate: "2026-11-01", holidays: [], extensions: [] };
(0, import_node_test9.default)("a draft submit is detected as the draft action", () => {
  import_strict9.default.deepEqual(creatorActionsOf(base(), drafted()), ["draft"]);
  import_strict9.default.deepEqual(creatorActionsOf(base(), base()), []);
});
(0, import_node_test9.default)("creator actions are open inside the stage window and locked after it closes", () => {
  const c = campaign2(plan);
  import_strict9.default.doesNotThrow(() => assertStageWindowGate(base(), drafted(), c, creator5, "2026-11-10"));
  import_strict9.default.doesNotThrow(() => assertStageWindowGate(base(), drafted(), c, creator5, "2026-11-14"), "the last day is still open");
  import_strict9.default.throws(() => assertStageWindowGate(base(), drafted(), c, creator5, "2026-11-15"), /sudah ditutup \(batas 2026-11-14\)/);
  import_strict9.default.throws(() => assertStageWindowGate(base(), drafted(), c, creator5, "2026-11-04"), /baru dibuka 2026-11-05/);
});
(0, import_node_test9.default)("only the PIC reopening (with client approval) lets a creator act after closing", () => {
  const reopen = { stageKey: "drafting", until: "2026-11-16", openedBy: "pic_campaign", clientApproved: true, reason: "Kreator sakit, ada surat dokter" };
  const c = campaign2({ ...plan, reopens: [reopen] });
  import_strict9.default.doesNotThrow(() => assertStageWindowGate(base(), drafted(), c, creator5, "2026-11-16"));
  import_strict9.default.throws(() => assertStageWindowGate(base(), drafted(), c, creator5, "2026-11-17"), /sudah ditutup/);
});
(0, import_node_test9.default)("HQ, campaigns without a plan, and unmapped templates are never locked", () => {
  import_strict9.default.doesNotThrow(() => assertStageWindowGate(base(), drafted(), campaign2(plan), hq5, "2026-12-30"));
  import_strict9.default.doesNotThrow(() => assertStageWindowGate(base(), drafted(), campaign2(void 0), creator5, "2026-12-30"));
  import_strict9.default.doesNotThrow(() => assertStageWindowGate(base(), drafted(), campaign2({ templateId: "non-barang-30", startDate: "2026-11-01", holidays: [], extensions: [] }), creator5, "2026-12-30"));
});
(0, import_node_test9.default)("repository enforces the window on a real creator submit", () => {
  let data;
  const repo = createCampaignRepository({ get() {
    return structuredClone(data);
  }, set(_key, next) {
    data = structuredClone(next);
  } });
  const id = "campaign-demo-1", today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const rows2 = repo.get(id, hq5).assignments;
  const own = rows2.find((item) => item.creatorId === creator5.id) ?? rows2[0];
  const as = { id: own.creatorId, product: "creator" };
  const draft = (row) => submitDraft(row, as, row.deliverables[0].id, { url: "https://example.test/d", note: "" }, row.execution?.revision ?? 0);
  const setPlan = (startDate) => repo.mutate(hq5, id, (row) => ({ ...row, stagePlan: { templateId: "kol-produk-ic100", startDate, holidays: [], extensions: [] } }), repo.get(id, hq5).revision ?? 0);
  setPlan(addDays2(today, -60));
  import_strict9.default.throws(() => repo.updateAssignment(as, id, own.id, draft), /sudah ditutup/);
  setPlan(addDays2(today, -6));
  import_strict9.default.doesNotThrow(() => repo.updateAssignment(as, id, own.id, draft));
});
/*! Bundled license information:

react/cjs/react.production.min.js:
  (**
   * @license React
   * react.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.min.js:
  (**
   * @license React
   * react-jsx-runtime.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.development.js:
  (**
   * @license React
   * react-jsx-runtime.development.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
