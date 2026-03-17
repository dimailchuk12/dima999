import { Router, type IRouter } from "express";
import { SearchTikTokUserResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function formatFollowerCount(count: number): string {
  if (count >= 1_000_000) {
    return (count / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (count >= 1_000) {
    return (count / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return count.toString();
}

router.get("/search", async (req, res) => {
  const username = req.query.username as string;

  if (!username || username.trim().length === 0) {
    res.status(400).json({ error: "Username is required" });
    return;
  }

  const cleanUsername = username.replace(/^@/, "").trim().toLowerCase();

  try {
    const url = `https://www.tiktok.com/api/user/detail/?uniqueId=${encodeURIComponent(cleanUsername)}&aid=1988&app_language=en&app_name=tiktok_web&browser_language=en-US&browser_platform=Win32&browser_version=5.0&channel=tiktok_web&cookie_enabled=true&device_platform=web_pc&focus_state=true&from_page=user&history_len=5&is_fullscreen=false&is_page_visible=true&os=windows&priority_region=&referer=&region=US&screen_height=900&screen_width=1600&tz_name=America%2FNew_York&webcast_language=en`;

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: `https://www.tiktok.com/@${cleanUsername}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const data = await response.json() as any;

    const userInfo = data?.userInfo;
    if (!userInfo || data?.statusCode !== 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const user = userInfo.user;
    const stats = userInfo.stats;

    if (!user || !user.uniqueId) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const followerCount = stats?.followerCount ?? 0;

    const result = SearchTikTokUserResponse.parse({
      username: user.uniqueId,
      nickname: user.nickname || user.uniqueId,
      avatarUrl: user.avatarThumb || user.avatarMedium || user.avatarLarger || "",
      followerCount,
      followerCountFormatted: formatFollowerCount(followerCount),
      verified: user.verified ?? false,
    });

    res.json(result);
  } catch (err) {
    console.error("TikTok search error:", err);
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

export default router;
