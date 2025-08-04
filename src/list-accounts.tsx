import { List } from "@raycast/api";
import { useAccounts } from "./hooks/use-accounts";
import { AccountListItem } from "./components/account-list-item";
import { EmptyState } from "./components/empty-state";

export default function Command() {
  const { accounts, isLoading, addAccount, updateAccountData, deleteAccount } = useAccounts();

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search accounts...">
      {accounts.length === 0 ? (
        <EmptyState onAddAccount={addAccount} />
      ) : (
        accounts.map((account) => (
          <AccountListItem
            key={account.id}
            account={account}
            onEdit={updateAccountData}
            onDelete={deleteAccount}
            onAddNew={addAccount}
            showOpenAction={false}
            showEditAction={true}
            showDeleteAction={true}
            showAddAction={true}
            showCopyAction={true}
          />
        ))
      )}
    </List>
  );
}
