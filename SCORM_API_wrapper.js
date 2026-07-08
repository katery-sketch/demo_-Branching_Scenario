/*  SCORM 1.2 API Wrapper — lightweight, zero-dependency  */
var SCORM = (function () {
  var _api = null;
  var _connected = false;

  /* ── Find the SCORM API object ── */
  function _findAPI(win) {
    var attempts = 0;
    while (!win.API && win.parent && win.parent !== win && attempts < 10) {
      win = win.parent;
      attempts++;
    }
    if (win.API) return win.API;
    if (win.opener) {
      attempts = 0;
      win = win.opener;
      while (!win.API && win.parent && win.parent !== win && attempts < 10) {
        win = win.parent;
        attempts++;
      }
      if (win.API) return win.API;
    }
    return null;
  }

  function _getAPI() {
    if (_api) return _api;
    _api = _findAPI(window);
    return _api;
  }

  /* ── Public interface ── */
  return {
    init: function () {
      var api = _getAPI();
      if (api) {
        var result = api.LMSInitialize("");
        _connected = (result === "true" || result === true);
      }
      return _connected;
    },

    finish: function () {
      var api = _getAPI();
      if (api && _connected) {
        api.LMSCommit("");
        api.LMSFinish("");
        _connected = false;
      }
    },

    get: function (key) {
      var api = _getAPI();
      if (api && _connected) return api.LMSGetValue(key);
      return "";
    },

    set: function (key, value) {
      var api = _getAPI();
      if (api && _connected) {
        api.LMSSetValue(key, String(value));
        api.LMSCommit("");
      }
    },

    setScore: function (raw, min, max) {
      this.set("cmi.core.score.raw", raw);
      this.set("cmi.core.score.min", min);
      this.set("cmi.core.score.max", max);
    },

    setStatus: function (status) {
      // SCORM 1.2 statuses: passed, failed, completed, incomplete, browsed, not attempted
      this.set("cmi.core.lesson_status", status);
    },

    complete: function (scoreRaw, scoreMax, passingPercent) {
      var pct = Math.round((scoreRaw / scoreMax) * 100);
      this.setScore(pct, 0, 100);
      this.setStatus(pct >= passingPercent ? "passed" : "failed");
    },

    isConnected: function () { return _connected; }
  };
})();
