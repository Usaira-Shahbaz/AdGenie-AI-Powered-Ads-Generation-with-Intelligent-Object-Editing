const Chat = require('../models/chatModel');
const Image = require('../models/imageModel');
const CustomModel = require('../models/customModel');

exports.getAnalytics = async (req, res, next) => {
  try {
    const userId = req.userId;

    // ── Fetch raw data ──────────────────────────────────────────────
    const [chats, images, models] = await Promise.all([
      Chat.find({ userId }).sort({ createdAt: 1 }),
      Image.find({ userId }).sort({ createdAt: 1 }),
      CustomModel.find({ userId }),
    ]);

    // ── Summary stats ───────────────────────────────────────────────
    const totalAds       = images.length;
    const totalChats     = chats.length;
    const totalModels    = models.length;
    const publicChats    = chats.filter(c => c.isPublic).length;
    const avgGenTime     = images.length
      ? +(images.reduce((s, i) => s + (i.genTime || 0), 0) / images.length).toFixed(2)
      : 0;

    // ── Ads generated per day (last 30 days) ────────────────────────
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const adsPerDay = {};
    for (let d = 0; d < 30; d++) {
      const day = new Date(thirtyDaysAgo);
      day.setDate(day.getDate() + d);
      const key = day.toISOString().slice(0, 10);
      adsPerDay[key] = 0;
    }
    images.forEach(img => {
      const key = new Date(img.createdAt).toISOString().slice(0, 10);
      if (adsPerDay[key] !== undefined) adsPerDay[key]++;
    });
    const adsOverTime = Object.entries(adsPerDay).map(([date, count]) => ({ date, count }));

    // ── Chats per day (last 30 days) ────────────────────────────────
    const chatsPerDay = {};
    Object.keys(adsPerDay).forEach(k => (chatsPerDay[k] = 0));
    chats.forEach(c => {
      const key = new Date(c.createdAt).toISOString().slice(0, 10);
      if (chatsPerDay[key] !== undefined) chatsPerDay[key]++;
    });
    const chatsOverTime = Object.entries(chatsPerDay).map(([date, count]) => ({ date, count }));

    // ── Provider breakdown ──────────────────────────────────────────
    const providerMap = {};
    models.forEach(m => {
      providerMap[m.provider] = (providerMap[m.provider] || 0) + 1;
    });
    // Always include default AdGenie model
    providerMap['adgenie'] = (providerMap['adgenie'] || 0) + 1;
    const providerBreakdown = Object.entries(providerMap).map(([provider, count]) => ({ provider, count }));

    // ── Recent ads (last 6) ─────────────────────────────────────────
    const recentAds = images.slice(-6).reverse().map(img => ({
      id: img._id,
      prompt: img.prompt,
      imageUrl: img.imageUrl,
      genTime: img.genTime,
      createdAt: img.createdAt,
    }));

    // ── Recent chat sessions (last 5) ───────────────────────────────
    const recentSessions = chats.slice(-5).reverse().map(c => ({
      id: c._id,
      sessionId: c.sessionId,
      title: c.title,
      isPublic: c.isPublic,
      messageCount: c.messages.length,
      createdAt: c.createdAt,
    }));

    // ── Activity heatmap — messages per hour of day ─────────────────
    const hourlyActivity = Array(24).fill(0);
    chats.forEach(c => {
      c.messages.forEach(m => {
        if (m.role === 'user') {
          hourlyActivity[new Date(m.timestamp).getHours()]++;
        }
      });
    });

    res.status(200).json({
      success: true,
      data: {
        summary: { totalAds, totalChats, totalModels, publicChats, avgGenTime },
        adsOverTime,
        chatsOverTime,
        providerBreakdown,
        recentAds,
        recentSessions,
        hourlyActivity,
      },
    });
  } catch (err) {
    next(err);
  }
};
