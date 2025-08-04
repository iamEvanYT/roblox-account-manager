const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36";

export interface RobloxUserInfo {
  id: number;
  name: string;
  displayName?: string;
}

/**
 * Gets CSRF token from Roblox
 */
export async function getCsrfToken(cookie: string): Promise<string | null> {
  try {
    const response = await fetch("https://auth.roblox.com/v1/authentication-ticket/", {
      method: "POST",
      headers: {
        Cookie: `.ROBLOSECURITY=${cookie}`,
        "User-Agent": USER_AGENT,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (response.status === 403) {
      const csrfToken = response.headers.get("x-csrf-token");
      return csrfToken;
    }

    return null;
  } catch (error) {
    console.error("Error getting CSRF token:", error);
    return null;
  }
}

/**
 * Gets client assertion from Roblox
 */
export async function getClientAssertion(cookie: string): Promise<string | null> {
  try {
    const response = await fetch("https://auth.roblox.com/v1/client-assertion/", {
      method: "GET",
      headers: {
        Cookie: `.ROBLOSECURITY=${cookie}`,
        "User-Agent": USER_AGENT,
      },
    });

    if (!response.ok) {
      console.error("Failed to get client assertion:", response.status);
      return null;
    }

    const data = (await response.json()) as { clientAssertion?: string };
    return data.clientAssertion || null;
  } catch (error) {
    console.error("Error getting client assertion:", error);
    return null;
  }
}

/**
 * Gets authentication ticket from Roblox using the cookie
 */
export async function getAuthenticationTicket(cookie: string): Promise<string | null> {
  try {
    // Get CSRF token
    const csrfToken = await getCsrfToken(cookie);

    if (!csrfToken) {
      console.error("Failed to get CSRF token");
      return null;
    }

    console.log("CSRF token:", csrfToken);

    // Get client assertion
    const clientAssertion = await getClientAssertion(cookie);

    if (!clientAssertion) {
      console.error("Failed to get client assertion");
      return null;
    }

    console.log("Client assertion:", clientAssertion);

    // Request authentication ticket with CSRF token and client assertion
    const response = await fetch("https://auth.roblox.com/v1/authentication-ticket/", {
      method: "POST",
      headers: {
        Cookie: `.ROBLOSECURITY=${cookie}`,
        "User-Agent": USER_AGENT,
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
        Referer: "https://www.roblox.com/",
      },
      body: JSON.stringify({
        clientAssertion: clientAssertion,
      }),
    });

    if (!response.ok) {
      console.error("Failed to get authentication ticket:", response.status);
      return null;
    }

    const authTicket = response.headers.get("rbx-authentication-ticket");
    return authTicket;
  } catch (error) {
    console.error("Error getting authentication ticket:", error);
    return null;
  }
}

/**
 * Fetches user information from Roblox API using the cookie
 */
export async function fetchUserInfo(cookie: string): Promise<RobloxUserInfo | null> {
  try {
    const response = await fetch("https://users.roblox.com/v1/users/authenticated", {
      headers: {
        Cookie: `.ROBLOSECURITY=${cookie}`,
        "User-Agent": USER_AGENT,
      },
    });

    if (!response.ok) {
      console.error("Failed to fetch user info:", response.status);
      return null;
    }

    const data = (await response.json()) as { id: number; name: string; displayName?: string };
    return {
      id: data.id,
      name: data.name,
      displayName: data.displayName,
    };
  } catch (error) {
    console.error("Error fetching user info:", error);
    return null;
  }
}

/**
 * Fetches user headshot from Roblox API
 */
export async function fetchUserHeadshot(userId: number): Promise<string | null> {
  try {
    const response = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=420x420&format=Png&isCircular=false`,
    );

    if (!response.ok) {
      console.error("Failed to fetch headshot:", response.status);
      return null;
    }

    const data = (await response.json()) as { data?: Array<{ imageUrl?: string }> };
    return data.data?.[0]?.imageUrl || null;
  } catch (error) {
    console.error("Error fetching headshot:", error);
    return null;
  }
}

/**
 * Validates a Roblox cookie format
 */
export function validateRobloxCookie(cookie: string): boolean {
  // Basic validation for Roblox cookie format
  return cookie.includes(
    "_|WARNING:-DO-NOT-SHARE-THIS.--Sharing-this-will-allow-someone-to-log-in-as-you-and-to-steal-your-ROBUX-and-items.|_",
  );
}
