async function test() {
    const url = 'https://dergipark.org.tr/tr/pub/toiad/rss';
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    try {
        const response = await fetch(proxyUrl);
        console.log("Status:", response.status);
        const text = await response.text();
        console.log("Response text start:", text.substring(0, 100));
    } catch(e) {
        console.error("Fetch error:", e);
    }
}
test();
