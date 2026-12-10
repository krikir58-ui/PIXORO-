// ===== PIXORO SEARCH - v1246 =====
(function () {
  "use strict";

  try {
    var dbgEl = document.getElementById("searchDebug");
    if (dbgEl) dbgEl.textContent = "JS Vandhuchu ✅ v1247";
  } catch (e) {}

  window.PIXORO = window.PIXORO || {};
  window.PIXORO.search = window.PIXORO.search || {};

  var S = window.PIXORO.search;

  S.posts = [];
  S.profiles = {};
  S.timer = null;
  S.started = false;
  S.searchVersion = 0;
  S.trendingVersion = 0;

  S.dbg = function (message) {
    try {
      var el = document.getElementById("searchDebug");
      if (el) el.textContent = message;
    } catch (e) {}
  };

  S.getSupa = function () {
    try {
      if (typeof window.PIXORO.getSupa === "function") {
        var a = window.PIXORO.getSupa();
        if (a && a.from) return a;
      }
    } catch (e) {}

    try {
      if (typeof window.pixoroGetSupa === "function") {
        var b = window.pixoroGetSupa();
        if (b && b.from) return b;
      }
    } catch (e) {}

    try {
      if (typeof window.getSupa === "function") {
        var c = window.getSupa();
        if (c && c.from) return c;
      }
    } catch (e) {}

    if (window.supa && window.supa.from) return window.supa;
    if (window.__supa && window.__supa.from) return window.__supa;

    return null;
  };

  S.clean = function (value) {
    if (!value) return "";

    value = String(value).trim();
    value = value.replace(/^@+/, "");

    if (value.indexOf("@") > -1) {
      var parts = value.split("@");
      value = parts[parts.length - 1];
    }

    return value.replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase();
  };

  S.media = function (value) {
    if (!value) return "";

    value = String(value).trim();
    if (!value) return "";

    if (
      value.indexOf("http://") === 0 ||
      value.indexOf("https://") === 0 ||
      value.indexOf("blob:") === 0 ||
      value.indexOf("data:") === 0
    ) return value;

    try {
      var supa = S.getSupa();
      var base = supa && supa.supabaseUrl ? supa.supabaseUrl : "";

      if (base) {
        return base.replace(/\/$/, "") +
          "/storage/v1/object/public/" +
          value.replace(/^\//, "");
      }
    } catch (e) {}

    return value;
  };

  S.gridEl = function () {
    return document.getElementById("grid") ||
      document.getElementById("exploreGrid");
  };

  S.makeMessage = function (message) {
    var p = document.createElement("p");

    p.textContent = message;
    p.style.padding = "35px 20px";
    p.style.color = "#999";
    p.style.textAlign = "center";
    p.style.gridColumn = "1 / -1";

    return p;
  };

  S.bestMedia = function (post) {
    var raw = S.media(
      post.media_url ||
      post.video_url ||
      post.image_url ||
      ""
    );

    var check = raw.toLowerCase().split("?")[0];

    var isVideo =
      check.indexOf(".mp4") > -1 ||
      check.indexOf(".mov") > -1 ||
      check.indexOf(".webm") > -1;

    return {
      url: raw,
      isVid: isVideo
    };
  };

  S.goToPost = function (post) {
    if (!post) return;

    var media = S.bestMedia(post);
    var id = encodeURIComponent(String(post.id || ""));

    if (!id) return;

    if (media.isVid) {
      location.href = "reels.html?id=" + id;
    } else {
      location.href = "index.html?id=" + id;
    }
  };

  window.goToPost = S.goToPost;

  S.loadTrending = async function () {
    var grid = S.gridEl();

    if (!grid) {
      S.dbg("Search grid element kedaikkala.");
      return;
    }

    var requestId = ++S.trendingVersion;

    S.dbg("Supabase theduren... ⏳ v1246");

    grid.style.display = "grid";
    grid.textContent = "";

    grid.appendChild(
      S.makeMessage("Loading posts... ⏳")
    );

    var supa = S.getSupa();

    for (var i = 0; i < 15 && !supa; i++) {
      await new Promise(function (resolve) {
        setTimeout(resolve, 200);
      });

      if (requestId !== S.trendingVersion) return;

      supa = S.getSupa();
    }

    if (requestId !== S.trendingVersion) return;

    if (!supa) {
      S.dbg("Supabase connect aagala.");

      grid.textContent = "";

      var errorMessage = S.makeMessage(
        "Supabase connection illa. Retry pannunga."
      );

      var retry = document.createElement("button");

      retry.textContent = "Retry";

      retry.style.cssText =
        "display:block;margin:12px auto;background:#FF2DCC;color:white;border:0;padding:10px 22px;border-radius:20px;";

      retry.addEventListener("click", function () {
        S.loadTrending();
      });

      errorMessage.appendChild(retry);
      grid.appendChild(errorMessage);

      return;
    }

    S.dbg("Supabase OK ✅ Posts load aaguthu...");

    var all = [];

    try {
      var postsResult = await supa
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);

      if (postsResult.error) {
        console.error("SEARCH POSTS FAIL:", postsResult.error);
      } else if (postsResult.data) {
        all = all.concat(postsResult.data);
      }
    } catch (error) {
      console.error("SEARCH POSTS ERROR:", error);
    }

    if (requestId !== S.trendingVersion) return;

    try {
      var reelsResult = await supa
        .from("reels")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);

      if (reelsResult.error) {
        console.error("SEARCH REELS FAIL:", reelsResult.error);
      } else if (reelsResult.data) {
        all = all.concat(reelsResult.data);
      }
    } catch (error) {
      console.error("SEARCH REELS ERROR:", error);
    }

    if (requestId !== S.trendingVersion) return;

    var seen = {};
    var deduplicated = [];

    for (var j = 0; j < all.length; j++) {
      var post = all[j];

      if (!post || post.is_archived === true) continue;

      var media = S.bestMedia(post);

      if (!media.url) continue;

      var key = media.url.split("?")[0].toLowerCase();

      if (seen[key]) continue;

      seen[key] = true;
      deduplicated.push(post);
    }

    S.posts = deduplicated;
    window._pixoroSearchPosts = deduplicated;

    grid.textContent = "";

    if (!deduplicated.length) {
      S.dbg("Supabase OK ✅ Aana posts illa.");

      grid.style.display = "block";

      grid.appendChild(
        S.makeMessage("Innum posts illa 📸")
      );

      return;
    }

    S.dbg("Search grid ready ✅ v1246");

    grid.style.display = "grid";

    deduplicated.forEach(function (post) {
      var media = S.bestMedia(post);

      var item = document.createElement("div");
      item.className = "gridItem";

      item.addEventListener("click", function () {
        S.goToPost(post);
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
        var image = document.createElement("img");

        image.src = media.url;
        image.loading = "lazy";
        image.alt = "PIXORO post";

        item.appendChild(image);
      }

      grid.appendChild(item);
    });
  };

  S.makeUserRow = function (profile) {
    var username = S.clean(profile.username);

    if (!username) return null;

    S.profiles[username] = profile;

    var following = false;

    try {
      if (typeof window.PIXORO.isFollowing === "function") {
        following = !!window.PIXORO.isFollowing(username);
      } else if (typeof window.pixoroIsFollowing === "function") {
        following = !!window.pixoroIsFollowing(username);
      }
    } catch (e) {
      console.error("FOLLOW STATUS ERROR:", e);
    }

    var row = document.createElement("div");
    row.className = "userRow";

    row.addEventListener("click", function () {
      location.href =
        "profile.html?user=" +
        encodeURIComponent(username) +
        "&v=1246";
    });

    var avatar = document.createElement("div");
    avatar.className = "uAva";

    var photo = S.media(
      profile.avatar_url ||
      profile.profile_pic ||
      profile.photo_url ||
      ""
    );

    if (photo) {
      var img = document.createElement("img");
      img.src = photo;
      img.alt = username + " profile photo";
      avatar.appendChild(img);
    } else {
      var letter = document.createElement("div");
      letter.className = "avaL";
      letter.textContent = username.charAt(0).toUpperCase();
      avatar.appendChild(letter);
    }

    var details = document.createElement("div");

    details.style.flex = "1";
    details.style.minWidth = "0";

    var name = document.createElement("b");
    name.textContent = "@" + username;

    var bio = document.createElement("div");

    bio.style.cssText =
      "font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";

    bio.textContent = profile.bio || "";

    details.appendChild(name);
    details.appendChild(bio);

    var followButton = document.createElement("button");

    followButton.type = "button";
    followButton.className = "followBtnSearch";

    if (following) followButton.classList.add("following");

    followButton.textContent = following ? "Following" : "Follow";

    followButton.setAttribute("data-follow-user", username);

    followButton.addEventListener("click", function (event) {
      event.stopPropagation();

      var toggle =
        window.PIXORO &&
        typeof window.PIXORO.toggleFollow === "function"
          ? window.PIXORO.toggleFollow
          : window.pixoroToggleFollow;

      if (typeof toggle !== "function") {
        console.warn("PIXORO follow function not connected.");
        return;
      }

      try {
        toggle(username, followButton);
      } catch (error) {
        console.error("FOLLOW ERROR:", error);
      }
    });

    row.appendChild(avatar);
    row.appendChild(details);
    row.appendChild(followButton);

    return row;
  };

  S.doSearch = function () {
    clearTimeout(S.timer);

    var requestId = ++S.searchVersion;

    S.timer = setTimeout(async function () {
      var input = document.getElementById("searchInput");

      if (!input) return;

      var query = input.value.trim();

      var trend = document.getElementById("trendingWrap");
      var box = document.getElementById("results");

      if (!query) {
        if (box) box.textContent = "";
        if (trend) trend.style.display = "block";

        S.loadTrending();
        return;
      }

      if (trend) trend.style.display = "none";

      if (!box) return;

      box.textContent = "";

      var supa = S.getSupa();

      if (!supa) {
        box.appendChild(
          S.makeMessage("Supabase connect aagala.")
        );
        return;
      }

      var cleanQuery = S.clean(query);

      if (!cleanQuery) {
        box.appendChild(
          S.makeMessage("Valid username enter pannunga.")
        );
        return;
      }

      var profiles = [];

      try {
        var result = await supa
          .from("profiles")
          .select("id,username,avatar_url,profile_pic,photo_url,bio")
          .ilike("username", "%" + cleanQuery + "%")
          .limit(20);

        if (result.error) throw result.error;

        profiles = result.data || [];

      } catch (error) {
        console.error("SEARCH PROFILES ERROR:", error);

        try {
          var retryResult = await supa
            .from("profiles")
            .select("*")
            .ilike("username", "%" + cleanQuery + "%")
            .limit(20);

          if (!retryResult.error && retryResult.data) {
            profiles = retryResult.data;
          } else {
            throw error;
          }

        } catch (e2) {
          if (requestId !== S.searchVersion) return;

          box.appendChild(
            S.makeMessage("Search load aagala. Try again.")
          );

          return;
        }
      }

      if (requestId !== S.searchVersion) return;

      if (!profiles.length) {
        box.appendChild(
          S.makeMessage("No users found. Vera username try pannunga.")
        );
        return;
      }

      profiles.slice(0, 20).forEach(function (profile) {
        var row = S.makeUserRow(profile);
        if (row) box.appendChild(row);
      });

    }, 250);
  };

  window.doSearch = S.doSearch;
  window.pixoroLoadExplore = S.loadTrending;

  S.start = function () {
    if (S.started) return;

    S.started = true;

    S.dbg("Search.js loaded ✅ v1246");

    S.loadTrending();

    setTimeout(function () {
      var grid = S.gridEl();

      if (grid && !grid.innerHTML.trim()) {
        S.loadTrending();
      }
    }, 3000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", S.start, {
      once: true
    });

    window.addEventListener("load", S.start, {
      once: true
    });

  } else {
    S.start();
  }

  window.addEventListener("pixoro-supa-ready", function () {
    S.loadTrending();
  });

})();
