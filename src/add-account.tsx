import { ActionPanel, Action, Form, showToast, Toast, LocalStorage } from "@raycast/api";
import { useState } from "react";
import { RobloxAccount, addAccount } from "./utils";

export default function Command() {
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

      // Save to localStorage
      const stored = await LocalStorage.getItem<string>("roblox-accounts");
      const accounts = stored ? JSON.parse(stored) : [];

      // Check if account already exists
      const existingAccount = accounts.find((acc: RobloxAccount) => acc.userId === newAccount.userId);
      if (existingAccount) {
        showToast(Toast.Style.Failure, "This account is already added");
        setIsLoading(false);
        return;
      }

      accounts.push(newAccount);
      await LocalStorage.setItem("roblox-accounts", JSON.stringify(accounts));

      showToast(Toast.Style.Success, `Account for ${newAccount.displayName || newAccount.username} added successfully`);

      // Clear the form
      setCookie("");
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
      <Form.Separator />
      <Form.Description text="Note: Your cookie is stored locally and securely. We only use it to authenticate with Roblox and fetch your account information." />
    </Form>
  );
}
