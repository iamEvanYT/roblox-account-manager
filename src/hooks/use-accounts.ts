import { useState, useEffect, useCallback } from "react";
import { showToast, Toast, confirmAlert, Alert } from "@raycast/api";
import { RobloxAccount } from "../utils";
import {
  getStoredAccounts,
  saveAccounts,
  updateAccount,
  removeAccount,
  addAccountToStorage,
  updateAccountLastUsed,
} from "../services/account-storage";

export interface UseAccountsReturn {
  accounts: RobloxAccount[];
  isLoading: boolean;
  loadAccounts: () => Promise<void>;
  addAccount: (account: RobloxAccount) => Promise<void>;
  updateAccountData: (accountId: string, updates: Partial<RobloxAccount>) => Promise<void>;
  deleteAccount: (accountId: string) => Promise<void>;
  updateLastUsed: (accountId: string) => Promise<void>;
  refreshAccounts: () => Promise<void>;
  sortedAccounts: RobloxAccount[];
}

/**
 * Custom hook for managing Roblox accounts state and operations
 * Provides centralized account management with consistent error handling
 */
export function useAccounts(): UseAccountsReturn {
  const [accounts, setAccounts] = useState<RobloxAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Loads accounts from storage and updates state
   */
  const loadAccounts = useCallback(async () => {
    try {
      setIsLoading(true);
      const storedAccounts = await getStoredAccounts();
      setAccounts(storedAccounts);
    } catch (error) {
      console.error("Failed to load accounts:", error);
      showToast(Toast.Style.Failure, "Failed to load accounts");
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Adds a new account and updates state
   */
  const addAccount = useCallback(async (newAccount: RobloxAccount) => {
    try {
      const updatedAccounts = await addAccountToStorage(newAccount);
      setAccounts(updatedAccounts);
      showToast(Toast.Style.Success, `Account for ${newAccount.displayName || newAccount.username} added successfully`);
    } catch (error) {
      console.error("Failed to add account:", error);
      const message = error instanceof Error ? error.message : "Failed to add account";
      showToast(Toast.Style.Failure, message);
      throw error;
    }
  }, []);

  /**
   * Updates account data and refreshes state
   */
  const updateAccountData = useCallback(async (accountId: string, updates: Partial<RobloxAccount>) => {
    try {
      const updatedAccounts = await updateAccount(accountId, updates);
      setAccounts(updatedAccounts);
      showToast(Toast.Style.Success, "Account updated successfully");
    } catch (error) {
      console.error("Failed to update account:", error);
      showToast(Toast.Style.Failure, "Failed to update account");
      throw error;
    }
  }, []);

  /**
   * Deletes an account with confirmation and updates state
   */
  const deleteAccount = useCallback(async (accountId: string) => {
    try {
      const confirmed = await confirmAlert({
        title: "Delete Account",
        message: "Are you sure you want to delete this account?",
        primaryAction: {
          title: "Delete",
          style: Alert.ActionStyle.Destructive,
        },
      });

      if (confirmed) {
        const updatedAccounts = await removeAccount(accountId);
        setAccounts(updatedAccounts);
        showToast(Toast.Style.Success, "Account deleted");
      }
    } catch (error) {
      console.error("Failed to delete account:", error);
      showToast(Toast.Style.Failure, "Failed to delete account");
      throw error;
    }
  }, []);

  /**
   * Updates the last used timestamp for an account
   */
  const updateLastUsed = useCallback(async (accountId: string) => {
    try {
      const updatedAccounts = await updateAccountLastUsed(accountId);
      setAccounts(updatedAccounts);
    } catch (error) {
      console.error("Failed to update last used:", error);
      // Don't show toast for this as it's not critical for user experience
    }
  }, []);

  /**
   * Refreshes accounts from storage (alias for loadAccounts)
   */
  const refreshAccounts = useCallback(async () => {
    await loadAccounts();
  }, [loadAccounts]);

  /**
   * Computed property for sorted accounts
   * Sort by last used (most recent first), then by username
   */
  const sortedAccounts = accounts.sort((a, b) => {
    if (a.lastUsed && b.lastUsed) {
      return new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime();
    }
    if (a.lastUsed && !b.lastUsed) return -1;
    if (!a.lastUsed && b.lastUsed) return 1;
    return a.username.localeCompare(b.username);
  });

  // Load accounts on mount
  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  return {
    accounts,
    isLoading,
    loadAccounts,
    addAccount,
    updateAccountData,
    deleteAccount,
    updateLastUsed,
    refreshAccounts,
    sortedAccounts,
  };
}
