const express = require('express');
const { chromium } = require('playwright');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ 
        status: "success", 
        message: "AniXpapi Anichin is running successfully!",
        endpoints: [
            "/api/anime/latest",
            "/api/anime/list",
            "/api/anime/schedule"
        ]
    });
});

// Endpoint: Donghua/Anime Terbaru dari Anichin
app.get('/api/anime/latest', async (req, res) => {
    let browser;
    try {
        browser = await chromium.launch({ 
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        });
        const page = await context.newPage();
        
        const targetUrl = 'https://anichin.my/';

        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const latestAnime = await page.evaluate(() => {
            const items = [];
            document.querySelectorAll('a').forEach(aTag => {
                const text = aTag.innerText ? aTag.innerText.replace(/\s+/g, ' ').trim() : '';
                const href = aTag.href || '';
                
                if (text && href && text.length > 2) {
                    const container = aTag.closest('article, div, li, h3') || aTag;
                    const imgTag = container.querySelector('img');
                    const image = imgTag ? (imgTag.src || imgTag.getAttribute('data-src') || '') : '';
                    
                    const epTag = container.querySelector('.epx, .tinfo span, span');
                    const episode = epTag ? epTag.innerText.replace(/\s+/g, ' ').trim() : '';

                    if (!items.some(i => i.link === href)) {
                        items.push({ 
                            title: text, 
                            episode: episode,
                            link: href,
                            image: image
                        });
                    }
                }
            });
            return items;
        });

        await browser.close();

        res.json({
            status: "success",
            source_url: targetUrl,
            total_items: latestAnime.length,
            data: latestAnime
        });
    } catch (error) {
        if (browser) await browser.close();
        res.status(500).json({ status: "error", message: error.message });
    }
});

// Endpoint: Daftar Anime/Donghua
app.get('/api/anime/list', async (req, res) => {
    let browser;
    try {
        browser = await chromium.launch({ 
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        });
        const page = await context.newPage();
        const targetUrl = 'https://anichin.my/series/';
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const animeList = await page.evaluate(() => {
            const items = [];
            document.querySelectorAll('article, div, li').forEach(el => {
                const aTag = el.querySelector('a');
                const imgTag = el.querySelector('img');
                if (aTag && aTag.href) {
                    const title = aTag.innerText.replace(/\s+/g, ' ').trim();
                    const link = aTag.href;
                    const image = imgTag ? (imgTag.src || imgTag.getAttribute('data-src') || '') : '';
                    if (title && link && !items.some(i => i.link === link)) {
                        items.push({ title, link, image });
                    }
                }
            });
            return items;
        });

        await browser.close();

        res.json({
            status: "success",
            source_url: targetUrl,
            total_items: animeList.length,
            data: animeList
        });
    } catch (error) {
        if (browser) await browser.close();
        res.status(500).json({ status: "error", message: error.message });
    }
});

// Endpoint: Jadwal Rilis
app.get('/api/anime/schedule', async (req, res) => {
    let browser;
    try {
        browser = await chromium.launch({ 
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        });
        const page = await context.newPage();
        const targetUrl = 'https://anichin.my/schedule/';
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

        const scheduleData = await page.evaluate(() => {
            const items = [];
            document.querySelectorAll('article, div, li').forEach(el => {
                const aTag = el.querySelector('a');
                const imgTag = el.querySelector('img');
                if (aTag && aTag.href) {
                    const title = aTag.innerText.replace(/\s+/g, ' ').trim();
                    const link = aTag.href;
                    const image = imgTag ? (imgTag.src || imgTag.getAttribute('data-src') || '') : '';
                    
                    if (title && link && !items.some(i => i.link === link)) {
                        items.push({ title, link, image });
                    }
                }
            });
            return items;
        });

        await browser.close();

        res.json({
            status: "success",
            source_url: targetUrl,
            total_items: scheduleData.length,
            data: scheduleData
        });
    } catch (error) {
        if (browser) await browser.close();
        res.status(500).json({ status: "error", message: error.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
