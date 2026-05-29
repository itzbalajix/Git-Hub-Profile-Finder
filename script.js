

const state = {
  username: "",
  allRepos: [],
  displayedRepos: 0,
  sortMode: "updated",
}

const $ = (id) => document.getElementById(id);
const searchInput = $("searchInput");
const searchBtn = $("searchBtn");
const themeToggle = $("themeToggle");
const loader = $("loader");
const errorBox = $("errorBox");
const profileCard = $("profileCard");
const reposSection = $("reposSection");
const reposGrid = $("reposGrid");
const loadMoreBtn = $("loadMoreBtn");
const toast = $("toast");

function apiHeaders() {
  const headers = {
    Accept: "application/vnd.github.v3+json",
  };

  if (CONFIG.TOKEN) {
    headers.Authorization = `token ${CONFIG.TOKEN}`;
  }

  return headers;
}

function fmtNum(n) {
  if(n >= 1_000_000) {
    return (n / 1_000_000).toFixed(1) + "m";
  }
  if(n >= 1_000) {
    return (n / 1_000).toFixed(1) + "k";
  }
  return String(n);
}

function relativeDate(iso) {
  return dayjs(iso).fromNow();
}

function esc(str) {
  return String(str ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");
}

function langClass(lang) {
  return "lang-" + (lang ?? "").replace(/\+/g, "Plus").replace(/\s/g, "");
}

function showLoader() {
  loader.classList.remove("hidden");
  loader.classList.add("flex");
  errorBox.classList.add("hidden")
  profileCard.classList.add("hidden");
  reposSection.classList.add("hidden")
}

function hideLoader() {
  loader.classList.add("hidden");
  loader.classList.remove("flex");
}

function showError(title, message) {
  hideLoader();
  errorBox.classList.remove("hidden");
  profileCard.classList.add("hidden");
  reposSection.classList.add("hidden");
  $("errorTitle").textContent = title;
  $("errorMsg").textContent = message;
}

function clearResults() {
  profileCard.classList.add("hidden");
  reposSection.classList.add("hidden");
  errorBox.classList.add("hidden");
}

function showToast(msg, icon = "✓") {
  toast.innerHTML = `<span>${icon}</span><span>${esc(msg)}</span>`;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

async function fetchUser(username) {
  const res = await fetch(`${CONFIG.BASE_URL}/users/${encodeURIComponent(username)}`, {headers: apiHeaders()});
  if (res.status === 404) {
    throw new Error("USER_NOT_FOUND");
  }
  if (res.status === 403) {
    throw new Error ("RATE_LIMIT");
  }
  if (!res.ok) {
    throw new Error ("API_ERROR");
  }
  return res.json();
}

async function fetchRepos(username) {
  let all = [];
  let page = 1;

  while (true) {
    const res = await fetch(
      `${CONFIG.BASE_URL}/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}`,
      {
        headers: apiHeaders(),
      }
    );

    if (res.status === 403) {
      throw new Error("RATE_LIMIT");
    }

    if (!res.ok) {
      throw new Error("API_ERROR");
    }

    const batch = await res.json();

    if (!batch.length) {
      break;
    }

    all = all.concat(batch);
    page++;
  }

  return all;
}

function renderProfile(user) {
  $("avatar").src = user.avatar_url;
  $("avatar").alt = `${esc(user.login)}'s avatar`;
  
  $("fullName").textContent = user.name || user.login;
  $("login").textContent = "@" + user.login;
  $("bio").textContent = user.bio || "No bio provided.";

  $("metaLocation").textContent = user.location || "—";
  $("metaCompany").textContent = user.company || "—";
  $("metaJoined").textContent = new Date(user.created_at).toLocaleDateString("en-US", {year: "numeric", month: "short"});
  $("metaTwitter").textContent = user.twitter_username ? "@" + user.twitter_username : "—";

  const blogEl = $("metaBlog");
  if (user.blog) {
    blogEl.textContent = user.blog.replace(/^https?:\/\//, "");
    blogEl.href = user.blog.startsWith("http") ? user.blog : "https://" + user.blog;
    blogEl.target = "_blank";
    blogEl.rel = "noopener";
  } else {
    blogEl.textContent = "—";
    blogEl.removeAttribute("href");
  }

  $("statsRepos").textContent = fmtNum(user.public_repos);
  $("statFollowers").textContent = fmtNum(user.followers);
  $("statFollowing").textContent = fmtNum(user.following);

  const profileLink = $("profileLink");
  profileLink.href = user.html_url;
  profileLink.target = "_blank";

  profileCard.classList.remove("hidden");
  profileCard.classList.add("fade-up");
}

function repoCardHTML(repo) {
  const lang = repo.language;
  const langHTML = lang ? `<span class="flex items-center gap-1.5 text-slate-400 text-xs">
         <span class="lang-dot ${langClass(lang)}"></span>${esc(lang)}
       </span>` : "";

       const descHTML = repo.description
       ? `<p class="text-slate-400 text-xs leading-relaxed line-clamp-2 flex-1">${esc(repo.description)}</p>`
       : `<p class="text-slate-600 text-xs italic flex-1">No description</p>`;

       return `
       <a class="repo-card relative flex flex-col gap-2.5 p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]
              hover:border-indigo-500/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30
              transition-all duration-200 overflow-hidden no-underline fade-up"
       href="${esc(repo.html_url)}"
       target="_blank"
       rel="noopener"
       role="listitem"
       aria-label="Repository: ${esc(repo.name)}">
 
      <span class="font-display font-bold text-sm text-indigo-400 truncate">
        📁 ${esc(repo.name)}
      </span>
 
      ${descHTML}
 
      <div class="flex items-center gap-3 flex-wrap mt-auto pt-1">
        ${langHTML}
        <span class="flex items-center gap-1 text-slate-400 text-xs">⭐ ${fmtNum(repo.stargazers_count)}</span>
        <span class="flex items-center gap-1 text-slate-400 text-xs">🍴 ${fmtNum(repo.forks_count)}</span>
        <span class="ml-auto text-[11px] text-slate-600">${relativeDate(repo.updated_at)}</span>
      </div>
    </a>
       `;
}

function sortedRepos() {
  return [...state.allRepos].sort((a, b) =>
    state.sortMode === "stars"
      ? b.stargazers_count - a.stargazers_count
      : new Date(b.updated_at) - new Date(a.updated_at)
  );
}

function renderRepos(reset = false) {
  const repos = sortedRepos();
  const chunk = CONFIG.REPOS_PER_PAGE;
  const start = reset ? 0 : state.displayedRepos;
  const slice = repos.slice(start, start + chunk);

  if (reset) {
    reposGrid.innerHTML = "";
  }
  slice.forEach((repo) => {
    reposGrid.insertAdjacentHTML("beforeend", repoCardHTML(repo))
  });
  state.displayedRepos = (reset ? 0 : state.displayedRepos) + slice.length;

  $("repoCountBadge").textContent = repos.length;

  if(state.displayedRepos >= repos.length) {
    loadMoreBtn.classList.add("hidden");
  } else {
    loadMoreBtn.classList.remove("hidden");
  }

  reposSection.classList.remove("hidden");
  reposSection.classList.add("fade-up");
}

async function search() {
  const username = searchInput.value.trim();
  if(!username) {
    searchInput.focus();
    searchInput.classList.add("border-rose-500", "ring-2", "ring-rose-500/20");
    setTimeout(() => searchInput.classList.remove("border-rose-500", "ring-2", "ring-rose-500/20"), 1500);
    return;
  }
 
  state.username = username;
  clearResults();
  showLoader();
try {
    const [user, repos] = await Promise.all([fetchUser(username), fetchRepos(username)]);
    state.allRepos = repos;
    state.displayedRepos = 0;
    hideLoader();
    renderProfile(user);
    renderRepos(true);
  } catch (err) {
  console.error(err);

  if (err.message === "USER_NOT_FOUND") {
    showError(
      "User Not Found",
      `No GitHub user named "${username}".`
    );

  } else if (err.message === "RATE_LIMIT") {
    showError(
      "Rate Limit Reached",
      "GitHub API rate limit exceeded."
    );

  } else {
    showError(
      "Something Went Wrong",
      err.message
    );
  }
}
}

searchBtn.addEventListener("click", search);
searchInput.addEventListener("keydown", (e) => {if (e.key === "Enter") search();});

document.querySelectorAll(".sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sort-btn").forEach((b) => {
      b.classList.remove("border-indigo-500/50", "text-indigo-400");
      b.classList.add("border-white/10", "text-slate-400");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("border-indigo-500/50", "text-indigo-400");
    btn.classList.remove("border-white/10", "text-slate-400");
    btn.setAttribute("aria-pressed", "true");
    state.sortMode = btn.dataset.sort;
    state.displayedRepos = 0;
    renderRepos(true);;
  });
});

loadMoreBtn.addEventListener("click", () => renderRepos(false));

$("copyLinkBtn").addEventListener("click", () => {
  navigator.clipboard.writeText(`https://github.com/${state.username}`)
  .then(() => showToast("Profile link copied!", "📋"));
});

themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", !isDark);
  themeToggle.innerHTML = isDark ? `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z"/></svg>` 
  :
   `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path stroke-linecap="round" d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
   localStorage.setItem("gf-theme", isDark ? "light" : "dark");
});

(function init() {
  const saved = localStorage.getItem("gf-theme") || "dark";

  document.documentElement.classList.toggle(
    "dark",
    saved === "dark"
  );

  searchInput.focus();
})();