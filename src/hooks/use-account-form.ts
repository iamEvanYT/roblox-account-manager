import { useState, useCallback } from "react";
import { showToast, Toast } from "@raycast/api";
import { RobloxAccount, addAccount as createAccount } from "../utils";
import { validateRobloxCookie } from "../roblox-api";

export interface AddAccountFormState {
  cookie: string;
  isLoading: boolean;
  isValid: boolean;
}

export interface EditAccountFormState {
  username: string;
  displayName: string;
  cookie: string;
  isLoading: boolean;
  isValid: boolean;
}

export interface UseAddAccountFormReturn {
  state: AddAccountFormState;
  setCookie: (cookie: string) => void;
  submitForm: () => Promise<RobloxAccount | null>;
  resetForm: () => void;
  validateForm: () => boolean;
}

export interface UseEditAccountFormReturn {
  state: EditAccountFormState;
  setUsername: (username: string) => void;
  setDisplayName: (displayName: string) => void;
  setCookie: (cookie: string) => void;
  submitForm: () => Promise<RobloxAccount>;
  resetForm: (account?: RobloxAccount) => void;
  validateForm: () => boolean;
}

/**
 * Custom hook for managing add account form state and validation
 */
export function useAddAccountForm(): UseAddAccountFormReturn {
  const [cookie, setCookieState] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Validates the current form state
   */
  const validateForm = useCallback((): boolean => {
    const trimmedCookie = cookie.trim();

    if (!trimmedCookie) {
      return false;
    }

    if (!validateRobloxCookie(trimmedCookie)) {
      return false;
    }

    return true;
  }, [cookie]);

  /**
   * Sets cookie value with validation
   */
  const setCookie = useCallback((newCookie: string) => {
    setCookieState(newCookie);
  }, []);

  /**
   * Submits the form and creates a new account
   */
  const submitForm = useCallback(async (): Promise<RobloxAccount | null> => {
    if (!validateForm()) {
      if (!cookie.trim()) {
        showToast(Toast.Style.Failure, "Please enter your Roblox cookie");
      } else if (!validateRobloxCookie(cookie.trim())) {
        showToast(Toast.Style.Failure, "Invalid Roblox cookie format");
      }
      return null;
    }

    setIsLoading(true);

    try {
      const newAccount = await createAccount(cookie.trim());

      if (!newAccount) {
        showToast(Toast.Style.Failure, "Failed to add account");
        return null;
      }

      return newAccount;
    } catch (error) {
      console.error("Failed to add account:", error);
      const message = error instanceof Error ? error.message : "Failed to add account";
      showToast(Toast.Style.Failure, message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [cookie, validateForm]);

  /**
   * Resets the form to initial state
   */
  const resetForm = useCallback(() => {
    setCookieState("");
    setIsLoading(false);
  }, []);

  const isValid = validateForm();

  return {
    state: {
      cookie,
      isLoading,
      isValid,
    },
    setCookie,
    submitForm,
    resetForm,
    validateForm,
  };
}

/**
 * Custom hook for managing edit account form state and validation
 */
export function useEditAccountForm(initialAccount: RobloxAccount): UseEditAccountFormReturn {
  const [username, setUsernameState] = useState(initialAccount.username);
  const [displayName, setDisplayNameState] = useState(initialAccount.displayName || "");
  const [cookie, setCookieState] = useState(initialAccount.cookie);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Validates the current form state
   */
  const validateForm = useCallback((): boolean => {
    const trimmedUsername = username.trim();
    const trimmedCookie = cookie.trim();

    if (!trimmedUsername || !trimmedCookie) {
      return false;
    }

    if (!validateRobloxCookie(trimmedCookie)) {
      return false;
    }

    return true;
  }, [username, cookie]);

  /**
   * Sets username value
   */
  const setUsername = useCallback((newUsername: string) => {
    setUsernameState(newUsername);
  }, []);

  /**
   * Sets display name value
   */
  const setDisplayName = useCallback((newDisplayName: string) => {
    setDisplayNameState(newDisplayName);
  }, []);

  /**
   * Sets cookie value
   */
  const setCookie = useCallback((newCookie: string) => {
    setCookieState(newCookie);
  }, []);

  /**
   * Submits the form and returns updated account
   */
  const submitForm = useCallback(async (): Promise<RobloxAccount> => {
    if (!validateForm()) {
      if (!username.trim() || !cookie.trim()) {
        showToast(Toast.Style.Failure, "Please fill in required fields");
      } else if (!validateRobloxCookie(cookie.trim())) {
        showToast(Toast.Style.Failure, "Invalid Roblox cookie format");
      }
      throw new Error("Form validation failed");
    }

    setIsLoading(true);

    try {
      const updatedAccount: RobloxAccount = {
        ...initialAccount,
        username: username.trim(),
        displayName: displayName.trim() || undefined,
        cookie: cookie.trim(),
      };

      return updatedAccount;
    } catch (error) {
      console.error("Failed to update account:", error);
      showToast(Toast.Style.Failure, "Failed to update account");
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [initialAccount, username, displayName, cookie, validateForm]);

  /**
   * Resets the form to initial state or provided account
   */
  const resetForm = useCallback(
    (account?: RobloxAccount) => {
      const targetAccount = account || initialAccount;
      setUsernameState(targetAccount.username);
      setDisplayNameState(targetAccount.displayName || "");
      setCookieState(targetAccount.cookie);
      setIsLoading(false);
    },
    [initialAccount],
  );

  const isValid = validateForm();

  return {
    state: {
      username,
      displayName,
      cookie,
      isLoading,
      isValid,
    },
    setUsername,
    setDisplayName,
    setCookie,
    submitForm,
    resetForm,
    validateForm,
  };
}

/**
 * Generic form state hook for common form operations
 */
export interface UseFormStateReturn<T> {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  handleSubmit: (submitFn: () => Promise<T>) => Promise<T | null>;
  showValidationError: (message: string) => void;
  showSuccessMessage: (message: string) => void;
}

export function useFormState<T>(): UseFormStateReturn<T> {
  const [isLoading, setIsLoading] = useState(false);

  const setLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const handleSubmit = useCallback(async (submitFn: () => Promise<T>): Promise<T | null> => {
    setIsLoading(true);
    try {
      const result = await submitFn();
      return result;
    } catch (error) {
      console.error("Form submission error:", error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const showValidationError = useCallback((message: string) => {
    showToast(Toast.Style.Failure, message);
  }, []);

  const showSuccessMessage = useCallback((message: string) => {
    showToast(Toast.Style.Success, message);
  }, []);

  return {
    isLoading,
    setLoading,
    handleSubmit,
    showValidationError,
    showSuccessMessage,
  };
}
