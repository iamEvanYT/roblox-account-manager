import { Icon, List, showToast, Toast } from "@raycast/api";
import { useAccounts } from "./hooks/use-accounts";
import { AccountListItem } from "./components/account-list-item";
import { EmptyState } from "./components/empty-state";
import { RobloxAccount, openRobloxWithAccount } from "./utils";

export default function Command() {
  const { sortedAccounts, isLoading, updateLastUsed } = useAccounts();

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

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search accounts to open Roblox...">
      {sortedAccounts.length === 0 ? (
        <EmptyState
          icon={Icon.ExclamationMark}
          title="No Roblox Accounts Found"
          description="Add accounts first using the 'List Accounts' command"
          showAddAction={false}
        />
      ) : (
        sortedAccounts.map((account) => (
          <AccountListItem
            key={account.id}
            account={account}
            onOpen={openRobloxInstance}
            showOpenAction={true}
            showEditAction={false}
            showDeleteAction={false}
            showAddAction={false}
            showCopyAction={true}
          />
        ))
      )}
    </List>
  );
}
