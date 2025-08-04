import { execSync } from "child_process";
import { showHUD, showToast, Toast } from "@raycast/api";
import { getAuthenticationTicket, fetchUserInfo, fetchUserHeadshot, validateRobloxCookie } from "./roblox-api";

export interface RobloxAccount {
  id: string;
  username: string;
  displayName?: string;
  cookie: string;
  lastUsed?: Date;
  userId?: number;
  headshot?: string;
}

/**
 * Opens the Roblox app directly
 */
export async function openRobloxWithAccount(account: RobloxAccount) {
  try {
    // Get authentication ticket from Roblox
    const authTicket = await getAuthenticationTicket(account.cookie);
    console.log("Auth ticket:", authTicket);

    if (!authTicket) {
      await showToast(Toast.Style.Failure, "Failed to get authentication ticket. Please check your cookie.");
      return;
    }

    // Launch Roblox with the authentication ticket using the default app
    const FAKE_TARGET_PLACE_ID = "0";
    const authUrl = `roblox-player:1+launchmode:play+gameinfo:${authTicket}+launchtime:${Date.now()}+placelauncherurl:https%3A%2F%2Fwww.roblox.com%2FGame%2FPlaceLauncher.ashx%3Frequest%3DRequestGame%26browserTrackerId%3D1748820713454001%26placeId%3D${FAKE_TARGET_PLACE_ID}%26isPlayTogetherGame%3Dfalse%26referredByPlayerId%3D0%26joinAttemptId%3D9e555bbb-4903-481c-bc5c-5609eb7515e4%26joinAttemptOrigin%3DPlayButton+robloxLocale:en_us+gameLocale:en_us+channel:zaflag+LaunchExp:InApp`;

    // Open Roblox directly using the system's default Roblox installation
    execSync(`open "${authUrl}"`, { encoding: "utf8" });

    const message = `Opened Roblox for ${account.displayName || account.username}`;
    await showToast(Toast.Style.Success, message);
    await showHUD(message);
  } catch (error) {
    console.error("Failed to open Roblox:", error);
    await showToast(Toast.Style.Failure, "Failed to open Roblox. Make sure Roblox is installed.");
  }
}

/**
 * Sanitizes account data for safe storage
 */
export function sanitizeAccountData(account: Partial<RobloxAccount>): Partial<RobloxAccount> {
  return {
    ...account,
    username: account.username?.trim(),
    displayName: account.displayName?.trim() || undefined,
    cookie: account.cookie?.trim(),
  };
}

/**
 * Formats the last used date for display
 */
export function formatLastUsed(date?: Date): string {
  if (!date) return "Never used";

  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;

  return new Date(date).toLocaleDateString();
}

/**
 * Unified function to add a new account
 */
export async function addAccount(cookie: string): Promise<RobloxAccount | null> {
  if (!validateRobloxCookie(cookie.trim())) {
    throw new Error("Invalid Roblox cookie format");
  }

  // Fetch user info automatically
  const userInfo = await fetchUserInfo(cookie.trim());

  if (!userInfo) {
    throw new Error("Failed to fetch user information. Please check your cookie.");
  }

  // Fetch headshot
  const headshot = await fetchUserHeadshot(userInfo.id);

  const newAccount: RobloxAccount = {
    id: Date.now().toString(),
    username: userInfo.name,
    displayName: userInfo.displayName,
    cookie: cookie.trim(),
    userId: userInfo.id,
    headshot: headshot || undefined,
  };

  return newAccount;
}
