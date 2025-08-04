import { ActionPanel, Action, Icon, List, showToast, Toast, confirmAlert, Alert } from "@raycast/api";
import { useState, useEffect } from "react";
import { LocalStorage } from "@raycast/api";
import { RobloxAccount, formatLastUsed, addAccount } from "./utils";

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

  const saveAccounts = async (newAccounts: RobloxAccount[]) => {
    try {
      await LocalStorage.setItem("roblox-accounts", JSON.stringify(newAccounts));
      setAccounts(newAccounts);
    } catch (error) {
      console.error("Failed to save accounts:", error);
      showToast(Toast.Style.Failure, "Failed to save accounts");
    }
  };

  const deleteAccount = async (accountId: string) => {
    const confirmed = await confirmAlert({
      title: "Delete Account",
      message: "Are you sure you want to delete this account?",
      primaryAction: {
        title: "Delete",
        style: Alert.ActionStyle.Destructive,
      },
    });

    if (confirmed) {
      const newAccounts = accounts.filter((account) => account.id !== accountId);
      await saveAccounts(newAccounts);
      showToast(Toast.Style.Success, "Account deleted");
    }
  };

  const copyAccountInfo = (account: RobloxAccount) => {
    return `Username: ${account.username}${account.displayName ? `\nDisplay Name: ${account.displayName}` : ""}`;
  };

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search accounts...">
      <List.EmptyView
        icon={Icon.Person}
        title="No Roblox Accounts"
        description="Add your first Roblox account to get started"
        actions={
          <ActionPanel>
            <Action.Push
              title="Add Account"
              icon={Icon.Plus}
              target={<AddAccountForm onAdd={(account) => saveAccounts([...accounts, account])} />}
            />
          </ActionPanel>
        }
      />
      {accounts.map((account) => (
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
              <Action.Push
                title="Edit Account"
                icon={Icon.Pencil}
                target={
                  <EditAccountForm
                    account={account}
                    onSave={(updatedAccount) => {
                      const newAccounts = accounts.map((a) => (a.id === account.id ? updatedAccount : a));
                      saveAccounts(newAccounts);
                    }}
                  />
                }
              />
              <Action
                title="Delete Account"
                icon={Icon.Trash}
                style={Action.Style.Destructive}
                onAction={() => deleteAccount(account.id)}
              />
              <Action.CopyToClipboard
                title="Copy Account Info"
                content={copyAccountInfo(account)}
                icon={Icon.Clipboard}
              />
              <Action.Push
                title="Add New Account"
                icon={Icon.Plus}
                target={<AddAccountForm onAdd={(account) => saveAccounts([...accounts, account])} />}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

// Helper components for account management
import { Form, useNavigation } from "@raycast/api";

function AddAccountForm({ onAdd }: { onAdd: (account: RobloxAccount) => void }) {
  const { pop } = useNavigation();
  const [cookie, setCookie] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!cookie.trim()) {
      showToast(Toast.Style.Failure, "Please enter your Roblox cookie");
      return;
    }

    setIsLoading(true);

    try {
      const newAccount = await addAccount(cookie.trim());

      if (!newAccount) {
        showToast(Toast.Style.Failure, "Failed to add account");
        setIsLoading(false);
        return;
      }

      onAdd(newAccount);
      showToast(Toast.Style.Success, `Account for ${newAccount.displayName || newAccount.username} added successfully`);
      pop();
    } catch (error) {
      console.error("Failed to add account:", error);
      showToast(Toast.Style.Failure, error instanceof Error ? error.message : "Failed to add account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Add Account" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="cookie"
        title="Roblox Cookie"
        placeholder="Paste your Roblox .ROBLOSECURITY cookie here"
        value={cookie}
        onChange={setCookie}
      />
      <Form.Description text="To get your cookie: 1) Log into Roblox in your browser 2) Open Developer Tools (F12) 3) Go to Application > Cookies > https://www.roblox.com 4) Copy the .ROBLOSECURITY value. Your username and profile info will be fetched automatically." />
    </Form>
  );
}

function EditAccountForm({ account, onSave }: { account: RobloxAccount; onSave: (account: RobloxAccount) => void }) {
  const { pop } = useNavigation();
  const [username, setUsername] = useState(account.username);
  const [displayName, setDisplayName] = useState(account.displayName || "");
  const [cookie, setCookie] = useState(account.cookie);

  const handleSubmit = async () => {
    if (!username.trim() || !cookie.trim()) {
      showToast(Toast.Style.Failure, "Please fill in required fields");
      return;
    }

    const updatedAccount: RobloxAccount = {
      ...account,
      username: username.trim(),
      displayName: displayName.trim() || undefined,
      cookie: cookie.trim(),
    };

    onSave(updatedAccount);
    showToast(Toast.Style.Success, "Account updated successfully");
    pop();
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Changes" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="username"
        title="Username"
        placeholder="Enter Roblox username"
        value={username}
        onChange={setUsername}
      />
      <Form.TextField
        id="displayName"
        title="Display Name (Optional)"
        placeholder="Enter display name"
        value={displayName}
        onChange={setDisplayName}
      />
      <Form.TextArea
        id="cookie"
        title="Cookie"
        placeholder="Paste your Roblox .ROBLOSECURITY cookie here"
        value={cookie}
        onChange={setCookie}
      />
    </Form>
  );
}
