let language = localStorage.getItem("loadout-language") || "en";
let activeFilter = "All";
let activeTab = "trending";
let feedTab = "forYou";
let searchTerm = "";
let visibleCount = 8;
let detailItemId = null;
const utilityTypes = ["Save files", "Skins", "Game tools"];
const savedItems = new Set(JSON.parse(localStorage.getItem("loadout-saved") || "[]"));
const likedPosts = new Set(JSON.parse(localStorage.getItem("loadout-liked-posts") || "[]"));
const bookmarkedPosts = new Set(JSON.parse(localStorage.getItem("loadout-bookmarked-posts") || "[]"));

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character]));
function t(key) { return translations[language][key] || translations.en[key] || key; }
function typeLabel(type) { const labels = { Mods: "type.mods", "Full games": "type.fullGames", Maps: "type.maps", "Save files": "type.saveFiles", Skins: "type.skins", "Game tools": "type.gameTools" }; return t(labels[type] || type); }
function formatCount(count) { return count >= 1000 ? `${(count / 1000).toFixed(count % 1000 === 0 ? 0 : 1)}K` : count; }

function applyLanguage() {
  document.documentElement.lang = language === "ar" ? "ar" : "en";
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.body.style.direction = language === "ar" ? "rtl" : "ltr";
  $$('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  $$('[data-i18n-html]').forEach((element) => { element.innerHTML = t(element.dataset.i18nHtml); });
  $$('[data-i18n-placeholder]').forEach((element) => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  const languageButton = $("#lang-toggle");
  if (languageButton) { languageButton.textContent = language === "ar" ? "EN" : "عربي"; languageButton.setAttribute("aria-label", language === "ar" ? "التبديل إلى الإنجليزية" : "Switch language"); }
  const closeButton = $(".modal-close");
  if (closeButton) closeButton.setAttribute("aria-label", language === "ar" ? "إغلاق" : "Close");
  renderContent();
  renderFeed();
  if (detailItemId) fillDetail(detailItemId);
}

function filteredContent() {
  let items = [...contentData];
  if (activeFilter !== "All") items = activeFilter === "Game utilities" ? items.filter((item) => utilityTypes.includes(item.type)) : items.filter((item) => item.type === activeFilter);
  if (searchTerm) {
    const query = searchTerm.toLowerCase();
    items = items.filter((item) => [item.title.en, item.title.ar, item.description.en, item.description.ar, item.creator.en, item.type, item.platform].join(" ").toLowerCase().includes(query));
  }
  if (activeTab === "new") items.sort((a, b) => a.date - b.date);
  if (activeTab === "rated") items.sort((a, b) => Number(b.rating) - Number(a.rating));
  if (activeTab === "trending") items.sort((a, b) => a.rank - b.rank);
  return items;
}

function renderContent() {
  const grid = $("#content-grid");
  const empty = $("#empty-state");
  if (!grid || !empty) return;
  const items = filteredContent();
  const visibleItems = items.slice(0, visibleCount);
  grid.innerHTML = visibleItems.map((item) => {
    const priceLabel = item.pricing === "free" ? t("labels.free") : `$${item.price}`;
    const typeClass = item.type === "Maps" || item.type === "Save files" ? "teal" : item.type === "Mods" ? "purple" : "";
    const rating = item.rating === "—" ? "—" : `★ ${item.rating}`;
    return `<article class="content-card" data-content-id="${item.id}"><div class="content-thumbnail"><div class="thumb-art ${item.art}"></div><span class="thumb-badge ${typeClass}">${escapeHtml(item.badge[language])}</span><span class="price-tag ${item.pricing}">${escapeHtml(priceLabel)}</span></div><div class="content-info"><div class="library-type-line"><span>${escapeHtml(typeLabel(item.type))}</span><span>${escapeHtml(item.platform)}</span></div><h3>${escapeHtml(item.title[language])}</h3><p>${escapeHtml(item.description[language])}</p><div class="content-footer"><span class="creator"><span class="creator-avatar ${item.avatarClass}">${escapeHtml(item.avatar)}</span>${escapeHtml(item.creator[language])}</span><span class="rating">${rating}</span><button class="save-card ${savedItems.has(item.id) ? "saved" : ""}" data-save="${item.id}" aria-label="${savedItems.has(item.id) ? "Unsave" : "Save"}">${savedItems.has(item.id) ? "♥" : "♡"}</button></div></div></article>`;
  }).join("");
  empty.classList.toggle("hidden", items.length > 0);
  const loadMore = $("#load-more");
  if (loadMore) loadMore.classList.toggle("hidden", visibleItems.length >= items.length || items.length === 0);
  $$('[data-save]', grid).forEach((button) => button.addEventListener("click", () => toggleSaved(Number(button.dataset.save))));
  $$('[data-content-id]', grid).forEach((card) => card.addEventListener("click", (event) => { if (!event.target.closest("[data-save]")) openDetail(Number(card.dataset.contentId)); }));
}

function fillDetail(id) {
  const item = contentData.find((entry) => entry.id === id);
  if (!item) return;
  detailItemId = id;
  const art = $("#detail-art");
  art.className = `detail-art ${item.art}`;
  $("#detail-badge").textContent = item.badge[language];
  $("#detail-price").textContent = item.pricing === "free" ? t("labels.free") : `$${item.price}`;
  $("#detail-price").className = `price-tag ${item.pricing}`;
  $("#detail-type").textContent = typeLabel(item.type);
  $("#detail-title").textContent = item.title[language];
  $("#detail-description").textContent = item.description[language];
  $("#detail-platform").textContent = item.platform;
  $("#detail-rating").textContent = item.rating === "—" ? "—" : `★ ${item.rating}`;
  $("#detail-downloads").textContent = `${item.downloads || "0"} ${language === "ar" ? "تحميل" : "downloads"}`;
  $("#detail-avatar").textContent = item.avatar;
  $("#detail-avatar").className = `creator-avatar ${item.avatarClass}`;
  $("#detail-creator").textContent = item.creator[language];
  $("#detail-action").textContent = item.pricing === "free" ? t("detail.download") : `${t("detail.buy")} $${item.price}`;
  const saveButton = $("#detail-save-action");
  saveButton.textContent = savedItems.has(item.id) ? t("detail.saved") : t("detail.save");
  saveButton.classList.toggle("saved", savedItems.has(item.id));
}
function openDetail(id) { const modal = $("#detail-modal"); fillDetail(id); modal.hidden = false; requestAnimationFrame(() => modal.classList.add("open")); }
function closeDetail() { const modal = $("#detail-modal"); modal.classList.remove("open"); modal.hidden = true; detailItemId = null; }

function toggleSaved(id) {
  if (savedItems.has(id)) savedItems.delete(id); else savedItems.add(id);
  localStorage.setItem("loadout-saved", JSON.stringify([...savedItems]));
  renderContent();
  if (detailItemId === id) fillDetail(id);
  showToast(t("toast.saved"));
}

function renderFeed() {
  const feed = $("#feed-list");
  if (!feed) return;
  let posts = [...feedData];
  if (feedTab === "following") posts = posts.filter((post) => post.following);
  if (feedTab === "media") posts = posts.filter((post) => post.hasMedia);
  if (!posts.length) { feed.innerHTML = `<div class="empty-state feed-empty"><span>✦</span><h3>${t("feed.noPosts")}</h3><p>${t("feed.noPostsDescription")}</p></div>`; return; }
  feed.innerHTML = posts.map((post) => {
    const liked = likedPosts.has(post.id);
    const bookmarked = bookmarkedPosts.has(post.id);
    const media = post.hasMedia ? `<div class="post-media ${post.media}"><span>${escapeHtml(post.mediaLabel[language])}</span></div>` : "";
    return `<article class="post-card"><div class="post-head"><span class="feed-avatar ${post.avatarClass}">${escapeHtml(post.avatar)}</span><div class="post-author"><b>${escapeHtml(post.name[language])} <span class="verified">✓</span></b><span>@${escapeHtml(post.handle)} · ${escapeHtml(post.time[language])}</span></div><button class="post-more" aria-label="More post actions">•••</button></div><p class="post-copy">${escapeHtml(post.text[language])}</p><div class="post-game-tag"><span>⌁</span>${escapeHtml(post.game)} <small>· ${escapeHtml(post.platform)}</small></div>${media}<div class="post-actions"><button data-feed-action="reply" data-post-id="${post.id}" aria-label="${t("feed.reply")}">◯ <span>${post.comments}</span></button><button class="${liked ? "active" : ""}" data-feed-action="like" data-post-id="${post.id}" aria-label="${liked ? t("feed.liked") : t("feed.like")}">${liked ? "♥" : "♡"} <span>${formatCount(post.likes + (liked ? 1 : 0))}</span></button><button data-feed-action="share" data-post-id="${post.id}" aria-label="${t("feed.share")}">↗ <span>${post.shares}</span></button><button class="post-bookmark ${bookmarked ? "active" : ""}" data-feed-action="bookmark" data-post-id="${post.id}" aria-label="${bookmarked ? t("feed.bookmarked") : t("feed.bookmark")}">${bookmarked ? "★" : "☆"}</button></div></article>`;
  }).join("");
  $$('[data-feed-action]', feed).forEach((button) => button.addEventListener("click", () => handleFeedAction(button.dataset.feedAction, Number(button.dataset.postId))));
}

function handleFeedAction(action, id) {
  if (action === "like") { if (likedPosts.has(id)) likedPosts.delete(id); else likedPosts.add(id); localStorage.setItem("loadout-liked-posts", JSON.stringify([...likedPosts])); renderFeed(); return; }
  if (action === "bookmark") { if (bookmarkedPosts.has(id)) bookmarkedPosts.delete(id); else bookmarkedPosts.add(id); localStorage.setItem("loadout-bookmarked-posts", JSON.stringify([...bookmarkedPosts])); showToast(t("toast.saved")); renderFeed(); return; }
  if (action === "reply") showToast(t("toast.reply"));
  if (action === "share") showToast(t("toast.share"));
}

function setFilter(filter) {
  activeFilter = filter;
  visibleCount = 8;
  $$(".chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.filter === filter));
  renderContent();
}
function showToast(message) { const toast = $("#toast"); const messageElement = $("#toast-message"); if (!toast || !messageElement) return; messageElement.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600); }
function openModal() { const modal = $("#upload-modal"); modal.hidden = false; modal.classList.add("open"); setTimeout(() => $("input[name=title]", modal)?.focus(), 150); }
function closeModal() { const modal = $("#upload-modal"); modal.classList.remove("open"); modal.hidden = true; }

$$(".upload-trigger").forEach((button) => button.addEventListener("click", openModal));
$(".modal-close")?.addEventListener("click", closeModal);
$("#upload-modal")?.addEventListener("click", (event) => { if (event.target.id === "upload-modal") closeModal(); });
$(".detail-close")?.addEventListener("click", closeDetail);
$("#detail-modal")?.addEventListener("click", (event) => { if (event.target.id === "detail-modal") closeDetail(); });
$("#detail-action")?.addEventListener("click", () => { const item = contentData.find((entry) => entry.id === detailItemId); if (!item) return; showToast(t(item.pricing === "free" ? "toast.downloadSoon" : "toast.checkoutSoon")); });
$("#detail-save-action")?.addEventListener("click", () => { if (detailItemId) toggleSaved(detailItemId); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") { closeModal(); closeDetail(); } if (event.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") { event.preventDefault(); $("#content-search")?.focus(); } });

$("#pricing-select")?.addEventListener("change", (event) => { $("#price-field")?.classList.toggle("hidden", event.target.value !== "paid"); });
$("input[name=file]")?.addEventListener("change", (event) => { const file = event.target.files?.[0]; const label = $("#selected-file-name"); if (!label) return; label.textContent = file ? file.name : ""; label.classList.toggle("hidden", !file); });
$("#upload-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const title = String(form.get("title") || "Untitled gaming upload").trim();
  const type = String(form.get("type") || "Mods");
  const pricing = String(form.get("pricing") || "free");
  const price = String(form.get("price") || "4.99");
  contentData.unshift({ id: Date.now(), title: { en: title, ar: title }, description: { en: "Just published by you", ar: "نشرته للتو" }, type, badge: { en: "YOUR UPLOAD", ar: "ملفك" }, art: "art-one", avatar: "M", avatarClass: "", creator: { en: "you", ar: "أنت" }, rating: "—", rank: 0, date: 0, pricing, price, platform: "PC · Mobile · Console" });
  event.currentTarget.reset(); $("#price-field")?.classList.add("hidden"); $("#selected-file-name")?.classList.add("hidden"); visibleCount = 8; closeModal(); renderContent(); showToast(t("toast.published"));
});

$("#post-input")?.addEventListener("input", (event) => { $("#post-submit").disabled = !event.target.value.trim(); });
$("#post-submit")?.addEventListener("click", () => { const input = $("#post-input"); const text = input.value.trim(); if (!text) return; feedData.unshift({ id: Date.now(), name: { en: "You", ar: "أنت" }, handle: "your_profile", avatar: "M", avatarClass: "", time: { en: "now", ar: "الآن" }, text: { en: text, ar: text }, game: "Gaming community", platform: "All platforms", likes: 0, comments: 0, shares: 0, following: true, hasMedia: false }); input.value = ""; $("#post-submit").disabled = true; feedTab = "forYou"; $$('[data-feed-tab]').forEach((tab) => { tab.classList.toggle("active", tab.dataset.feedTab === "forYou"); tab.setAttribute("aria-selected", tab.dataset.feedTab === "forYou" ? "true" : "false"); }); renderFeed(); showToast(t("toast.published")); });

$("#content-search")?.addEventListener("input", (event) => { searchTerm = event.target.value.trim(); visibleCount = 8; renderContent(); });
$$('.chip').forEach((chip) => chip.addEventListener("click", () => setFilter(chip.dataset.filter)));
$$('.category-card').forEach((card) => card.addEventListener("click", () => { $("#library-content")?.scrollIntoView({ behavior: "smooth", block: "start" }); setFilter(card.dataset.filter); }));
$$('[data-tab]').forEach((tab) => tab.addEventListener("click", () => { activeTab = tab.dataset.tab; $$('[data-tab]').forEach((item) => { item.classList.toggle("active", item === tab); item.setAttribute("aria-selected", item === tab ? "true" : "false"); }); visibleCount = 8; renderContent(); }));
$$('[data-feed-tab]').forEach((tab) => tab.addEventListener("click", () => { feedTab = tab.dataset.feedTab; $$('[data-feed-tab]').forEach((item) => { item.classList.toggle("active", item === tab); item.setAttribute("aria-selected", item === tab ? "true" : "false"); }); renderFeed(); }));
$$('[data-compose-action]').forEach((button) => button.addEventListener("click", () => showToast(t(button.dataset.composeAction === "media" ? "toast.mediaSoon" : "toast.gameSoon"))));
$$('.follow-btn').forEach((button) => button.addEventListener("click", () => { const nowFollowing = button.dataset.following !== "true"; button.dataset.following = String(nowFollowing); button.textContent = nowFollowing ? t("sidebar.following") : t("sidebar.follow"); button.classList.toggle("following", nowFollowing); showToast(t(nowFollowing ? "toast.follow" : "toast.unfollow")); }));
$("#load-more")?.addEventListener("click", () => { visibleCount += 4; renderContent(); });
$(".reset-filters")?.addEventListener("click", () => { activeFilter = "All"; searchTerm = ""; visibleCount = 8; $("#content-search").value = ""; $$(".chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.filter === "All")); renderContent(); });
$(".search-toggle")?.addEventListener("click", () => { $("#library-content")?.scrollIntoView({ behavior: "smooth" }); setTimeout(() => $("#content-search")?.focus(), 450); });
$(".notification-btn")?.addEventListener("click", () => showToast(t("toast.noNotifications")));
$(".user-menu-btn")?.addEventListener("click", () => showToast(t("toast.login")));
$(".mobile-menu")?.addEventListener("click", () => $(".main-nav")?.classList.toggle("open"));
$("#lang-toggle")?.addEventListener("click", () => { language = language === "en" ? "ar" : "en"; localStorage.setItem("loadout-language", language); applyLanguage(); showToast(t("toast.language")); });

applyLanguage();
