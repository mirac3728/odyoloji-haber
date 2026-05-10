export default async function handler(req, res) {
    const { url } = req.query;
    
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        
        if (!response.ok) {
            return res.status(response.status).json({ error: 'Failed to fetch from target' });
        }

        const text = await response.text();

        // Enable CORS for all domains
        res.setHeader('Access-Control-Allow-Origin', '*');
        
        // Return original content type or default to XML
        const contentType = response.headers.get('content-type') || 'application/xml; charset=utf-8';
        res.setHeader('Content-Type', contentType);
        
        // VERCEL GLOBAL CACHING MAGIC:
        // s-maxage=1800 -> Cache this response globally on Vercel's Edge Network for 30 minutes.
        // stale-while-revalidate=86400 -> If a user requests after 30 mins, serve them the slightly old cache instantly, 
        // and fetch the fresh data in the background for the NEXT user.
        res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');

        res.status(200).send(text);
    } catch (error) {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.status(500).json({ error: error.message });
    }
}
