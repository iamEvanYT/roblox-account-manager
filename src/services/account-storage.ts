import { LocalStorage, showToast, Toast } from "@raycast/api";
import { RobloxAccount } from "../utils";

const STORAGE_KEY = "roblox-accounts";

/**
 * Gets all stored Roblox accounts from LocalStorage
 */
export async function getStoredAccounts(): Promise<RobloxAccount[]> {
  try {
    const stored = await LocalStorage.getItem<string>(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  } catch (error) {
    console.error("Failed to load accounts:", error);
    showToast(Toast.Style.Failure, "Failed to load accounts");
    return [];
  }
}

/**
 * Saves accounts array to LocalStorage
 */
export async function saveAccounts(accounts: RobloxAccount[]): Promise<void> {
  try {
    await LocalStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch (error) {
    console.error("Failed to save accounts:", error);
    showToast(Toast.Style.Failure, "Failed to save accounts");
    throw error;
  }
}

/**
 * Updates a specific account in storage
 */
export async function updateAccount(accountId: string, updates: Partial<RobloxAccount>): Promise<RobloxAccount[]> {
  try {
    const accounts = await getStoredAccounts();
    const updatedAccounts = accounts.map((account) =>
      account.id === accountId ? { ...account, ...updates } : account,
    );
    await saveAccounts(updatedAccounts);
    return updatedAccounts;
  } catch (error) {
    console.error("Failed to update account:", error);
    throw error;
  }
}

/**
 * Removes an account from storage
 */
export async function removeAccount(accountId: string): Promise<RobloxAccount[]> {
  try {
    const accounts = await getStoredAccounts();
    const filteredAccounts = accounts.filter((account) => account.id !== accountId);
    await saveAccounts(filteredAccounts);
    return filteredAccounts;
  } catch (error) {
    console.error("Failed to remove account:", error);
    throw error;
  }
}

/**
 * Adds a new account to storage
 */
export async function addAccountToStorage(newAccount: RobloxAccount): Promise<RobloxAccount[]> {
  try {
    const accounts = await getStoredAccounts();

    // Check if account already exists
    const existingAccount = accounts.find((acc) => acc.userId === newAccount.userId);
    if (existingAccount) {
      throw new Error("This account is already added");
    }

    const updatedAccounts = [...accounts, newAccount];
    await saveAccounts(updatedAccounts);
    return updatedAccounts;
  } catch (error) {
    console.error("Failed to add account:", error);
    throw error;
  }
}

/**
 * Updates the last used timestamp for an account
 */
export async function updateAccountLastUsed(accountId: string): Promise<RobloxAccount[]> {
  return updateAccount(accountId, { lastUsed: new Date() });
}

/**
 * Checks if an account exists by userId
 */
export async function accountExists(userId: number): Promise<boolean> {
  try {
    const accounts = await getStoredAccounts();
    return accounts.some((account) => account.userId === userId);
  } catch (error) {
    console.error("Failed to check account existence:", error);
    return false;
  }
}

/**
 * Gets a specific account by ID
 */
export async function getAccountById(accountId: string): Promise<RobloxAccount | null> {
  try {
    const accounts = await getStoredAccounts();
    return accounts.find((account) => account.id === accountId) || null;
  } catch (error) {
    console.error("Failed to get account:", error);
    return null;
  }
}
