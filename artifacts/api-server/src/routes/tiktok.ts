import { Router, type IRouter } from "express";
import {
  SearchTikTokUserQueryParams,
  CreateTransferBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function proxyAvatar(url: string): string {
  if (!url) return "";
  return `/api/tiktok/proxy-avatar?url=${encodeURIComponent(url)}`;
}

const ACCOUNT = {
  availableRewards: 67000000.00,
  upcomingRewards: 52089.00,
  dailyLimitRemaining: -3271974,
  dailyLimitTotal: 10000000,
  identityVerified: true,
};

const transactions: Array<{
  id: string;
  toUsername: string;
  amount: number;
  date: string;
  formattedDate: string;
  avatarUrl: string;
}> = [
  {
    id: "t1",
    toUsername: "berminda",
    amount: 350,
    date: "2026-03-17T18:20:44Z",
    formattedDate: "03/17/2026, 06:20:44 PM",
    avatarUrl: "",
  },
  {
    id: "t2",
    toUsername: "solomoncen14",
    amount: 2000,
    date: "2026-03-17T18:20:18Z",
    formattedDate: "03/17/2026, 06:20:18 PM",
    avatarUrl: "",
  },
  {
    id: "t3",
    toUsername: "solomon",
    amount: 2000,
    date: "2026-03-17T17:35:27Z",
    formattedDate: "03/17/2026, 05:35:27 PM",
    avatarUrl: "",
  },
];

router.get("/proxy-avatar", async (req, res) => {
  const url = req.query.url as string;
  if (!url) {
    res.status(400).end();
    return;
  }
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15",
        "Referer": "https://www.tiktok.com/",
      },
    });
    const contentType = response.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));
  } catch {
    res.status(502).end();
  }
});

router.get("/account", (_req, res) => {
  res.json({ ...ACCOUNT });
});

router.get("/transactions", (_req, res) => {
  res.json({ transactions });
});

router.get("/search", async (req, res) => {
  const parsed = SearchTikTokUserQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid query params" });
    return;
  }

  const { username } = parsed.data;
  const cleanUsername = username.replace(/^@/, "").trim();

  if (!cleanUsername) {
    res.status(400).json({ message: "Username is required" });
    return;
  }

  try {
    const apiUrl = `https://www.tiktok.com/api/search/user/full/?keyword=${encodeURIComponent(cleanUsername)}&count=1&cursor=0`;

    const response = await fetch(apiUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
        "Accept": "application/json, text/plain, */*",
        "Referer": "https://www.tiktok.com/",
      },
    });

    if (response.ok) {
      const data = await response.json() as {
        user_list?: Array<{
          user_info?: {
            uid?: string;
            unique_id?: string;
            nickname?: string;
            signature?: string;
            follower_count?: number;
            avatar_thumb?: { url_list?: string[] };
            verified?: boolean;
          };
        }>;
      };
      const userList = data?.user_list;
      if (userList && userList.length > 0) {
        const firstUser = userList[0].user_info;
        if (firstUser && firstUser.unique_id?.toLowerCase() === cleanUsername.toLowerCase()) {
          const followerCount = firstUser.follower_count ?? 0;
          let followerStr = `${followerCount}`;
          if (followerCount >= 1000000) {
            followerStr = `${(followerCount / 1000000).toFixed(1)}M`;
          } else if (followerCount >= 1000) {
            followerStr = `${(followerCount / 1000).toFixed(1)}K`;
          }

          res.json({
            found: true,
            user: {
              username: firstUser.unique_id,
              nickname: firstUser.nickname ?? firstUser.unique_id,
              avatarUrl: proxyAvatar(firstUser.avatar_thumb?.url_list?.[0] ?? ""),
              followerCount: `${followerStr} followers`,
              bio: firstUser.signature ?? "",
              verified: firstUser.verified ?? false,
            },
          });
          return;
        }
      }
    }
  } catch (_err) {
  }

  try {
    const profileUrl = `https://www.tiktok.com/@${encodeURIComponent(cleanUsername)}`;
    const resp = await fetch(profileUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (resp.ok) {
      const html = await resp.text();
      const jsonMatch = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application\/json">([\s\S]*?)<\/script>/);
      if (jsonMatch) {
        const jsonData = JSON.parse(jsonMatch[1]);
        const userDetail = jsonData?.["__DEFAULT_SCOPE__"]?.["webapp.user-detail"]?.["userInfo"];
        if (userDetail) {
          const user = userDetail.user;
          const stats = userDetail.stats;
          const followerCount = stats?.followerCount ?? 0;
          let followerStr = `${followerCount}`;
          if (followerCount >= 1000000) {
            followerStr = `${(followerCount / 1000000).toFixed(1)}M`;
          } else if (followerCount >= 1000) {
            followerStr = `${(followerCount / 1000).toFixed(1)}K`;
          }

          res.json({
            found: true,
            user: {
              username: user.uniqueId,
              nickname: user.nickname ?? user.uniqueId,
              avatarUrl: proxyAvatar(user.avatarThumb ?? user.avatarMedium ?? ""),
              followerCount: `${followerStr} followers`,
              bio: user.signature ?? "",
              verified: user.verified ?? false,
            },
          });
          return;
        }
      }
    }
  } catch (_err) {
  }

  res.json({ found: false });
});

router.post("/transfer", (req, res) => {
  const parsed = CreateTransferBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid request body" });
    return;
  }

  const { toUsername, amount, avatarUrl } = parsed.data;
  const fee = 30;
  const netAmount = amount - fee;

  ACCOUNT.availableRewards = Math.max(0, ACCOUNT.availableRewards - amount);
  ACCOUNT.dailyLimitRemaining -= amount;

  const now = new Date();
  const formattedDate = now.toLocaleString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const newTx = {
    id: `t${Date.now()}`,
    toUsername: toUsername.replace(/^@/, ""),
    amount,
    date: now.toISOString(),
    formattedDate,
    avatarUrl: avatarUrl ?? "",
  };
  transactions.unshift(newTx);

  res.json({
    success: true,
    transactionId: newTx.id,
    newBalance: ACCOUNT.availableRewards,
    fee,
    netAmount,
    toUsername: newTx.toUsername,
    amount,
    formattedDate,
  });
});

export default router;
