import { ActionPanel, Action, Icon, List, showToast, Toast } from "@raycast/api";
import { useState, useEffect } from "react";
import { LocalStorage } from "@raycast/api";
import { RobloxAccount, openRobloxWithAccount, formatLastUsed } from "./utils";

export default function Command() {
  const [accounts, setAccounts] = useState<RobloxAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const stored = await LocalStorage.getItem<string>("roblox-accounts");
      if (stored) {
        const parsed = JSON.parse(stored);
        setAccounts(parsed);
      }
    } catch (error) {
      console.error("Failed to load accounts:", error);
      showToast(Toast.Style.Failure, "Failed to load accounts");
    } finally {
      setIsLoading(false);
    }
  };

  const updateLastUsed = async (accountId: string) => {
    try {
      const stored = await LocalStorage.getItem<string>("roblox-accounts");
      if (stored) {
        const accounts = JSON.parse(stored);
        const updatedAccounts = accounts.map((a: RobloxAccount) =>
          a.id === accountId ? { ...a, lastUsed: new Date() } : a,
        );
        await LocalStorage.setItem("roblox-accounts", JSON.stringify(updatedAccounts));
        setAccounts(updatedAccounts);
      }
    } catch (error) {
      console.error("Failed to update last used:", error);
    }
  };

  const openRobloxInstance = async (account: RobloxAccount) => {
    const loadingToast = await showToast(
      Toast.Style.Animated,
      "Opening Roblox...",
      `Launching ${account.displayName || account.username}`,
    );

    try {
      await updateLastUsed(account.id);
      await openRobloxWithAccount(account);
      loadingToast.hide();
    } catch (error) {
      console.error("Failed to open Roblox:", error);
      loadingToast.hide();
      showToast(Toast.Style.Failure, "Failed to open Roblox");
    }
  };

  const sortedAccounts = accounts.sort((a, b) => {
    // Sort by last used (most recent first), then by username
    if (a.lastUsed && b.lastUsed) {
      return new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime();
    }
    if (a.lastUsed && !b.lastUsed) return -1;
    if (!a.lastUsed && b.lastUsed) return 1;
    return a.username.localeCompare(b.username);
  });

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search accounts to open Roblox...">
      <List.EmptyView
        icon={Icon.ExclamationMark}
        title="No Roblox Accounts Found"
        description="Add accounts first using the 'List Accounts' command"
      />
      {sortedAccounts.map((account) => (
        <List.Item
          key={account.id}
          icon={account.headshot ? { source: account.headshot } : Icon.Person}
          title={account.displayName || account.username}
          subtitle={account.displayName ? account.username : undefined}
          accessories={[
            {
              icon: Icon.Clock,
              text: formatLastUsed(account.lastUsed),
            },
          ]}
          actions={
            <ActionPanel>
              <Action title="Open Roblox" icon={Icon.Play} onAction={() => openRobloxInstance(account)} />
              <Action.CopyToClipboard title="Copy Username" content={account.username} icon={Icon.Clipboard} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
