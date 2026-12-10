
// =====================================================
// PIXORO SEARCH - v1309 FULL FIX
// Existing PIXORO App + Existing Supabase
// Username Search + Profile Search + Explore Posts + Reels
// =====================================================

(function () {
  "use strict";

  window.PIXORO = window.PIXORO || {};
  var S = window.PIXORO.search = window.PIXORO.search || {};

  S.version = "v1309";
  S.timer = null;
  S.searchID = 0;
  S.loading = false;

  // ===============================
  // DEBUG
  // ===============================

  S.dbg = function (msg) {
    var el = document.getElementById("searchDebug");
    if (el) el.textContent = msg;
    console.log("[PIXORO SEARCH]", msg);
  };

  // ===============================
  // SUPABASE CONNECTION
  // ===============================

  S.getSupa = function () {
    var db = null;

    try {
      if (typeof window.pixoroGetSupa === "function") {
        db = window.pixoroGetSupa();
        if (db && db.from) return db;
      }
    } catch (e) {}

    try {
      if (window.PIXORO &&
          typeof window.PIXORO.getSupa === "function") {
        db = window.PIXORO.getSupa();
        if (db && db.from) return db;
      }
    } catch (e) {}

    try {
      if (typeof window.getSupa === "function") {
        db = window.getSupa();
        if (db && db.from) return db;
      }
    } catch (e) {}

    if (window.supa && window.supa.from) {
      return window.supa;
    }

    if (window.__pixoroSupa &&
        window.__pixoroSupa.from) {
      return window.__pixoroSupa;
    }

    return null;
  };

  S.waitSupa = async function () {
    for (var i = 0; i < 50; i++) {
      var db = S.getSupa();

      if (db) return db;

      await new Promise(function (resolve) {
        setTimeout(resolve, 200);
      });
    }

    return null;
  };

  // ===============================
  // HELPERS
  // ===============================

  S.clean = function (value) {
    return String(value || "")
      .trim()
      .replace(/^@+/, "")
      .replace(/[^a-zA-Z0-9_.]/g, "")
      .toLowerCase();
  };

  S.cleanText = function (value) {
    return String(value || "")
      .trim()
      .replace(/[%_]/g, "")
      .slice(0, 60);
  };

  S.media = function (value) {
    if (!value) return "";

    value = String(value).trim();

    if (/^(https?:|blob:|data:)/i.test(value)) {
      return value;
    }

    var base =
      window.PIXORO.SUPA_URL ||
      "https://yecpltndhlzfjplzhcpm.supabase.co";

    return base.replace(/\/$/, "") +
      "/storage/v1/object/public/" +
      value.replace(/^\/+/, "");
  };

  S.gridEl = function () {
    return document.getElementById("grid");
  };

  S.msg = function (message) {
    var p = document.createElement("p");

    p.textContent = message;

    p.style.cssText =
      "padding:35px 20px;" +
      "color:#999;" +
      "text-align:center;" +
      "grid-column:1/-1;" +
      "width:100%;";

    return p;
  };

  S.best = function (post) {
    var url = S.media(
      post.media_url ||
      post.video_url ||
      post.image_url ||
      ""
    );

    var check = url.toLowerCase().split("?")[0];

    var isVideo =
      post.media_type === "video" ||
      check.indexOf(".mp4") !== -1 ||
      check.indexOf(".mov") !== -1 ||
      check.indexOf(".webm") !== -1 ||
      check.indexOf(".m4v") !== -1;

    return {
      url: url,
      isVid: isVideo
    };
  };

  // ===============================
  // EXPLORE POSTS + REELS
  // ===============================

  S.loadTrending = async function () {
    if (S.loading) return;

    var grid = S.gridEl();

    if (!grid) {
      S.dbg("Grid element #grid missing!");
      return;
    }

    S.loading = true;

    S.dbg("Supabase connecting... ⏳ " + S.version);

    grid.style.display = "grid";
    grid.textContent = "";
    grid.appendChild(S.msg("Loading posts... ⏳"));

    try {
      var supa = await S.waitSupa();

      if (!supa) {
        grid.textContent = "";
        grid.appendChild(
          S.msg("Supabase connection illa. Retry pannunga.")
        );

        S.dbg("Supabase connection failed ❌");
        return;
      }

      var all = [];
      var errors = [];

      // POSTS TABLE
      try {
        var postsResult = await supa
          .from("posts")
          .select("*")
          .order("created_at", {
            ascending: false
          })
          .limit(30);

        if (postsResult.error) {
          errors.push("posts: " + postsResult.error.message);
        } else if (postsResult.data) {
          all = all.concat(postsResult.data);
        }
      } catch (e) {
        errors.push("posts: " + e.message);
      }

      // REELS TABLE
      try {
        var reelsResult = await supa
          .from("reels")
          .select("*")
          .order("created_at", {
            ascending: false
          })
          .limit(30);

        if (reelsResult.error) {
          errors.push("reels: " + reelsResult.error.message);
        } else if (reelsResult.data) {
          all = all.concat(reelsResult.data);
        }
      } catch (e) {
        errors.push("reels: " + e.message);
      }

      // REMOVE DUPLICATES
      var seen = {};
      var finalPosts = [];

      all.forEach(function (post) {
        if (!post || post.is_archived === true) return;

        var media = S.best(post);

        if (!media.url) return;

        var key = media.url.split("?")[0].toLowerCase();

        if (seen[key]) return;

        seen[key] = true;
        finalPosts.push(post);
      });

      grid.textContent = "";

      if (!finalPosts.length) {
        grid.appendChild(
          S.msg("Innum posts illa 📸")
        );

        if (errors.length) {
          S.dbg("Explore load error: " + errors.join(" | "));
        } else {
          S.dbg("Supabase OK ✅ No posts found.");
        }

        return;
      }

      // SORT BY DATE
      finalPosts.sort(function (a, b) {
        return new Date(b.created_at || 0) -
          new Date(a.created_at || 0);
      });

      S.dbg(
        "Explore ready ✅ " +
        finalPosts.length +
        " posts " + S.version
      );

      // CREATE GRID
      finalPosts.forEach(function (post) {
        var media = S.best(post);

        var item = document.createElement("div");
        item.className = "gridItem";

        item.addEventListener("click", function () {
          var id = encodeURIComponent(
            String(post.id || "")
          );

          if (!id) return;

          if (media.isVid) {
            location.href = "reels.html?id=" + id;
          } else {
            location.href = "index.html?id=" + id;
          }
        });

        if (media.isVid) {
          var video = document.createElement("video");

          video.src = media.url;
          video.muted = true;
          video.playsInline = true;
          video.preload = "metadata";

          var play = document.createElement("span");

          play.className = "play";
          play.textContent = "▶";

          item.appendChild(video);
          item.appendChild(play);

        } else {
          var img = document.createElement("img");

          img.src = media.url;
          img.loading = "lazy";
          img.alt = "PIXORO post";

          img.onerror = function () {
            item.style.display = "none";
          };

          item.appendChild(img);
        }

        grid.appendChild(item);
      });

    } catch (error) {
      console.error(error);

      grid.textContent = "";
      grid.appendChild(
        S.msg("Explore load failed. Retry pannunga.")
      );

      S.dbg("Explore error: " + error.message);

    } finally {
      S.loading = false;
    }
  };

  // ===============================
  // USER SEARCH QUERY
  // ===============================

  S.searchProfiles = async function (supa, query) {
    var results = [];
    var seen = {};

    var username = S.clean(query);
    var textQuery = S.cleanText(query);

    var columns = [];

    if (username) {
      columns.push({
        name: "username",
        value: username
      });
    }

    if (textQuery) {
      columns.push({
        name: "name",
        value: textQuery
      });

      columns.push({
        name: "display_name",
        value: textQuery
      });

      columns.push({
        name: "full_name",
        value: textQuery
      });
    }

    var errors = [];

    for (var i = 0; i < columns.length; i++) {
      var column = columns[i];

      try {
        var result = await supa
          .from("profiles")
          .select("*")
          .ilike(
            column.name,
            "%" + column.value + "%"
          )
          .limit(20);

        if (result.error) {
          errors.push(
            column.name + ": " + result.error.message
          );
          continue;
        }

        if (result.data) {
          result.data.forEach(function (profile) {
            var key = String(
              profile.id ||
              profile.username ||
              profile.name ||
              ""
            ).toLowerCase();

            if (!key || seen[key]) return;

            seen[key] = true;
            results.push(profile);
          });
        }

      } catch (error) {
        errors.push(
          column.name + ": " + error.message
        );
      }
    }

    return {
      data: results,
      errors: errors
    };
  };

  // ===============================
  // USER RESULT UI
  // ===============================

  S.renderUsers = function (profiles, box) {
    box.textContent = "";

    profiles.forEach(function (profile) {
      var raw =
        profile.username ||
        profile.name ||
        profile.display_name ||
        profile.full_name ||
        "";

      var uname = S.clean(raw);

      if (!uname) return;

      var row = document.createElement("div");

      row.className = "userRow";

      row.addEventListener("click", function () {
        location.href =
          "profile.html?user=" +
          encodeURIComponent(uname) +
          "&v=1309";
      });

      // AVATAR
      var avatar = document.createElement("div");

      avatar.className = "uAva";

      var photo = S.media(
        profile.avatar_url ||
        profile.profile_pic ||
        profile.photo_url ||
        profile.avatar ||
        ""
      );

      if (photo) {
        var image = document.createElement("img");

        image.src = photo;
        image.alt = "Profile";
        image.loading = "lazy";

        image.onerror = function () {
          avatar.textContent = uname.charAt(0).toUpperCase();
        };

        avatar.appendChild(image);

      } else {
        var letter = document.createElement("div");

        letter.className = "avaL";
        letter.textContent = uname.charAt(0).toUpperCase();

        avatar.appendChild(letter);
      }

      // USER DETAILS
      var details = document.createElement("div");

      details.style.flex = "1";
      details.style.minWidth = "0";

      var username = document.createElement("b");

      username.textContent = "@" + uname;

      var bio = document.createElement("div");

      bio.style.cssText =
        "font-size:12px;" +
        "color:#888;" +
        "white-space:nowrap;" +
        "overflow:hidden;" +
        "text-overflow:ellipsis;";

      bio.textContent =
        profile.bio ||
        profile.name ||
        profile.display_name ||
        "";

      details.appendChild(username);
      details.appendChild(bio);

      // FOLLOW BUTTON
      var follow = document.createElement("button");

      follow.type = "button";
      follow.className = "followBtnSearch";
      follow.textContent = "Follow";

      follow.addEventListener("click", function (e) {
        e.stopPropagation();

        var toggle =
          window.pixoroToggleFollow ||
          (window.PIXORO &&
           window.PIXORO.toggleFollow);

        if (typeof toggle === "function") {
          try {
            var result = toggle(uname, follow);

            if (result &&
                typeof result.catch === "function") {
              result.catch(console.error);
            }
          } catch (error) {
            console.error("Follow error:", error);
          }
        } else {
          console.warn("PIXORO Follow function not loaded.");
        }
      });

      row.appendChild(avatar);
      row.appendChild(details);
      row.appendChild(follow);

      box.appendChild(row);
    });
  };

  // ===============================
  // MAIN SEARCH
  // ===============================

  S.doSearch = function () {
    clearTimeout(S.timer);

    S.timer = setTimeout(async function () {
      var input = document.getElementById("searchInput");
      var trend = document.getElementById("trendingWrap");
      var box = document.getElementById("results");

      if (!input || !box) {
        S.dbg("Search HTML elements missing!");
        return;
      }

      var query = input.value.trim();

      // EMPTY SEARCH
      if (!query) {
        S.searchID++;

        box.textContent = "";

        if (trend) {
          trend.style.display = "block";
        }

        S.loadTrending();
        return;
      }

      if (trend) {
        trend.style.display = "none";
      }

      box.textContent = "";

      var currentID = ++S.searchID;

      box.appendChild(
        S.msg("Searching users... ⏳")
      );

      S.dbg("Searching: " + query);

      try {
        var supa = await S.waitSupa();

        if (currentID !== S.searchID) return;

        if (!supa) {
          box.textContent = "";

          box.appendChild(
            S.msg("Supabase connection illa. Retry pannunga.")
          );

          S.dbg("Supabase connection failed ❌");
          return;
        }

        var response = await S.searchProfiles(
          supa,
          query
        );

        if (currentID !== S.searchID) return;

        var profiles = response.data;

        box.textContent = "";

        if (!profiles.length) {
          box.appendChild(
            S.msg("No users found 🔍")
          );

          if (response.errors.length) {
            S.dbg(
              "Search completed. Check profiles columns: " +
              response.errors.join(" | ")
            );
          } else {
            S.dbg("No users found for: " + query);
          }

          return;
        }

        S.renderUsers(profiles, box);

        S.dbg(
          "Found " + profiles.length +
          " users ✅ " + S.version
        );

      } catch (error) {
        console.error("PIXORO Search:", error);

        if (currentID !== S.searchID) return;

        box.textContent = "";

        box.appendChild(
          S.msg("Search error. Please try again.")
        );

        S.dbg("Search error: " + error.message);
      }

    }, 300);
  };

  // ===============================
  // RETRY BUTTON FUNCTION
  // ===============================

  S.retry = function () {
    S.loading = false;

    var input = document.getElementById("searchInput");

    if (input && input.value.trim()) {
      S.doSearch();
    } else {
      S.loadTrending();
    }
  };

  // ===============================
  // INITIALIZE
  // ===============================

  S.init = function () {
    var input = document.getElementById("searchInput");

    if (input && !input.dataset.pixoroSearchBound) {
      input.dataset.pixoroSearchBound = "true";

      input.addEventListener("input", S.doSearch);

      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          clearTimeout(S.timer);
          S.doSearch();
        }
      });
    }

    S.dbg("PIXORO Search loaded ✅ " + S.version);

    S.loadTrending();
  };

  // ===============================
  // GLOBAL FUNCTIONS
  // ===============================

  window.doSearch = S.doSearch;
  window.pixoroLoadExplore = S.loadTrending;
  window.pixoroSearchRetry = S.retry;

  // ===============================
  // START
  // ===============================

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", S.init);
  } else {
    S.init();
  }

})();
