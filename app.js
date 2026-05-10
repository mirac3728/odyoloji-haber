// --- Configuration ---
// Using allorigins to bypass CORS and native XML parsing to avoid API limits

const TR_SOURCES = [
    { name: 'Türk Odyoloji (TOİAD)', url: 'https://news.google.com/rss/search?q=odyoloji+site:dergipark.org.tr&hl=tr&gl=TR&ceid=TR:tr' },
    { name: 'Türkiye Odyologlar Derneği (OKSUD)', url: 'https://odyoloji.org.tr/feed/' },
    { name: 'Odyologlar Derneği', url: 'https://news.google.com/rss/search?q=%22Odyologlar+Derne%C4%9Fi%22&hl=tr&gl=TR&ceid=TR:tr' },
    { name: 'Türk KBB-BBC Derneği', url: 'https://news.google.com/rss/search?q=%22T%C3%BCrk+KBB+ve+Ba%C5%9F+Boyun+Cerrahisi%22&hl=tr&gl=TR&ceid=TR:tr' },
    { name: 'Odyomed', url: 'https://odyomed.com/feed/' }
];

const GLOBAL_SOURCES = [
    { name: 'Hearing Tracker', url: 'https://www.hearingtracker.com/news.rss' },
    { name: 'American Academy of Audiology (AAA)', url: 'https://www.audiology.org/feed/' },
    { name: 'ASHA', url: 'https://news.google.com/rss/search?q=%22American+Speech-Language-Hearing+Association%22&hl=en-US&gl=US&ceid=US:en' },
    { name: 'British Academy of Audiology (BAA)', url: 'https://news.google.com/rss/search?q=%22British+Academy+of+Audiology%22&hl=en-GB&gl=GB&ceid=GB:en' },
    { name: 'Int. Journal of Audiology (IJA)', url: 'https://news.google.com/rss/search?q=%22International+Journal+of+Audiology%22&hl=en-US&gl=US&ceid=US:en' },
    { name: 'Journal of AAA (JAAA)', url: 'https://news.google.com/rss/search?q=%22Journal+of+the+American+Academy+of+Audiology%22&hl=en-US&gl=US&ceid=US:en' },
    { name: 'Audiology Research (MDPI)', url: 'https://www.mdpi.com/rss/journal/audiolres' },
    { name: 'AudiologyOnline', url: 'https://news.google.com/rss/search?q=site:audiologyonline.com+news&hl=en-US&gl=US&ceid=US:en' },
    { name: 'The Hearing Review', url: 'https://hearingreview.com/feed' },
    { name: 'WHO Ear and Hearing Care', url: 'https://www.who.int/rss-feeds/news-english.xml' }
];

// Fallback images based on source or a generic one
const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1599305090598-fe179d501227?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1582719478250-c89408d8ce64?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=600&auto=format&fit=crop'
];

function getFallbackImage(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % FALLBACK_IMAGES.length;
    return FALLBACK_IMAGES[index];
} 

// --- DOM Elements ---
const themeToggle = document.getElementById('theme-toggle');
const tabBtns = document.querySelectorAll('.tab-btn');
const newsSections = document.querySelectorAll('.news-section');
const trGrid = document.getElementById('tr-news-grid');
const globalGrid = document.getElementById('global-news-grid');
const lastUpdatedEl = document.getElementById('last-updated');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupTabs();
    fetchAllNews();

    // Auto update every 30 minutes
    setInterval(fetchAllNews, 30 * 60 * 1000);
});

// --- Theme Management ---
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

// --- Tabs Management ---
function setupTabs() {
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            newsSections.forEach(s => s.classList.remove('active'));

            // Add active class to clicked
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- Data Fetching ---
const IMAGE_CACHE_KEY = 'odyoImageCache';

let imageCache = JSON.parse(localStorage.getItem(IMAGE_CACHE_KEY) || '{}');

async function fetchAllNews() {
    // Show Skeletons again if we are refreshing
    if (trGrid.children.length === 0 || trGrid.children[0].className !== 'skeleton-card') {
        showSkeletons(trGrid);
        showSkeletons(globalGrid);
    }

    try {
        const trData = await fetchMultipleSources(TR_SOURCES);
        const globalData = await fetchMultipleSources(GLOBAL_SOURCES);

        if (trData.length === 0 && globalData.length === 0) {
            const errHtml = `<div style="grid-column: 1/-1; text-align:center; padding: 40px; background: rgba(255,50,50,0.1); border-radius: 10px;">
                <h4>⚠️ Bağlantı Kurulamadı</h4>
                <p>Haberler çekilemiyor. Lütfen arka planda <b>baslat.bat</b> dosyasını çalıştırdığınızdan ve siyah pencerenin açık kaldığından emin olun.</p>
                <p>Eğer baslat.bat çalışıyorsa, kaynak sitelerde bir sorun olabilir.</p>
            </div>`;
            trGrid.innerHTML = errHtml;
            globalGrid.innerHTML = errHtml;
            return;
        }

        renderNews(trData, trGrid);
        renderNews(globalData, globalGrid);

        updateLastUpdatedTime(new Date());
    } catch (error) {
        console.error("Haberler çekilirken hata oluştu:", error);
        trGrid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 40px;">Haberler yüklenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.</div>`;
        globalGrid.innerHTML = '';
    }
}

async function fetchMultipleSources(sources) {
    let allItems = [];
    
    const fetchPromises = sources.map(async (source, index) => {
        try {
            await new Promise(r => setTimeout(r, index * 300)); // Stagger more to prevent proxy rate limit
            const items = await parseRSS(source.url);
            if (items && items.length > 0) {
                return items.map(item => ({
                    ...item,
                    sourceName: source.name
                }));
            }
        } catch (error) {
            console.error(`Error fetching from ${source.name}:`, error);
        }
        return [];
    });

    const results = await Promise.allSettled(fetchPromises);
    results.forEach(result => {
        if (result.status === 'fulfilled') {
            allItems = [...allItems, ...result.value];
        }
    });

    // Filter to keep only news from the last 3 months
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const recentItems = allItems.filter(item => {
        const itemDate = new Date(item.pubDate);
        return itemDate >= threeMonthsAgo;
    });

    return recentItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
}

async function parseRSS(url) {
    try {
        // Use our custom local/Vercel proxy to bypass ALL CORS and rate limits forever
        const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        if (response.status === 404) {
            console.error("Local proxy not running");
            return null;
        }
        if (!response.ok) return null;
        
        const text = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "text/xml");
        
        // If parsing failed
        if (xmlDoc.getElementsByTagName("parsererror").length > 0) return null;

        const items = Array.from(xmlDoc.querySelectorAll("item, entry")).map(item => {
            const getTag = (tag) => {
                const el = item.querySelector(tag);
                return el ? el.textContent : null;
            };
            
            const title = getTag("title");
            let link = getTag("link");
            if (!link) {
                const linkEl = item.querySelector("link");
                if (linkEl) link = linkEl.getAttribute("href");
            }
            const pubDate = getTag("pubDate") || getTag("published") || getTag("updated") || new Date().toISOString();
            const description = getTag("description") || getTag("content") || getTag("summary");
            
            let thumbnail = null;
            const enclosure = item.querySelector("enclosure");
            if (enclosure && enclosure.getAttribute("type")?.startsWith("image")) {
                thumbnail = enclosure.getAttribute("url");
            } else {
                const mediaContent = item.getElementsByTagNameNS("*", "content");
                for (let i=0; i<mediaContent.length; i++) {
                    if (mediaContent[i].getAttribute("medium") === "image" || mediaContent[i].getAttribute("url")?.match(/\.(jpeg|jpg|gif|png)$/i)) {
                        thumbnail = mediaContent[i].getAttribute("url");
                        break;
                    }
                }
            }

            return { title, link, pubDate, description, thumbnail };
        });
        
        // Only return valid items
        return items.filter(i => i.title && i.link);
    } catch (e) {
        console.error("RSS parse error for", url, e);
        return null;
    }
}

// --- Rendering ---
function renderNews(items, container) {
    container.innerHTML = ''; // Clear skeletons
    
    if (items.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Şu an için haber bulunamadı.</p>`;
        return;
    }

    items.forEach(item => {
        // Find best image
        let imageUrl = item.thumbnail || item.enclosure?.link;
        
        // Extract image from description if it's an HTML content and no thumbnail provided
        if (!imageUrl && item.description) {
            const imgRegex = /<img[^>]+src="([^">]+)"/g;
            const match = imgRegex.exec(item.description);
            if (match && match[1]) {
                imageUrl = match[1];
            }
        }

        let needsOgFetch = false;
        const fallbackForThisItem = getFallbackImage(item.title);
        
        if (!imageUrl) {
            imageUrl = fallbackForThisItem;
            needsOgFetch = true;
        }

        // Clean description (remove HTML tags)
        let cleanDesc = item.description ? item.description.replace(/<[^>]*>?/gm, '').trim() : '';
        if (cleanDesc.length > 150) cleanDesc = cleanDesc.substring(0, 150) + '...';

        // Format Date
        const dateOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' };
        const formattedDate = new Date(item.pubDate).toLocaleDateString('tr-TR', dateOptions);

        const uniqueId = 'img-' + Math.random().toString(36).substr(2, 9);
        if (needsOgFetch) {
            const realUrl = extractRealUrl(item.link);
            
            // If image is already cached, use it immediately
            if (imageCache[realUrl]) {
                imageUrl = imageCache[realUrl];
                needsOgFetch = false;
            } else {
                imageFetchQueue.push({ url: realUrl, imgId: uniqueId });
            }
        }

        const safeTitle = (item.title || '').replace(/"/g, '&quot;');
        
        const cardHTML = `
            <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="news-card">
                <img id="${uniqueId}" src="${imageUrl}" alt="${safeTitle}" class="card-image" onerror="this.onerror=null;this.src='${fallbackForThisItem}'">
                <div class="card-content">
                    <div class="card-meta">
                        <span class="card-source">${item.sourceName}</span>
                        <span class="card-date">${formattedDate}</span>
                    </div>
                    <h4 class="card-title">${item.title}</h4>
                    <p class="card-desc">${cleanDesc}</p>
                    <div class="card-footer">
                        Devamını Oku <i class="fa-solid fa-arrow-right"></i>
                    </div>
                </div>
            </a>
        `;
        container.insertAdjacentHTML('beforeend', cardHTML);
    });

    processImageFetchQueue();
}

function showSkeletons(container) {
    container.innerHTML = `
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
    `;
}

function updateLastUpdatedTime(dateObj = new Date()) {
    const timeString = dateObj.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    lastUpdatedEl.innerHTML = `Son Güncelleme: <strong>${timeString}</strong>`;
}

// --- Dynamic Image Fetching from Target URLs ---
const imageFetchQueue = [];
let isFetchingImages = false;

function extractRealUrl(url) {
    if (!url.includes('news.google.com/rss/articles/')) return url;
    try {
        const base64Str = url.split('articles/')[1].split('?')[0];
        let normalizedB64 = base64Str.replace(/-/g, '+').replace(/_/g, '/');
        while (normalizedB64.length % 4) {
            normalizedB64 += '=';
        }
        const decoded = atob(normalizedB64);
        const match = decoded.match(/https?:\/\/[^\s\x00-\x1f]+/);
        if (match) return match[0];
    } catch(e) {
        console.error("URL decode error:", e);
    }
    return url;
}

async function processImageFetchQueue() {
    if (isFetchingImages) return;
    isFetchingImages = true;

    while (imageFetchQueue.length > 0) {
        const { url, imgId } = imageFetchQueue.shift();
        const imgEl = document.getElementById(imgId);
        
        if (imgEl) {
            const realImgUrl = await fetchOgImage(url);
            if (realImgUrl) {
                imgEl.src = realImgUrl;
                // Save to cache to avoid refetching next time
                imageCache[url] = realImgUrl;
                localStorage.setItem(IMAGE_CACHE_KEY, JSON.stringify(imageCache));
            }
        }
        
        // Wait 500ms between requests to avoid overloading the CORS proxy
        await new Promise(r => setTimeout(r, 500));
    }

    isFetchingImages = false;
}

async function fetchOgImage(url) {
    try {
        // Use our local/Vercel proxy instead of allorigins
        const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        if (!response.ok) return null;
        
        const htmlText = await response.text();
        if (!htmlText) return null;

        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, "text/html");
        
        let imgUrl = null;
        let ogImage = doc.querySelector('meta[property="og:image"]');
        if (ogImage) imgUrl = ogImage.getAttribute('content');
        
        if (!imgUrl) {
            let twImage = doc.querySelector('meta[name="twitter:image"]');
            if (twImage) imgUrl = twImage.getAttribute('content');
        }
        
        if (!imgUrl) {
            let metaImage = doc.querySelector('meta[itemprop="image"]');
            if (metaImage) imgUrl = metaImage.getAttribute('content');
        }
        
        if (!imgUrl) {
            let firstImg = doc.querySelector('article img, .post-content img, .entry-content img');
            if (firstImg) imgUrl = firstImg.getAttribute('src');
        }

        if (imgUrl) {
            try {
                return new URL(imgUrl, url).href;
            } catch (e) {
                return imgUrl;
            }
        }
    } catch (e) {
        console.error("Resim çekilirken hata (CORS Proxy):", e);
    }
    return null;
}
