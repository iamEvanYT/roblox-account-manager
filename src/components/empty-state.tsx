import { ActionPanel, Action, Icon, List } from "@raycast/api";
import { AddAccountForm } from "./account-form";
import { RobloxAccount } from "../utils";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: Icon;
  onAddAccount?: (account: RobloxAccount) => void;
  showAddAction?: boolean;
}

/**
 * Reusable empty state component for account lists
 */
export function EmptyState({
  title = "No Roblox Accounts",
  description = "Add your first Roblox account to get started",
  icon = Icon.Person,
  onAddAccount,
  showAddAction = true,
}: EmptyStateProps) {
  return (
    <List.EmptyView
      icon={icon}
      title={title}
      description={description}
      actions={
        showAddAction && onAddAccount ? (
          <ActionPanel>
            <Action.Push
              title="Add Account"
              icon={Icon.Plus}
              target={
                <AddAccountForm
                  onAdd={(account) => {
                    onAddAccount(account);
                  }}
                />
              }
            />
          </ActionPanel>
        ) : undefined
      }
    />
  );
}
