const RSS2JSON_API = 'https://api.rss2json.com/v1/api.json?rss_url=';

const TR_SOURCES = [
    { name: 'Türk Odyoloji (TOİAD)', url: 'https://dergipark.org.tr/tr/pub/toiad/rss' },
    { name: 'Türkiye Odyologlar Derneği (OKSUD)', url: 'https://odyoloji.org.tr/feed/' },
    { name: 'Odyologlar Derneği', url: 'https://www.odyologlardernegi.org/feed/' },
    { name: 'Türk KBB-BBC Derneği', url: 'https://www.kbb.org.tr/rss.xml' },
    { name: 'Odyomed', url: 'https://odyomed.com/feed/' }
];

async function test() {
    for (const source of TR_SOURCES) {
        try {
            const response = await fetch(`${RSS2JSON_API}${encodeURIComponent(source.url)}`);
            const data = await response.json();
            console.log(`[${source.name}] Status: ${data.status}`);
            if (data.status !== 'ok') console.log(`   Error: ${data.message}`);
        } catch(e) {
            console.log(`[${source.name}] Fetch Exception: ${e.message}`);
        }
    }
}
test();
