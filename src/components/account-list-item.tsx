import { ActionPanel, Action, Icon, List } from "@raycast/api";
import { RobloxAccount, formatLastUsed, openRobloxWithAccount } from "../utils";
import { AddAccountForm, EditAccountForm } from "./account-form";

interface AccountListItemProps {
  account: RobloxAccount;
  onEdit?: (accountId: string, updates: Partial<RobloxAccount>) => void;
  onDelete?: (accountId: string) => void;
  onAddNew?: (newAccount: RobloxAccount) => void;
  onOpen?: (account: RobloxAccount) => void;
  showOpenAction?: boolean;
  showEditAction?: boolean;
  showDeleteAction?: boolean;
  showAddAction?: boolean;
  showCopyAction?: boolean;
}

/**
 * Standardized account list item component with configurable actions
 */
export function AccountListItem({
  account,
  onEdit,
  onDelete,
  onAddNew,
  onOpen,
  showOpenAction = false,
  showEditAction = true,
  showDeleteAction = true,
  showAddAction = true,
  showCopyAction = true,
}: AccountListItemProps) {
  const copyAccountInfo = (account: RobloxAccount) => {
    return `Username: ${account.username}${account.displayName ? `\nDisplay Name: ${account.displayName}` : ""}`;
  };

  const handleOpen = async () => {
    if (onOpen) {
      onOpen(account);
    } else {
      // Default open behavior
      try {
        await openRobloxWithAccount(account);
      } catch (error) {
        console.error("Failed to open Roblox:", error);
      }
    }
  };

  return (
    <List.Item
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
          {showOpenAction && <Action title="Open Roblox" icon={Icon.Play} onAction={handleOpen} />}
          {showEditAction && onEdit && (
            <Action.Push
              title="Edit Account"
              icon={Icon.Pencil}
              target={
                <EditAccountForm
                  account={account}
                  onSave={(updatedAccount) => {
                    onEdit(account.id, updatedAccount);
                  }}
                />
              }
            />
          )}
          {showDeleteAction && onDelete && (
            <Action
              title="Delete Account"
              icon={Icon.Trash}
              style={Action.Style.Destructive}
              onAction={() => onDelete(account.id)}
            />
          )}
          {showCopyAction && (
            <Action.CopyToClipboard
              title="Copy Account Info"
              content={copyAccountInfo(account)}
              icon={Icon.Clipboard}
            />
          )}
          {showAddAction && onAddNew && (
            <Action.Push
              title="Add New Account"
              icon={Icon.Plus}
              target={
                <AddAccountForm
                  onAdd={(newAccount) => {
                    onAddNew(newAccount);
                  }}
                />
              }
            />
          )}
        </ActionPanel>
      }
    />
  );
}
