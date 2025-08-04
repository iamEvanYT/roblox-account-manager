import { ActionPanel, Action, Form, showToast, Toast, useNavigation } from "@raycast/api";
import { useState } from "react";
import { RobloxAccount, addAccount as createAccount } from "../utils";

interface CookieInputProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Reusable cookie input component with consistent styling and descriptions
 */
function CookieInput({ value, onChange }: CookieInputProps) {
  return (
    <>
      <Form.TextArea
        id="cookie"
        title="Roblox Cookie"
        placeholder="Paste your Roblox .ROBLOSECURITY cookie here"
        value={value}
        onChange={onChange}
      />
      <Form.Description text="To get your cookie: 1) Log into Roblox in your browser 2) Open Developer Tools (F12) 3) Go to Application > Cookies > https://www.roblox.com 4) Copy the .ROBLOSECURITY value. Your username and profile info will be fetched automatically." />
      <Form.Separator />
      <Form.Description text="Note: Your cookie is stored locally and securely. We only use it to authenticate with Roblox and fetch your account information." />
    </>
  );
}

interface AddAccountFormProps {
  onAdd: (account: RobloxAccount) => void;
  onCancel?: () => void;
}

/**
 * Form component for adding new Roblox accounts
 */
export function AddAccountForm({ onAdd, onCancel }: AddAccountFormProps) {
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
      const newAccount = await createAccount(cookie.trim());

      if (!newAccount) {
        showToast(Toast.Style.Failure, "Failed to add account");
        setIsLoading(false);
        return;
      }

      onAdd(newAccount);
      showToast(Toast.Style.Success, `Account for ${newAccount.displayName || newAccount.username} added successfully`);

      // Clear the form
      setCookie("");

      // Navigate back if we're in a navigation context
      if (onCancel) {
        onCancel();
      } else {
        pop();
      }
    } catch (error) {
      console.error("Failed to add account:", error);
      showToast(Toast.Style.Failure, error instanceof Error ? error.message : "Failed to add account");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      pop();
    }
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Add Account" onSubmit={handleSubmit} />
          {onCancel && <Action title="Cancel" onAction={handleCancel} />}
        </ActionPanel>
      }
    >
      <CookieInput value={cookie} onChange={setCookie} />
    </Form>
  );
}

interface EditAccountFormProps {
  account: RobloxAccount;
  onSave: (account: RobloxAccount) => void;
  onCancel?: () => void;
}

/**
 * Form component for editing existing Roblox accounts
 */
export function EditAccountForm({ account, onSave, onCancel }: EditAccountFormProps) {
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

    // Navigate back if we're in a navigation context
    if (onCancel) {
      onCancel();
    } else {
      pop();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      pop();
    }
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Changes" onSubmit={handleSubmit} />
          {onCancel && <Action title="Cancel" onAction={handleCancel} />}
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
      <CookieInput value={cookie} onChange={setCookie} />
    </Form>
  );
}

interface StandaloneAddAccountFormProps {
  onSuccess?: () => void;
}

/**
 * Standalone form component for the add-account command
 * Handles its own account storage operations
 */
export function StandaloneAddAccountForm({ onSuccess }: StandaloneAddAccountFormProps) {
  const [cookie, setCookie] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!cookie.trim()) {
      showToast(Toast.Style.Failure, "Please enter your Roblox cookie");
      return;
    }

    setIsLoading(true);

    try {
      const newAccount = await createAccount(cookie.trim());

      if (!newAccount) {
        showToast(Toast.Style.Failure, "Failed to add account");
        setIsLoading(false);
        return;
      }

      // Import storage function to avoid circular dependencies
      const { addAccountToStorage } = await import("../services/account-storage");
      await addAccountToStorage(newAccount);

      showToast(Toast.Style.Success, `Account for ${newAccount.displayName || newAccount.username} added successfully`);

      // Clear the form
      setCookie("");

      if (onSuccess) {
        onSuccess();
      }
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
      <CookieInput value={cookie} onChange={setCookie} />
    </Form>
  );
}
