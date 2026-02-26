require('dotenv').config();

const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');
const NodeCache = require('node-cache');

const app = express();
app.use(cors());
app.use(express.json());

const cache = new NodeCache({ stdTTL: 3600 }); // 1 hour cache

const SOURCE_URL =
  'https://www.openclassactions.com/settlements.php';

// health check
app.get('/', (req, res) => {
  res.json({ status: 'Settlement API running' });
});

// settlements API
app.get('/settlements', async (req, res) => {
  try {
    // ✅ return cached data if exists
    const cached = cache.get('settlements');
    if (cached) {
      return res.json(cached);
    }

    const { data } = await axios.get(SOURCE_URL, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      timeout: 20000,
    });

    const $ = cheerio.load(data);
    const settlements = [];

    // primary selector
    $('a').each((index, el) => {
      const title = $(el).text().trim();
      const link = $(el).attr('href');

      if (title && title.length > 25 && link) {
        settlements.push({
          id: index + 1,
          title,
          link: link.startsWith('http')
            ? link
            : `https://www.openclassactions.com/${link}`,
        });
      }
    });

    // cache result
    cache.set('settlements', settlements);

    res.json(settlements);
  } catch (error) {
    console.error('Scraper error:', error.message);
    res.status(500).json({
      error: 'Failed to fetch settlements',
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
