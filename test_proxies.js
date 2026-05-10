async function test() {
    const url = 'https://www.hearingtracker.com/news.rss';
    
    const endpoints = [
        `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
        `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
        `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`
    ];

    for (const ep of endpoints) {
        console.log("Testing:", ep.split('?')[0]);
        try {
            const r = await fetch(ep);
            console.log("  Status:", r.status);
        } catch(e) {
            console.log("  Error:", e.message);
        }
    }
}
test();
